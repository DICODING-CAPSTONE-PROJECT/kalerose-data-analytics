# Deployment standalone admin Kalerose

Gunakan satu VM Linux dengan Node LTS yang kompatibel, Caddy, dan direktori privat pada disk persisten. Vite membangun antarmuka. Proses Node melayani antarmuka, sesi, dan data pada origin yang sama. Rute halaman memakai fragmen seperti `/#catalog`, sehingga refresh tetap memuat shell dari `/`. Semua URL layanan privat berada di `/__kalerose/`.

Vercel dan Netlify dapat menyajikan Vite dengan functions. Arsitektur tersebut perlu penyimpanan privat dan pengelolaan sesi lintas instance, serta penyesuaian terhadap batas functions. Satu VM mendukung penyimpanan lokal privat dan pencabutan sesi pada satu proses. [Batas Vercel Functions](https://vercel.com/docs/functions/limitations) · [Konfigurasi Netlify Functions](https://docs.netlify.com/build/functions/configuration/) · [HTTPS otomatis Caddy](https://caddyserver.com/docs/automatic-https)

## Build dan layanan

- Root aplikasi `dashboard/react`. Build menggunakan `npm ci && npm run build`. Output Vite di `dist/`.
- Jalankan `npm start` dari root aplikasi sebagai akun layanan tanpa hak administrator. Unit `server/kalerose-admin.service` memakai akun `kalerose`, symlink `/srv/kalerose/current` ke root aplikasi yang dibangun, binary `/usr/bin/node`, dan `/etc/kalerose/admin.env`. Sesuaikan path Node bila diperlukan. Instal unit ke `/etc/systemd/system/`, lalu jalankan `systemctl daemon-reload` dan `systemctl enable --now kalerose-admin`. Gunakan satu instance. Restart mencabut sesi yang masih aktif.
- Gunakan `server/Caddyfile` pada Caddy. Atur DNS domain admin ke VM dan jalankan `caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` sebelum reload. Konfigurasikan `KALEROSE_DOMAIN` pada layanan Caddy.
- Caddy memakai port 80/443 untuk HTTPS dan pengelolaan sertifikat. Batasi akses admin dengan firewall, jaringan organisasi, atau VPN sesuai kebijakan tim. Pertahankan Node pada loopback. Sesuaikan upstream Caddy bila port Node diubah.
- File environment layanan hanya dapat dibaca operator. Gunakan `server/.env.example` sebagai daftar nama variabel. Node membaca environment proses. `VITE_*` adalah konfigurasi frontend yang dapat dibaca browser.

| Variabel | Nilai pada host |
|---|---|
| `KALEROSE_DOMAIN` | Nama domain pada Caddy |
| `KALEROSE_ORIGIN` | Origin HTTPS persis seperti yang dibuka pengguna, tanpa slash akhir |
| `KALEROSE_ADMIN_EMAIL` | Email satu akun admin yang ditetapkan operator |
| `KALEROSE_ADMIN_SCRYPT` | Hash bersalt dari helper password. Masukkan password kuat yang dihasilkan password manager melalui stdin yang terlindungi. |
| `KALEROSE_PRIVATE_DIR` | Path absolut ke direktori snapshot privat yang sudah divalidasi |
| `PORT` | Port backend loopback, default 8080 |

Jalankan `node server/hash-password.mjs` dengan password melalui stdin dan simpan hanya output `salt:hash` di konfigurasi layanan. Bagikan password melalui password manager. Sesi menggunakan cookie Secure, HttpOnly dan SameSite=Strict selama 30 menit. Logout mencabut sesi di server. Rotasi kredensial dengan membuat hash baru dan restart. Akun tunggal ini memerlukan persetujuan operator. Jika organisasi mewajibkan MFA atau identitas per staf, selesaikan integrasi identity provider sebelum go-live.

## Provisioning dan pembaruan

Dari mesin Data Science dengan data privat dan baseline yang disahkan, jalankan dari root repo.

```sh
python scripts/provision_standalone.py --baseline /private/path/approved-baseline.json \
  --catalog-sha256 APPROVED_CATALOG_SHA256 \
  --destination /private/path/new-standalone-snapshot
```

Skrip memeriksa SHA-256 handoff dan BI, rekonsiliasi BI, revision dan hash katalog, serta seluruh gambar melalui manifest. Paket berisi BI, pointer aktif, JSON katalog, manifest, dan foto terdaftar. Transfer paket secara privat ke VM. Beri proses Node akses baca dan beri operator akses tulis. Letakkan paket di luar source tree dan document root. Simpan versi sebelumnya dengan pembatasan akses yang sama. Perubahan snapshot memerlukan direktori versi baru, persetujuan dan restart terjadwal.

Server membatasi layanan foto pada manifest aktif. Respons menggunakan `Cache-Control: no-store`. Exports dibuat di browser dan tersimpan pada perangkat admin. Gunakan pengelolaan perangkat dan kebijakan retensi internal untuk berkas hasil unduhan.

## Smoke test sebelum membuka akses

1. Verifikasi DNS dan sertifikat dari perangkat admin. Buka `/#catalog` pada profil browser bersih. Browser menampilkan login.
2. Periksa permintaan tanpa cookie ke `/__kalerose/session`, `/__kalerose/bi`, `/__kalerose/catalog` dan URL foto. Harapkan 401. Permintaan file JSON dan export mentah di root seharusnya 404.
3. Masuk dengan akun yang ditetapkan. Buka sembilan halaman, refresh rute katalog dan periksa gambar, total BI, serta export Excel/PDF.
4. Keluar dan ulang langkah kedua. Verifikasi sesi juga berakhir setelah 30 menit. Simpan hanya bukti yang diperlukan di kanal internal.
5. Saat rollback, pilih pasangan versi aplikasi dan snapshot yang sebelumnya lulus. Kembalikan path versi pada supervisor dan konfigurasi snapshot, restart, lalu ulang smoke test dengan profil browser bersih.

Operasi awal memerlukan VM, DNS/TLS, akun layanan, konfigurasi jaringan, kredensial admin, transfer snapshot yang diizinkan, dan satu putaran smoke test dari jaringan pengguna.

## Checklist operator VM

1. **Siapkan akses dan anggaran.** Minta akses SSH, hak sudo, akses baca repo GitHub yang ditetapkan maintainer, dan hak mengelola DNS subdomain admin. Sebagai perkiraan awal untuk satu admin aktif, gunakan VM Linux 1 vCPU, RAM 2 GiB, dan disk 20 GiB. Ukur pada host sebelum membuka akses.
2. **Siapkan Linux dan Node.** Perbarui paket OS, instal Git, Node LTS yang memenuhi `engines`, dan Caddy dari sumber resmi. Cek `node -v`, `npm -v`, dan lokasi binary Node. Buat akun layanan tanpa login bernama `kalerose`.
3. **Clone dan build.** Dengan akses GitHub read-only yang diberikan maintainer, checkout SHA rilis yang telah disetujui di bawah `/srv/kalerose/releases/`. Dari `dashboard/react`, jalankan `npm ci && npm run build`. Arahkan `/srv/kalerose/current` ke direktori aplikasi versi tersebut.
4. **Provisioning privat.** Buat paket dari mesin Data Science dengan perintah di atas. Transfer melalui kanal SSH privat ke volume persisten, versi per direktori. Batasi izin file dan pastikan akun layanan dapat membaca paket. Uji ulang checksum setelah transfer.
5. **Konfigurasi akun admin.** Buat kata sandi acak di password manager. Jalankan helper hash melalui stdin. Tulis environment Node di `/etc/kalerose/admin.env` dengan izin 0600. Tetapkan email, hash, origin HTTPS, path snapshot, dan port. Simpan domain pada environment layanan Caddy.
6. **Atur DNS, firewall, dan Caddy.** Arahkan A/AAAA ke host yang benar. Batasi SSH dan akses pengguna admin sesuai kebijakan tim. Izinkan jalur validasi sertifikat Caddy melalui 80/443, atau koordinasikan sertifikat yang dikelola organisasi. Pertahankan port Node pada loopback. Pasang dan validasi Caddyfile, lalu aktifkan Caddy.
7. **Jalankan Node melalui systemd.** Instal unit `kalerose-admin.service`. Verifikasi `systemctl status kalerose-admin` dan `journalctl -u kalerose-admin`; hindari mencatat kredensial atau payload data dalam log.
8. **Uji domain nyata sebelum membuka akses admin.** Jalankan smoke test di atas. Periksa HTTPS, atribut cookie, semua halaman dan ekspor, respons 401 untuk BI/katalog/foto tanpa sesi, dan artefak publik. Restart layanan dan simulasikan redeploy untuk memverifikasi paket privat tetap utuh dan dapat dibaca. Pastikan logout dan kedaluwarsa menolak sesi lama.
9. **Uji rollback.** Catat SHA aplikasi dan versi paket privat. Pertahankan satu pasangan sebelumnya. Kembalikan symlink dan path snapshot, restart, kemudian ulangi pemeriksaan HTTPS, autentikasi, privasi, dan data.

## Opsi layanan Node terkelola

Render Web Service berbayar dengan persistent disk menyediakan runtime Node, disk persisten dan HTTPS terkelola. Penilaian ini mengasumsikan satu instance dan penempatan snapshot pada mount privat. Render mengharuskan listener ingress pada `0.0.0.0` dan port layanan. Implementasi ini mengikat Node ke loopback. Untuk mempertahankan pola Caddy + Node, diperlukan container atau proses yang menjalankan Caddy sebagai ingress pada port Render, dengan pemeriksaan Host, TLS, mount, provisioning dan pembatasan akses di lingkungan target. Alternatif terminasi TLS terkelola langsung ke Node memerlukan perubahan binding dan review rancangan. VM tetap menjadi target yang sudah disiapkan. [Render Web Services](https://render.com/docs/web-services) · [Render Persistent Disks](https://render.com/docs/disks) · [Render Custom Domains](https://render.com/docs/custom-domains)
