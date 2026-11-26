
from pathlib import Path
import pandas as pd

output_file = Path(
    "data/interim/intent/scenario_bank.csv"
)

# Setiap intent memiliki beberapa situasi customer
scenarios = {
    "tanya_produk": [
        "harga buket",
        "stok bunga",
        "warna bunga",
        "ukuran buket",
        "jenis bunga",
        "katalog produk",
        "buket untuk wisuda",
        "buket untuk ulang tahun",
        "buket untuk anniversary",
        "pilihan bunga berdasarkan budget"
    ],

    "tanya_layanan": [
        "jadwal flower class",
        "biaya workshop",
        "pendaftaran workshop",
        "workshop untuk pemula",
        "kelas untuk kelompok",
        "jadwal event",
        "lokasi workshop",
        "durasi flower class",
        "kuota peserta",
        "informasi layanan dekorasi"
    ],

    "pemesanan": [
        "pesan buket wisuda",
        "pesan buket ulang tahun",
        "pesan buket anniversary",
        "konfirmasi pembelian",
        "checkout buket",
        "pesan buket untuk besok",
        "pesan buket untuk ibu",
        "pesan buket untuk teman",
        "pesan buket untuk pasangan",
        "pesan buket untuk hadiah"
    ],

    "custom_order": [
        "kombinasi dua jenis bunga",
        "kombinasi tiga warna",
        "buket sesuai foto referensi",
        "buket sesuai budget",
        "buket dengan inisial",
        "buket tema pastel",
        "buket tema monokrom",
        "buket dengan kartu ucapan khusus",
        "buket dengan ukuran khusus",
        "buket berdasarkan tema acara"
    ],

    "keluhan": [
        "bunga layu",
        "buket rusak",
        "warna tidak sesuai",
        "pesanan terlambat",
        "packing rusak",
        "jumlah bunga tidak sesuai",
        "kartu ucapan salah",
        "produk tertukar",
        "pelayanan kurang memuaskan",
        "pesanan tidak lengkap"
    ],

    "lainnya": [
        "ucapan terima kasih",
        "sapaan pagi",
        "sapaan siang",
        "sapaan malam",
        "konfirmasi singkat",
        "pujian produk",
        "emoji tanpa pertanyaan",
        "ucapan selamat",
        "obrolan umum",
        "pesan tidak relevan"
    ]
}

rows = []

for intent, items in scenarios.items():
    for number, scenario in enumerate(items, start=1):
        rows.append({
            "scenario_id": f"{intent}_{number:02d}",
            "intent": intent,
            "scenario": scenario
        })

df = pd.DataFrame(rows)

assert len(df) == 60
assert df["scenario_id"].is_unique

output_file.parent.mkdir(
    parents=True,
    exist_ok=True
)

df.to_csv(
    output_file,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE SCENARIO BANK ===")
print("Total scenarios:", len(df))

print("\nScenarios per intent:")
print(df["intent"].value_counts())

print("\nSaved to:", output_file)
