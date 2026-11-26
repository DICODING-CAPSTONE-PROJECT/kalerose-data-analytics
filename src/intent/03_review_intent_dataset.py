
from pathlib import Path
import pandas as pd

input_file = Path("data/interim/intent/intent_dataset_v2.csv")
output_file = Path("data/interim/intent/intent_review.csv")

df = pd.read_csv(input_file, dtype={"id": str})

# Pesan yang membutuhkan review manual
review_cases = {
    "bisa request warna buket sendiri?":
        "Pertanyaan kemampuan custom vs permintaan custom",

    "pesanan aku belum sampai":
        "Status pengiriman vs keluhan keterlambatan",

    "aku jadi ambil buket yang tadi ya":
        "Memerlukan konteks percakapan sebelumnya"
}

df["review_status"] = "approved"
df["review_note"] = ""

for chat, reason in review_cases.items():
    mask = df["chat"].str.lower().str.strip() == chat
    df.loc[mask, "review_status"] = "needs_review"
    df.loc[mask, "review_note"] = reason

# Approved di sini hanya status awal audit otomatis,
# bukan bukti bahwa label sudah diperiksa manusia.
df.loc[
    df["review_status"] == "approved",
    "review_status"
] = "pending_review"

df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== INTENT REVIEW ===")
print("Total rows:", len(df))
print()
print(df["review_status"].value_counts())
print()
print("Cases needing attention:")
print(
    df.loc[
        df["review_status"] == "needs_review",
        ["id", "chat", "intent", "review_note"]
    ].to_string(index=False)
)
print()
print("Saved to:", output_file)
