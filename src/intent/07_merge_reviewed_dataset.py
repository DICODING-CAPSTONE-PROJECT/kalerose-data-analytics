
from pathlib import Path
import pandas as pd

# 1. Lokasi file
base_file = Path(
    "data/interim/intent/intent_reviewed_v1.csv"
)

approved_file = Path(
    "data/interim/intent/review_approved.csv"
)

output_file = Path(
    "data/processed/intent/intent_dataset_reviewed.csv"
)

# 2. Membaca dataset
base = pd.read_csv(base_file, dtype={"id": str})
approved = pd.read_csv(approved_file, dtype={"id": str})

# 3. Validasi sebelum penggabungan
assert len(base) == 36, "Dataset awal bukan 36 chat"
assert len(approved) == 33, "File approval bukan 33 chat"

assert base["id"].is_unique, "ID dataset awal duplikat"
assert approved["id"].is_unique, "ID approval duplikat"

assert set(approved["id"]).issubset(set(base["id"])), (
    "Ada ID approval yang tidak ada di dataset awal"
)

assert (approved["review_decision"] == "approve").all(), (
    "Masih ada chat yang belum disetujui"
)

# 4. Gabungkan berdasarkan ID
result = base.set_index("id")

for _, row in approved.iterrows():
    chat_id = row["id"]

    assert result.loc[chat_id, "chat"] == row["chat"], (
        f"Teks chat ID {chat_id} tidak cocok"
    )

    result.loc[chat_id, "intent"] = row["final_intent"]
    result.loc[chat_id, "review_status"] = "approved"
    result.loc[chat_id, "review_note"] = (
        row["reviewer_note"]
        if pd.notna(row["reviewer_note"])
        else ""
    )

result = result.reset_index()

# 5. Quality assurance
assert len(result) == 36
assert result["id"].is_unique
assert (result["review_status"] == "approved").all()
assert result["intent"].notna().all()

# 6. Simpan hasil
output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

result.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

# 7. Tampilkan laporan
print("=== KALEROSE REVIEWED DATASET ===")
print("Total rows:", len(result))
print("Approved:", (result["review_status"] == "approved").sum())
print("Pending:", (result["review_status"] == "pending_review").sum())
print("Duplicate IDs:", result["id"].duplicated().sum())

print("\nIntent distribution:")
print(result["intent"].value_counts())

print("\nSaved to:", output_file)
