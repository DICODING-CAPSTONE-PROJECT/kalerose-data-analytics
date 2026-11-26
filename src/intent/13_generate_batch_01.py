
from pathlib import Path
import pandas as pd

input_file = Path(
    "data/interim/intent/generation_worksheet.csv"
)

output_file = Path(
    "data/interim/intent/generation_batch_01.csv"
)

df = pd.read_csv(input_file, dtype={"slot_id": str})

# Ambil empat slot pertama dari setiap intent
batch = (
    df.groupby("intent", sort=False)
    .head(4)
    .copy()
)

assert len(batch) == 24

# Kalimat sintetis berdasarkan slot yang tersedia.
# Akan diperiksa lagi apakah sesuai skenario.
def create_chat(row):
    scenario = row["scenario"]
    style = row["gaya_bahasa"]
    intent = row["intent"]

    if intent == "tanya_produk":
        if style == "formal":
            return f"Apakah saya bisa memperoleh informasi mengenai {scenario}?"
        if style == "singkatan":
            return f"kak info {scenario} dong"
        if style == "typo":
            return f"kak mau tnya soal {scenario} dongg"
        return f"kak mau nanya soal {scenario} nih"

    if intent == "tanya_layanan":
        if style == "formal":
            return f"Saya ingin menanyakan informasi mengenai {scenario}."
        if style == "singkatan":
            return f"kak info {scenario} gmn?"
        if style == "typo":
            return f"kak mau tnya {scenario} dongg"
        return f"kak boleh tanya soal {scenario}?"

    if intent == "pemesanan":
        if style == "formal":
            return f"Saya ingin melakukan pemesanan untuk {scenario}."
        if style == "singkatan":
            return f"kak mau order {scenario}"
        if style == "typo":
            return f"kak mau pesen {scenario} dongg"
        return f"kak aku mau {scenario} ya"

    if intent == "custom_order":
        if style == "formal":
            return f"Saya ingin memesan buket dengan {scenario}."
        if style == "singkatan":
            return f"kak mau custom {scenario}"
        if style == "typo":
            return f"kak bikinin buket {scenario} dongg"
        return f"kak aku mau buket dengan {scenario} ya"

    if intent == "keluhan":
        if style == "formal":
            return f"Saya ingin menyampaikan keluhan mengenai {scenario}."
        if style == "singkatan":
            return f"kak {scenario} nih, gmn ya?"
        if style == "typo":
            return f"kak {scenario} nihh, kok bisa?"
        return f"kak aku mau komplain soal {scenario}"

    if intent == "lainnya":
        if style == "formal":
            return f"Saya ingin menyampaikan {scenario}."
        if style == "singkatan":
            return f"{scenario} kak"
        if style == "typo":
            return f"{scenario} kakkk"
        return f"{scenario} ya kak"

    raise ValueError(f"Intent tidak dikenal: {intent}")


batch["chat"] = batch.apply(create_chat, axis=1)
batch["review_status"] = "pending_review"

assert batch["chat"].notna().all()
assert batch["chat"].str.strip().ne("").all()
assert batch["chat"].str.lower().str.strip().is_unique

output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

batch.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE GENERATION BATCH 01 ===")
print("Generated rows:", len(batch))

print("\nIntent distribution:")
print(batch["intent"].value_counts())

print("\nGenerated examples:")
print(
    batch[["slot_id", "chat", "intent"]]
    .to_string(index=False)
)

print("\nSaved to:", output_file)
