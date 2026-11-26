
from pathlib import Path
import pandas as pd

# Dataset hasil human review
input_file = Path(
    "data/processed/intent/intent_dataset_reviewed.csv"
)

# Dataset baru, belum approved
output_file = Path(
    "data/interim/intent/intent_dataset_expanded_v1.csv"
)

df = pd.read_csv(input_file, dtype={"id": str})

# Format:
# chat, intent, gaya_bahasa, hard_negative, catatan
examples = [
    # TANYA PRODUK
    ("hrg buket mawar brp kak?", "tanya_produk", "singkatan", False, "Pertanyaan harga"),
    ("Apakah tersedia buket bunga matahari?", "tanya_produk", "formal", False, "Pertanyaan ketersediaan"),
    ("kak ada buket buat wisuda ga?", "tanya_produk", "santai", False, "Pertanyaan produk untuk acara"),
    ("buketnya ada yg ukuran mini?", "tanya_produk", "singkatan", False, "Pertanyaan ukuran"),
    ("bunga tulipnya masi ready gk?", "tanya_produk", "typo", False, "Pertanyaan stok"),

    # TANYA LAYANAN
    ("Apakah KALEROSE mengadakan kelas merangkai bunga?", "tanya_layanan", "formal", False, "Pertanyaan workshop"),
    ("flower class nya bayar brp?", "tanya_layanan", "singkatan", False, "Pertanyaan biaya kelas"),
    ("kak bisa ikut workshop rame rame?", "tanya_layanan", "santai", False, "Pertanyaan peserta workshop"),
    ("cara dftar flower class gmn?", "tanya_layanan", "typo", False, "Pertanyaan pendaftaran"),
    ("ada jadwal event bulan depan?", "tanya_layanan", "santai", False, "Pertanyaan jadwal"),

    # PEMESANAN
    ("Saya ingin memesan satu buket bunga.", "pemesanan", "formal", False, "Niat memesan"),
    ("kak aku mau order buat besok", "pemesanan", "santai", False, "Pemesanan"),
    ("mau checkout buket yg ini", "pemesanan", "singkatan", False, "Konfirmasi pembelian"),
    ("aku jadi pesen buketnya ya", "pemesanan", "santai", False, "Keputusan membeli"),
    ("sya mau psn bunga buat ibu", "pemesanan", "typo", False, "Pemesanan"),

    # CUSTOM ORDER
    ("Aku ingin buket kombinasi mawar putih dan baby breath.", "custom_order", "formal", False, "Kombinasi bunga"),
    ("bisa buatin buket tema biru putih?", "custom_order", "santai", False, "Permintaan tema"),
    ("mau custom buket sesuai foto ini kak", "custom_order", "santai", False, "Referensi desain"),
    ("bikinin buket budget 250rb warna pastel ya", "custom_order", "singkatan", False, "Budget dan warna"),
    ("kak bsa custom buket pink sm ungu?", "custom_order", "typo", False, "Permintaan custom"),

    # KELUHAN
    ("Bunga yang saya terima tidak sesuai pesanan.", "keluhan", "formal", False, "Ketidaksesuaian"),
    ("kak kok bunganya udah layu?", "keluhan", "santai", False, "Keluhan kualitas"),
    ("pesanan saya datang terlambat", "keluhan", "formal", False, "Keluhan pengiriman"),
    ("wrna buketnya beda bgt kak", "keluhan", "singkatan", False, "Keluhan warna"),
    ("packingnya rusakk pas dateng", "keluhan", "typo", False, "Keluhan pengemasan"),

    # LAINNYA
    ("Terima kasih atas bantuannya.", "lainnya", "formal", False, "Ucapan terima kasih"),
    ("okee kak makasiii", "lainnya", "santai", False, "Ucapan terima kasih"),
    ("siapp noted", "lainnya", "singkatan", False, "Konfirmasi"),
    ("selamat siang kak", "lainnya", "santai", False, "Sapaan"),
    ("wah cantikk bgtt bunganya", "lainnya", "typo", False, "Pujian tanpa pertanyaan")
]

# Membuat ID baru
start_id = max(int(x) for x in df["id"]) + 1

new_rows = []

for i, (chat, intent, gaya, hard_negative, note) in enumerate(examples):
    new_rows.append({
        "id": str(start_id + i).zfill(3),
        "chat": chat,
        "intent": intent,
        "source": "manual",
        "split": "",
        "gaya_bahasa": gaya,
        "is_hard_negative": hard_negative,
        "catatan": note,
        "review_status": "pending_review",
        "review_note": ""
    })

new_df = pd.DataFrame(new_rows)

# Gabungkan dengan dataset lama
result = pd.concat([df, new_df], ignore_index=True)

# QA sederhana
assert len(result) == 66, "Jumlah dataset tidak sesuai"
assert result["id"].is_unique, "ID duplikat"
assert result["chat"].str.lower().str.strip().is_unique, (
    "Ada chat duplikat"
)

# Simpan
output_file.parent.mkdir(parents=True, exist_ok=True)
result.to_csv(output_file, index=False, encoding="utf-8-sig")

print("=== KALEROSE DATASET EXPANSION ===")
print("Original rows:", len(df))
print("Added rows:", len(new_df))
print("Total rows:", len(result))
print("Approved:", (result["review_status"] == "approved").sum())
print("Pending:", (result["review_status"] == "pending_review").sum())

print("\nIntent distribution:")
print(result["intent"].value_counts())

print("\nSaved to:", output_file)
