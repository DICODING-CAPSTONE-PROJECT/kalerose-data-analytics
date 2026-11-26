
from pathlib import Path
import pandas as pd
import random
import re

random.seed(42)

BASE = Path("data/interim/intent/intent_dataset_hardneg_v1.csv")
OUTPUT = Path("data/processed/intent/intent_dataset_300.csv")

df = pd.read_csv(BASE, dtype={"id": str}).fillna("")

# Bank kalimat dasar. Setiap intent punya maksud yang jelas.
bank = {
    "tanya_produk": [
        "ada buket {item}?",
        "berapa harga buket {item}?",
        "buket {item} masih tersedia?",
        "boleh lihat contoh buket {item}?",
        "ada pilihan ukuran untuk buket {item}?",
        "buket {item} cocok untuk hadiah?",
        "ada katalog buket {item}?",
        "buket {item} bisa dipesan untuk minggu depan?",
        "warna apa saja yang tersedia untuk buket {item}?",
        "ada rekomendasi buket {item}?"
    ],
    "tanya_layanan": [
        "ada jadwal {item} bulan ini?",
        "bagaimana cara daftar {item}?",
        "berapa biaya mengikuti {item}?",
        "apakah {item} terbuka untuk pemula?",
        "berapa lama durasi {item}?",
        "apakah {item} bisa diikuti berkelompok?",
        "di mana lokasi {item}?",
        "berapa kuota peserta {item}?",
        "apakah perlu membawa perlengkapan untuk {item}?",
        "kapan pendaftaran {item} dibuka?"
    ],
    "pemesanan": [
        "aku mau pesan buket untuk {item}",
        "saya ingin order bunga buat {item}",
        "kak aku jadi beli buket untuk {item}",
        "tolong proses pesanan buket untuk {item}",
        "aku mau checkout buket hadiah {item}",
        "saya mau melakukan pemesanan bunga untuk {item}",
        "kak pesankan satu buket buat {item}",
        "aku sudah pilih buketnya, mau order untuk {item}",
        "mau beli satu buket untuk {item}",
        "aku fix pesan buket buat {item}"
    ],
    "custom_order": [
        "tolong buatkan buket dengan {item}",
        "aku mau custom buket dengan {item}",
        "bisa bikinin buket dengan {item}?",
        "saya ingin buket khusus dengan {item}",
        "kak tolong rangkai buket dengan {item}",
        "aku pesan desain buket dengan {item}",
        "buatkan buket sesuai request {item}",
        "aku mau desain buket yang memakai {item}",
        "tolong sesuaikan buket dengan {item}",
        "bikinin buket custom pakai {item}"
    ],
    "keluhan": [
        "kak pesanan aku bermasalah karena {item}",
        "saya mau komplain, {item}",
        "tolong bantu, {item}",
        "kecewa banget karena {item}",
        "kenapa ya {item}?",
        "aku mau lapor kalau {item}",
        "mohon ditindaklanjuti karena {item}",
        "kak ini gimana, {item}",
        "aku terima pesanan tapi {item}",
        "saya kurang puas karena {item}"
    ],
    "lainnya": [
        "makasih banyak kak {item}",
        "oke kak {item}",
        "siap kak {item}",
        "terima kasih ya {item}",
        "halo kak {item}",
        "noted kak {item}",
        "baik kak {item}",
        "wah keren {item}",
        "sip kak {item}",
        "semangat terus ya {item}"
    ]
}

