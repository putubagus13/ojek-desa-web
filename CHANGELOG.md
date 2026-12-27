# Changelog

Semua perubahan penting pada dashboard dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti [SemVer](https://semver.org/lang/id/).

## [Unreleased]

Sprint S1 sampai S7 frontend: login, shift, akun, data master, tarif, customer, order, driver, dispatch otomatis dan manual, rating, laporan, dan audit log.

### Added

- Isian "Alamat jemput" dan "Alamat tujuan" pada titik bebas menerima link peta dari WhatsApp (boleh seluruh pesan): alamat terisi dari gateway peta, pin tersimpan di order, dan tombol "Lepas titik" menghapusnya. Bila kedua ujung berkoordinat (atau satu pin dan satu patokan), "Jarak (km)" terisi otomatis dari rute motor dan boleh diubah. Berlaku juga di form ubah order; membuka form tidak mengubah jarak tersimpan (FR-ORD-11).
- Tombol "Kirim via WhatsApp" pada setiap teks siap salin di detail order. Tombol membuka chat WhatsApp customer order itu dengan teks sudah terisi, sehingga pesan tidak tertempel ke chat customer lain. Tanpa nomor customer yang wajar tombol tidak tampil; "Salin" tetap ada (FR-ORD-07).
- `scripts/docker-push.sh`: membangun image `linux/arm64` (server Oracle Cloud Ampere; `PLATFORM=linux/amd64` untuk server Intel/AMD) dan mengirimnya ke Docker Hub (`putubagus13/ojek-desa-web`) dengan tag versi, `sha-<commit>`, dan `latest`. Image yang sempat dikirim sebelumnya masih `linux/amd64`; push berikutnya dengan versi yang sama menimpanya.

### Changed

- `docker-compose.staging.yml` memakai `image:` dari Docker Hub (variabel `DOCKERHUB_NAMESPACE`, `IMAGE_TAG`), sehingga server tidak perlu kode sumber. `--build` tetap bisa dipakai.
- **Menu di samping** yang bisa diciutkan; di HP dibuka lewat tombol menu. Jarak tepi diperlebar dan warna aksen menjadi hijau tua.
- **Dropdown kustom** menggantikan pilihan bawaan browser; patokan bisa diketik untuk dicari (ADR-0023). Pustaka baru: Radix Select, Radix Popover, `cmdk`.
- **Driver:** ringkasan jumlah per status yang sekaligus menjadi saringan, status berwarna, profil berbentuk kartu, dan tabel yang muat di HP.
- **Pengaturan:** dibagi tiga tab, tabel tarif per km lebih ringkas, dan penjelasan dalam bahasa sehari-hari.
- **Patokan:** daftar dan peta semua patokan berdampingan; jarak antar patokan pindah ke tab sendiri.

### Fixed

- Tabel Zona dan Akun muat di HP tanpa digeser ke samping.
- Isi tabel tidak lagi dipasang ulang saat kolomnya berubah, sehingga fokus keyboard di tabel tidak hilang.

### Added

- **Rating customer** (FR-ORD-08): bintang 1–5 di detail order selesai, bisa dikoreksi.
- Halaman **Laporan** (FR-RPT-01 s.d. 03): ringkasan harian dengan sebaran per status, layanan, zona, dan jam; kinerja driver; dan shift admin.
- Halaman **Audit log** (FR-AUD-01) untuk OWNER, dengan saringan akun, jenis data, dan tanggal.
- **Persiapan staging:** Dockerfile, nginx (dashboard dan API di satu alamat), dan `docker-compose.staging.yml`. `VITE_API_URL` boleh dikosongkan.
- **Kunci Dispatch** (FR-AUTH-06 s.d. 08): atur PIN sendiri dari header, OWNER mereset PIN akun lain, dan pemberitahuan bila kunci terblokir.
- **Dispatch manual** (FR-DSP-04 s.d. 07): pilih driver dari kandidat terurut, ambil alih, ganti driver, dan ubah status atas nama driver, dengan alasan dan PIN.
- **Mode dispatch dan kesehatan bot** (FR-DSP-01, 02, 08, 09): ubah mode (OWNER), banner, dan tombol utama mengikuti mode.
- **Kirim ke driver** (FR-DSP-03): dari detail order, termasuk kirim ulang bila tidak ada yang mengambil.
- **Ronde berjalan** (FR-RT-01): hitung mundur, jumlah peminat, dan tanda ronde ulang di kartu dan detail.
- **Pemberitahuan dapat driver** dengan tombol Buka, di halaman mana pun.
- **Order terjadwal** (FR-ORD-10): detail menyebut kapan order dikirim otomatis.
- **Panel driver** (FR-DRV-04, 05): status, zona, lama menunggu, order hari ini, saringan status dan zona; berubah sendiri lewat realtime. Koordinator langsung diantar ke sini.
- **Data driver** (FR-DRV-01): daftar, cari, tambah, ubah, dan foto.
- **Aktivasi dan status akun** (FR-DRV-02, 03, 06): link dan QR dengan peringatan sebelum tautan lama dilepas, aktifkan, tangguhkan.
- Riwayat order di profil driver (butuh API dengan filter `driverId`).
- **Papan Order** (FR-ORD-09): kolom per status, timer, dan tanda bahaya; semua order aktif ditambah yang selesai atau batal dari order hari ini.
- **Order cepat** (FR-ORD-01, FR-CUS-01, 02): customer dikenali dari nomor WA, tarif langsung terhitung, titik patokan atau titik bebas, titip belanja, dan jadwal jemput.
- **Detail order** (FR-ORD-04 s.d. 07, FR-CUS-03, 04): konfirmasi, transfer diterima, ubah, batal dengan alasan, teks siap salin, riwayat, dan data customer.
- **Realtime** (FR-RT-01): papan dan detail berubah sendiri, menyambung ulang saat sesi diperbarui, dan memberi tanda bila terputus.
- Pustaka dari stack PRD: socket.io-client.
- Halaman **Zona** (FR-MST-01): tambah, ubah, hapus, dan zona tetangga.
- Halaman **Patokan** (FR-MST-02 s.d. 04): titik lewat klik peta atau tempel koordinat, hitung ulang jarak, daftar pasangan yang tak terhubung, dan koreksi manual bertanda.
- Halaman **Pengaturan** (FR-TRF-01, 02): tabel tarif per km, simulasi tarif, serta pengaturan dispatch, tanda bahaya, driver, jam layanan, dan zona waktu. Hanya nilai yang berubah yang dikirim.
- Pustaka dari stack PRD: leaflet dan react-leaflet (dimuat terpisah bersama halaman Patokan).
- Masuk dan keluar (FR-AUTH-01, 02), pemulihan sesi setelah muat ulang, kembali ke halaman semula, dan sinkronisasi masuk/keluar antar tab. Keluar yang gagal karena jaringan tidak dianggap berhasil.
- Menu dan penjaga rute menurut peran, serta penanda status shift di header (FR-AUTH-03).
- Halaman **Shift** (FR-SHF-01 s.d. 05): mulai dan akhiri shift dengan catatan serah terima, tandai catatan dibaca, riwayat, dan tutup paksa oleh OWNER. Waktu ditampilkan menurut `app.timezone`.
- Halaman **Akun** (FR-AUTH-05): cari, buat, ubah, nonaktifkan, reset password, dan izin dispatch manual.
- Pustaka dari stack PRD: react-hook-form, @hookform/resolvers, TanStack Table, Radix Dialog.

### Belum ada

- Peta di form order (ditunda), uji ujung-ke-ujung otomatis (Playwright), dan deploy ke server.
- Penanda terlambat (menunggu FR-SHF-06 di backend).

## [0.1.0] - 2026-12-07

Sprint S0 frontend: fondasi.

### Added

- Proyek Vite + React 19 + TypeScript strict, Tailwind CSS v4 dengan komponen shadcn (Button, Card, Skeleton), ESLint, Prettier, husky, lint-staged, commitlint, dan CI.
- Rute awal: beranda (placeholder Papan Order), `/login` (placeholder), dan halaman 404.
- Klien API: access token di memori, refresh otomatis satu kali untuk `401 UNAUTHORIZED` (satu permintaan bersama, antar tab diantrekan dengan Web Locks), header `X-Elevation-Token` hanya untuk permintaan bertanda `elevated`, dan galat seragam `ApiError`.
- `pnpm gen:api`: tipe dari Swagger backend (API 0.8.0) di `src/lib/api/schema.d.ts`.
- Kartu **Status API** di beranda (database, Redis, bot Telegram).
