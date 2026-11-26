
from pathlib import Path
import pandas as pd

# 1. Tentukan lokasi output
output_dir = Path("data/interim/intent")
output_dir.mkdir(parents=True, exist_ok=True)

# 2. Kolom sesuai ketentuan AI Engineer
columns = [
    "id",
    "chat",
    "intent",
    "source",
    "split",
    "gaya_bahasa",
    "is_hard_negative",
    "catatan"
]

# 3. Contoh pesan sintetis yang ditulis manual
data = [
    ["001", "kak ada buket mawar pink gak?",
     "tanya_produk", "manual", "", "santai", False,
     "Menanyakan ketersediaan produk"],

    ["002", "ada flower class bulan ini kak?",
     "tanya_layanan", "manual", "", "santai", False,
     "Menanyakan layanan workshop"],

    ["003", "halo kak aku mau pesan buket untuk besok",
     "pemesanan", "manual", "", "santai", False,
     "Menyatakan niat memesan"],

    ["004", "bisa custom buket pink putih budget 300rb?",
     "custom_order", "manual", "", "santai", False,
     "Meminta rangkaian dengan spesifikasi khusus"],

    ["005", "kak bunga yang aku terima kok layu ya?",
     "keluhan", "manual", "", "santai", False,
     "Keluhan kualitas bunga"],

    ["006", "makasih banyak ya kak",
     "lainnya", "manual", "", "santai", False,
     "Ucapan terima kasih tanpa permintaan"]
]

# 4. Ubah menjadi DataFrame
df = pd.DataFrame(data, columns=columns)

# 5. Pastikan ID memiliki tiga digit
df["id"] = df["id"].astype(str).str.zfill(3)

# 6. Simpan dataset
output_file = output_dir / "intent_dataset_draft.csv"

df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

# 7. Tampilkan hasil
print("=== KALEROSE INTENT DATASET ===")
print("Total rows:", len(df))
print("Total columns:", len(df.columns))
print("Unique intents:", df["intent"].nunique())
print("Saved to:", output_file)
print()
print(df[["id", "chat", "intent"]].to_string(index=False))
