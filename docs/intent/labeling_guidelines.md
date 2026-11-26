
# KALEROSE Intent Labeling Guidelines

Version: draft_v1
Status: Pending AI Engineer Review

## 1. Tujuan

Dokumen ini digunakan untuk menjaga konsistensi
pemberian label pada pesan customer KALEROSE.

Satu baris dataset mewakili satu pesan dengan
satu label intent utama.

## 2. Daftar Intent

### tanya_produk
Customer mencari informasi tentang produk,
jenis bunga, harga, warna, ukuran, atau stok.

Contoh:
"Kak ada buket mawar pink?"

### tanya_layanan
Customer bertanya tentang layanan,
flower class, workshop, atau event.

Contoh:
"Ada flower class minggu ini?"

### pemesanan
Customer menyatakan keinginan untuk memesan
produk tanpa permintaan custom yang dominan.

Contoh:
"Aku mau order buket untuk besok."

### custom_order
Customer meminta rangkaian dengan
spesifikasi atau personalisasi khusus.

Contoh:
"Bisa custom buket pink putih budget 300rb?"

### keluhan
Customer menyampaikan ketidakpuasan
terhadap produk atau layanan.

Contoh:
"Buket yang datang beda dari pesanan."

### lainnya
Pesan yang tidak termasuk lima intent utama.

Contoh:
"Makasih banyak kak."

## 3. Aturan Labeling

1. Gunakan maksud utama pesan.
2. Jangan menentukan label hanya dari keyword.
3. Jangan mengarang informasi produk atau kebijakan.
4. Pesan ambigu harus ditandai untuk review.
5. Pesan dengan lebih dari satu intent perlu
   ditinjau sebelum diberikan satu label utama.

## 4. Hard Negative

Hard negative adalah contoh pesan yang secara
kosakata mirip dengan intent lain, tetapi
mempunyai maksud utama berbeda.

Contoh:

"Kak ada buket custom warna pink?"
Label: tanya_produk
Alasan: Customer bertanya tentang ketersediaan.

"Aku mau pesan buket custom pink putih."
Label: custom_order
Alasan: Customer meminta pesanan personalisasi.

## 5. Sumber Dataset

manual:
Contoh sintetis yang ditulis dan direview manual.

synthetic_ai:
Contoh sintetis hasil AI yang harus direview.

real_chat:
Chat asli yang hanya boleh digunakan jika
telah mendapat izin dan dilakukan de-identifikasi.

## 6. Status

Panduan ini masih draft dan memerlukan
konfirmasi label dari AI Engineer.
