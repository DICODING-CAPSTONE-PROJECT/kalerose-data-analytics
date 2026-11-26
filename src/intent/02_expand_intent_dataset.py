
from pathlib import Path
import pandas as pd

input_file = Path("data/interim/intent/intent_dataset_draft.csv")
output_file = Path("data/interim/intent/intent_dataset_v2.csv")

df = pd.read_csv(input_file, dtype={"id": str})

# Format: chat, intent, gaya_bahasa, is_hard_negative, catatan
examples = [
    # TANYA PRODUK
    ("ada bunga tulip gak kak?", "tanya_produk", "santai", False, "Ketersediaan produk"),
    ("boleh minta katalog buketnya?", "tanya_produk", "sopan", False, "Permintaan katalog"),
    ("harga buket mawar berapa ya?", "tanya_produk", "santai", False, "Pertanyaan harga"),
    ("buket ukuran kecil ada?", "tanya_produk", "singkat", False, "Pertanyaan ukuran"),
    ("ready bunga warna ungu?", "tanya_produk", "santai", False, "Pertanyaan stok"),

    # TANYA LAYANAN
    ("kalerose ada workshop apa aja?", "tanya_layanan", "santai", False, "Informasi workshop"),
    ("cara daftar flower class gimana?", "tanya_layanan", "santai", False, "Pendaftaran kelas"),
    ("boleh ikut kelas merangkai bunga?", "tanya_layanan", "sopan", False, "Informasi kelas"),
    ("ada event minggu depan?", "tanya_layanan", "singkat", False, "Informasi event"),
    ("workshopnya untuk pemula bisa?", "tanya_layanan", "santai", False, "Syarat workshop"),

    # PEMESANAN
    ("aku mau order satu buket", "pemesanan", "santai", False, "Niat pemesanan"),
    ("mau pesan bunga buat wisuda", "pemesanan", "santai", False, "Pemesanan wisuda"),
    ("saya ingin memesan buket", "pemesanan", "formal", False, "Niat pemesanan formal"),
    ("kak mau checkout buketnya", "pemesanan", "santai", False, "Konfirmasi pemesanan"),
    ("aku jadi ambil buket yang tadi ya", "pemesanan", "santai", False, "Konfirmasi pembelian"),

    # CUSTOM ORDER
    ("bisa request warna buket sendiri?", "custom_order", "santai", False, "Permintaan personalisasi"),
    ("mau buket mix mawar dan tulip", "custom_order", "santai", False, "Kombinasi bunga"),
    ("bisa bikin buket sesuai foto referensi?", "custom_order", "santai", False, "Referensi custom"),
    ("aku mau buket tema pastel", "custom_order", "santai", False, "Tema custom"),
    ("bisa tambah inisial nama di buket?", "custom_order", "santai", False, "Detail personalisasi"),

    # KELUHAN
    ("bunganya datang rusak kak", "keluhan", "santai", False, "Keluhan kondisi produk"),
    ("pesanan aku belum sampai", "keluhan", "santai", False, "Keluhan keterlambatan"),
    ("warna buketnya beda dari pesanan", "keluhan", "santai", False, "Keluhan ketidaksesuaian"),
    ("aku kecewa sama hasil buketnya", "keluhan", "santai", False, "Ketidakpuasan customer"),
    ("packing bunganya rusak pas diterima", "keluhan", "santai", False, "Keluhan pengemasan"),

    # LAINNYA
    ("makasih kak", "lainnya", "santai", False, "Ucapan terima kasih"),
    ("oke siap", "lainnya", "singkat", False, "Konfirmasi singkat"),
    ("hehe lucu banget", "lainnya", "santai", False, "Komentar umum"),
    ("selamat pagi kak", "lainnya", "sopan", False, "Sapaan"),
    ("sip noted ya", "lainnya", "singkat", False, "Acknowledgement")
]

new_rows = []

start_id = max(int(x) for x in df["id"]) + 1

for i, example in enumerate(examples):
    chat, intent, gaya, hard_negative, catatan = example

    new_rows.append({
        "id": str(start_id + i).zfill(3),
        "chat": chat,
        "intent": intent,
        "source": "manual",
        "split": "",
        "gaya_bahasa": gaya,
        "is_hard_negative": hard_negative,
        "catatan": catatan
    })

new_df = pd.DataFrame(new_rows)

result = pd.concat([df, new_df], ignore_index=True)

result.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== INTENT DATASET V2 ===")
print("Original rows:", len(df))
print("Added rows:", len(new_df))
print("Total rows:", len(result))
print("Duplicate chats:", result["chat"].duplicated().sum())
print()
print(result["intent"].value_counts())
print("Saved to:", output_file)
