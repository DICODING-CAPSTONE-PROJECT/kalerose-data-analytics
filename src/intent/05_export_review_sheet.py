
from pathlib import Path
import pandas as pd

# Membaca hasil review sebelumnya
input_file = Path(
    "data/interim/intent/intent_reviewed_v1.csv"
)

# Lokasi file review manual
output_file = Path(
    "data/interim/intent/manual_review_sheet.csv"
)

df = pd.read_csv(input_file, dtype={"id": str})

# Hanya mengambil chat yang belum direview
pending = df[
    df["review_status"] == "pending_review"
].copy()

# Menambahkan kolom untuk keputusan Fio
pending["final_intent"] = ""
pending["review_decision"] = ""
pending["reviewer_note"] = ""

# Kolom yang akan ditampilkan di Excel
columns = [
    "id",
    "chat",
    "intent",
    "final_intent",
    "review_decision",
    "reviewer_note"
]

pending = pending[columns]

# Simpan CSV
output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

pending.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== MANUAL REVIEW SHEET ===")
print("Total pending:", len(pending))
print("Saved to:", output_file)
