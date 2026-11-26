
from pathlib import Path
import pandas as pd

input_file = Path(
    "data/interim/intent/intent_dataset_expanded_v1.csv"
)

output_file = Path(
    "data/interim/intent/intent_dataset_hardneg_v1.csv"
)

df = pd.read_csv(input_file, dtype={"id": str})

# Chat yang memiliki kosakata mirip
# tetapi berbeda maksud customer.
examples = [
    ("buket mawar pink masih ada kak?", "tanya_produk"),
    ("aku mau pesan buket mawar pink", "pemesanan"),
    ("bikinin buket mawar pink campur putih ya", "custom_order"),

    ("kak buket custom harganya berapa?", "tanya_produk"),
    ("aku mau order buket custom pink putih", "custom_order"),
    ("pesanan custom aku hasilnya beda", "keluhan"),

    ("ada flower class untuk pemula?", "tanya_layanan"),
    ("aku mau pesan buket buat hadiah flower class", "pemesanan"),
    ("buket hadiah flower class aku rusak", "keluhan"),

    ("bisa request warna buket?", "tanya_produk"),
    ("tolong buatkan buket warna biru putih", "custom_order"),
    ("warna buket yang datang salah", "keluhan"),

    ("buket untuk wisuda ada?", "tanya_produk"),
    ("aku mau pesan buket untuk wisuda", "pemesanan"),
    ("buatkan buket wisuda tema ungu pastel", "custom_order"),

    ("makasih buketnya bagus banget", "lainnya"),
    ("buketnya bagus, harga yang ini berapa?", "tanya_produk"),
    ("buketnya bagus, aku mau beli yang ini", "pemesanan")
]

start_id = max(int(x) for x in df["id"]) + 1

new_rows = []

for i, (chat, intent) in enumerate(examples):
    new_rows.append({
        "id": str(start_id + i).zfill(3),
        "chat": chat,
        "intent": intent,
        "source": "manual",
        "split": "",
        "gaya_bahasa": "santai",
        "is_hard_negative": True,
        "catatan": "Contrastive example; ChatGPT-assisted synthetic",
        "review_status": "pending_review",
        "review_note": ""
    })

new_df = pd.DataFrame(new_rows)

result = pd.concat([df, new_df], ignore_index=True)

# Quality assurance
assert len(result) == 84
assert result["id"].is_unique
assert result["chat"].str.lower().str.strip().is_unique

output_file.parent.mkdir(parents=True, exist_ok=True)

result.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE HARD NEGATIVE DATASET ===")
print("Original rows:", len(df))
print("Added hard negatives:", len(new_df))
print("Total rows:", len(result))
print("Hard negatives:", result["is_hard_negative"].fillna(False).astype(bool).sum())

print("\nIntent distribution:")
print(result["intent"].value_counts())

print("\nSaved to:", output_file)
