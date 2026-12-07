# Changelog

Semua perubahan penting pada dashboard dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti [SemVer](https://semver.org/lang/id/).

## [Unreleased]

Sprint S1 dan S2 frontend: login, shift, akun, data master, dan tarif.

### Added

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

- Halaman audit log, pengaturan Kunci Dispatch (S6), dan penanda terlambat (menunggu FR-SHF-06 di backend).

## [0.1.0] - 2026-12-07

Sprint S0 frontend: fondasi.

### Added

- Proyek Vite + React 19 + TypeScript strict, Tailwind CSS v4 dengan komponen shadcn (Button, Card, Skeleton), ESLint, Prettier, husky, lint-staged, commitlint, dan CI.
- Rute awal: beranda (placeholder Papan Order), `/login` (placeholder), dan halaman 404.
- Klien API: access token di memori, refresh otomatis satu kali untuk `401 UNAUTHORIZED` (satu permintaan bersama, antar tab diantrekan dengan Web Locks), header `X-Elevation-Token` hanya untuk permintaan bertanda `elevated`, dan galat seragam `ApiError`.
- `pnpm gen:api`: tipe dari Swagger backend (API 0.8.0) di `src/lib/api/schema.d.ts`.
- Kartu **Status API** di beranda (database, Redis, bot Telegram).
