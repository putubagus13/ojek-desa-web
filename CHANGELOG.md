# Changelog

Semua perubahan penting pada dashboard dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti [SemVer](https://semver.org/lang/id/).

## [Unreleased]

Sprint S1 sampai S6 frontend: login, shift, akun, data master, tarif, customer, order, driver, serta dispatch otomatis dan manual.

### Changed

- **Menu di samping** yang bisa diciutkan; di HP dibuka lewat tombol menu. Jarak tepi diperlebar dan warna aksen menjadi hijau tua.
- **Dropdown kustom** menggantikan pilihan bawaan browser; patokan bisa diketik untuk dicari (ADR-0023). Pustaka baru: Radix Select, Radix Popover, `cmdk`.
- **Driver:** ringkasan jumlah per status yang sekaligus menjadi saringan, status berwarna, profil berbentuk kartu, dan tabel yang muat di HP.
- **Pengaturan:** dibagi tiga tab, tabel tarif per km lebih ringkas, dan penjelasan dalam bahasa sehari-hari.
- **Patokan:** daftar dan peta semua patokan berdampingan; jarak antar patokan pindah ke tab sendiri.

### Fixed

- Isi tabel tidak lagi dipasang ulang saat kolomnya berubah, sehingga fokus keyboard di tabel tidak hilang.

### Added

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

- Laporan, rating, dan halaman audit log (S7).
- Penanda terlambat (menunggu FR-SHF-06 di backend).

## [0.1.0] - 2026-12-07

Sprint S0 frontend: fondasi.

### Added

- Proyek Vite + React 19 + TypeScript strict, Tailwind CSS v4 dengan komponen shadcn (Button, Card, Skeleton), ESLint, Prettier, husky, lint-staged, commitlint, dan CI.
- Rute awal: beranda (placeholder Papan Order), `/login` (placeholder), dan halaman 404.
- Klien API: access token di memori, refresh otomatis satu kali untuk `401 UNAUTHORIZED` (satu permintaan bersama, antar tab diantrekan dengan Web Locks), header `X-Elevation-Token` hanya untuk permintaan bertanda `elevated`, dan galat seragam `ApiError`.
- `pnpm gen:api`: tipe dari Swagger backend (API 0.8.0) di `src/lib/api/schema.d.ts`.
- Kartu **Status API** di beranda (database, Redis, bot Telegram).
