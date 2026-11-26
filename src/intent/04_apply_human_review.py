
from pathlib import Path
import pandas as pd

# 1. Lokasi file
input_file = Path("data/interim/intent/intent_review.csv")
output_file = Path("data/interim/intent/intent_reviewed_v1.csv")

# 2. Membaca dataset
df = pd.read_csv(input_file, dtype={"id": str})

# 3. Keputusan human review Fio
decisions = {
    "021": {
        "intent": "pemesanan",
        "note": "Customer sudah memutuskan membeli buket."
    },
    "022": {
        "intent": "tanya_produk",
        "note": "Customer bertanya tentang opsi personalisasi, belum meminta desain tertentu."
    },
    "028": {
        "intent": "keluhan",
        "note": "Pesan diperlakukan sebagai laporan masalah pengiriman."
    }
}

# 4. Memperbarui label dan status
for id_chat, decision in decisions.items():

    mask = df["id"] == id_chat

    if mask.sum() != 1:
        raise ValueError(
            f"ID {id_chat} tidak ditemukan atau tidak unik."
        )

    df.loc[mask, "intent"] = decision["intent"]
    df.loc[mask, "review_status"] = "approved"
    df.loc[mask, "review_note"] = decision["note"]

# 5. Menyimpan hasil tanpa mengubah file lama
df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

# 6. Menampilkan hasil
print("=== KALEROSE HUMAN REVIEW ===")
print("Total rows:", len(df))

print("\nReview status:")
print(df["review_status"].value_counts())

print("\nReviewed cases:")
print(
    df.loc[
        df["id"].isin(decisions.keys()),
        ["id", "chat", "intent", "review_status"]
    ].to_string(index=False)
)

print("\nSaved to:", output_file)
