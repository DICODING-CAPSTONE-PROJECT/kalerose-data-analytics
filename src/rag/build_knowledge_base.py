
from pathlib import Path
import json
import re
import pymupdf as fitz

# Folder input dan output
INPUT_DIR = Path("data/raw/sop")
OUTPUT_DIR = Path("data/processed/rag")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "kalerose_knowledge_base.jsonl"

CHUNK_SIZE = 900
CHUNK_OVERLAP = 150

def clean_text(text):
    text = re.sub(r"\s+", " ", text)
    return text.strip()

def split_text(text, size=900, overlap=150):
    chunks = []
    start = 0

    while start < len(text):
        end = min(start + size, len(text))

        # Usahakan memotong pada batas kalimat
        if end < len(text):
            boundary = text.rfind(". ", start + size // 2, end)
            if boundary != -1:
                end = boundary + 1

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        start = max(start + 1, end - overlap)

    return chunks

pdf_files = sorted(INPUT_DIR.glob("*.pdf"))

if len(pdf_files) == 0:
    raise FileNotFoundError(
        f"Tidak ada PDF di folder {INPUT_DIR}"
    )

records = []
empty_pages = []

for pdf_path in pdf_files:
    print(f"\nProcessing: {pdf_path.name}")

    with fitz.open(pdf_path) as doc:
        for page_number, page in enumerate(doc, start=1):
            text = clean_text(page.get_text("text"))

            if not text:
                empty_pages.append(
                    f"{pdf_path.name} - page {page_number}"
                )
                continue

            chunks = split_text(
                text,
                CHUNK_SIZE,
                CHUNK_OVERLAP
            )

            for chunk_number, chunk in enumerate(chunks, start=1):
                records.append({
                    "chunk_id": f"RAG-{len(records) + 1:04d}",
                    "text": chunk,
                    "source_document": pdf_path.name,
                    "page": page_number,
                    "chunk_number": chunk_number,
                    "review_status": "pending_review"
                })

if not records:
    raise ValueError(
        "Tidak ada teks yang berhasil diekstrak. "
        "PDF mungkin membutuhkan OCR."
    )

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    for record in records:
        f.write(
            json.dumps(record, ensure_ascii=False) + "\n"
        )

print("\n=== KALEROSE RAG KNOWLEDGE BASE ===")
print("PDF files:", len(pdf_files))
print("Total chunks:", len(records))
print("Empty pages:", len(empty_pages))

print("\nChunks per document:")
for filename in sorted(set(r["source_document"] for r in records)):
    count = sum(
        r["source_document"] == filename
        for r in records
    )
    print(f"- {filename}: {count}")

if empty_pages:
    print("\nPages requiring inspection:")
    for item in empty_pages:
        print("-", item)

print("\nSample chunk:")
print(records[0]["text"][:400])

print("\nSaved to:", OUTPUT_FILE)