items = {
    "tanya_produk": [
        "mawar merah", "mawar putih", "mawar pink",
        "tulip", "sunflower", "baby breath",
        "bunga pastel", "bunga ungu", "bunga wisuda",
        "bunga ulang tahun", "bunga anniversary",
        "bunga kecil", "bunga ukuran besar"
    ],
    "tanya_layanan": [
        "flower class", "workshop merangkai bunga",
        "kelas florist", "kelas bunga akhir pekan",
        "workshop bunga pemula", "kelas merangkai buket",
        "flower workshop", "kelas dekorasi bunga"
    ],
    "pemesanan": [
        "wisuda adik", "ulang tahun ibu", "anniversary",
        "hadiah teman", "ulang tahun pacar",
        "hari ibu", "kelulusan", "hadiah guru",
        "acara kantor", "hadiah sahabat"
    ],
    "custom_order": [
        "mawar pink dan putih",
        "tema pastel",
        "warna ungu dan biru",
        "budget 200 ribu",
        "budget 300 ribu",
        "foto referensi yang aku kirim",
        "campuran tulip dan mawar",
        "kartu ucapan khusus",
        "tema minimalis",
        "warna merah dan krem",
        "inisial nama penerima",
        "kombinasi tiga warna"
    ],
    "keluhan": [
        "bunganya layu",
        "buket datang rusak",
        "warna bunga tidak sesuai",
        "pesanan terlambat",
        "packing sobek",
        "kartu ucapannya salah",
        "bunga yang dikirim kurang",
        "buketnya tertukar",
        "hasil rangkaian berbeda dari foto",
        "pesanan belum sampai"
    ],
    "lainnya": [
        "hehe", "ya", "banget", "semuanya",
        "sukses selalu", "untuk bantuannya",
        "bunganya cantik", "sudah aku catat",
        "sampai ketemu", "selamat pagi",
        "selamat siang", "selamat malam"
    ]
}

styles = ["santai", "formal", "singkatan", "typo"]

def apply_style(chat, style):
    if style == "formal":
        chat = chat.replace("aku", "saya")
        chat = chat.replace("bikinin", "buatkan")
        chat = chat.replace("makasih", "terima kasih")
        chat = chat.replace("gimana", "bagaimana")
        chat = chat.replace("kak", "Kak")
        return chat[0].upper() + chat[1:] + "."

    if style == "singkatan":
        replacements = {
            "berapa": "brp",
            "untuk": "utk",
            "dengan": "dgn",
            "yang": "yg",
            "sudah": "udh",
            "pesanan": "psnan",
            "bunga": "bnga",
            "banget": "bgt",
            "terima kasih": "mksh"
        }
        for old, new in replacements.items():
            chat = re.sub(
                rf"\b{re.escape(old)}\b",
                new,
                chat
            )
        return chat

    if style == "typo":
        replacements = {
            "buket": "bukett",
            "bunga": "bungaa",
            "pesan": "pesenn",
            "tolong": "tolongg",
            "berapa": "brapaa",
            "kak": "kakk"
        }
        for old, new in replacements.items():
            chat = re.sub(
                rf"\b{re.escape(old)}\b",
                new,
                chat
            )
        return chat

    return chat


def normalize(chat):
    return re.sub(
        r"\s+", " ",
        re.sub(r"[^\w\s]", "", chat.lower())
    ).strip()


existing_chats = set(df["chat"].map(normalize))
new_rows = []

next_id = max(df["id"].astype(int)) + 1

for intent in bank:
    current = int((df["intent"] == intent).sum())
    needed = 50 - current

    candidates = []

    for template in bank[intent]:
        for item in items[intent]:
            for style in styles:
                chat = apply_style(
                    template.format(item=item),
                    style
                )

                candidates.append((chat, style))

    random.shuffle(candidates)

    added = 0

    for chat, style in candidates:
        normalized = normalize(chat)

        if normalized in existing_chats:
            continue

        existing_chats.add(normalized)

        new_rows.append({
            "id": str(next_id).zfill(3),
            "chat": chat,
            "intent": intent,
            "source": "manual",
            "split": "",
            "gaya_bahasa": style,
            "is_hard_negative": False,
            "catatan": "Synthetic template-generated; ChatGPT-assisted; requires human review",
            "review_status": "pending_review",
            "review_note": ""
        })

        next_id += 1
        added += 1

        if added == needed:
            break

    if added != needed:
        raise ValueError(
            f"Kurang kandidat untuk {intent}: "
            f"butuh {needed}, dapat {added}"
        )

new_df = pd.DataFrame(new_rows)
result = pd.concat([df, new_df], ignore_index=True)

# QA
assert len(result) == 300
assert result["id"].is_unique
assert result["chat"].map(normalize).is_unique
assert (result["intent"].value_counts() == 50).all()

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

result.to_csv(
    OUTPUT,
    index=False,
    encoding="utf-8-sig"
)

print("=== KALEROSE DATASET 300 ===")
print("Original:", len(df))
print("Generated:", len(new_df))
print("Total:", len(result))

print("\nIntent distribution:")
print(result["intent"].value_counts())

print("\nReview status:")
print(result["review_status"].value_counts())

print("\nSaved to:", OUTPUT)
