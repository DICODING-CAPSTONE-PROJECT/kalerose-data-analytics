
from pathlib import Path
import pandas as pd

input_file = Path(
    "data/interim/intent/generation_batch_01.csv"
)

output_file = Path(
    "data/interim/intent/generation_batch_01_revised.csv"
)

df = pd.read_csv(input_file, dtype={"slot_id": str})

revisions = {
    "GEN-075": "Kak, aku jadi beli buket yang tadi ya",
    "GEN-107": "Kak, bikinin buket campuran mawar dan tulip dong",
    "GEN-108": "Kak, aku mau buket warna pink, putih, sama ungu",
    "GEN-109": "Kak, tolong buatkan buket seperti foto yang aku kirim",
    "GEN-110": "Kak, bikinin buket custom dengan budget 200 ribu ya",
    "GEN-179": "Makasih banyak ya kak, bunganya cantik banget",
    "GEN-180": "Pagi kak!",
    "GEN-181": "Selamat siang kak",
    "GEN-182": "Malam kak, halo!",
    "GEN-146": "Kak, pesanan aku belum sampai padahal sudah lewat jadwal"
}

# Pastikan semua ID revisi ada di dataset
assert set(revisions).issubset(set(df["slot_id"]))

# Terapkan revisi
df["chat"] = df.apply(
    lambda row: revisions.get(row["slot_id"], row["chat"]),
    axis=1
)

# Tetap pending sampai disetujui manusia
df["review_status"] = "pending_review"

# Quality assurance
assert len(df) == 24
assert df["slot_id"].is_unique
assert df["chat"].notna().all()
assert df["chat"].str.strip().ne("").all()
assert df["chat"].str.lower().str.strip().is_unique

output_file.parent.mkdir(parents=True, exist_ok=True)

df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE BATCH 01 REVISION ===")
print("Total rows:", len(df))
print("Revised rows:", len(revisions))
print("Pending review:", (df["review_status"] == "pending_review").sum())

print("\nRevised examples:")
print(
    df[df["slot_id"].isin(revisions)][
        ["slot_id", "chat", "intent"]
    ].to_string(index=False)
)

print("\nSaved to:", output_file)
