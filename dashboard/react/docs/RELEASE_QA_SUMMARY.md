# Ringkasan QA v1.0.0-preintegration

**Ready with limitations** untuk handover pengembangan internal melalui branch `feature/admin-dashboard-preintegration`.

QA final mencatat 50 pemeriksaan lulus dan tiga pemeriksaan pending. Cakupan mencakup rekonsiliasi historis, integritas BI dan katalog, sinkronisasi katalog dari ZIP/direktori, validasi skema, sembilan halaman dasbor, ekspor Excel/PDF, build tanpa dataset privat, dan pembatasan endpoint loopback. Pengujian browser mencakup tema terang/gelap dan empat lebar layar. Uji perangkat fisik/lintas browser, integrasi backend end-to-end, serta pemrosesan berkas pihak luar dengan prototipe Python tetap pending.

Agregat, snapshot, gambar, ekspor, hasil audit rinci, dan bukti QA internal didistribusikan melalui kanal privat yang disetujui. Handover kode meliputi [instalasi](02_Installation_Guide.md), [catatan rilis](08_Release_Notes.md), [batasan termasuk advisori](07_Known_Limitations.md), dan [checklist tim](TEAM_HANDOVER.md). Migrasi database, autentikasi produksi, dan publikasi katalog memerlukan persetujuan tersendiri.

## v1.0.1-preintegration · penyelarasan katalog

Regresi Python (16 pemeriksaan, termasuk 11 pemeriksaan katalog), Chrome (35 pemeriksaan), akses endpoint lokal (8 pemeriksaan), serta build TypeScript/Vite lulus pada handover. Snapshot lama diuji dengan data lokal. Status harga baru, konsolidasi produk, varian, dan normalisasi ketersediaan diuji dengan fixture sintetis. Ketiga tipe harga operasional tetap mengikuti kategori katalog asal. Ketersediaan manual dikelola melalui editor produk setelah kontrak mutasi terverifikasi.

Aktivasi handover revisi, persetujuan identitas kanonis, mutasi editor, dan staging Supabase masih menunggu. Integritas transaksi, BI, serta snapshot aktif terverifikasi melalui SHA-256.
