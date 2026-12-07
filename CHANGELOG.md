# Changelog

Semua perubahan penting pada dashboard dicatat di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti [SemVer](https://semver.org/lang/id/).

## [Unreleased]

## [0.1.0] - 2026-12-07

Sprint S0 frontend: fondasi.

### Added

- Proyek Vite + React 19 + TypeScript strict, Tailwind CSS v4 dengan komponen shadcn (Button, Card, Skeleton), ESLint, Prettier, husky, lint-staged, commitlint, dan CI.
- Rute awal: beranda (placeholder Papan Order), `/login` (placeholder), dan halaman 404.
- Klien API: access token di memori, refresh otomatis satu kali untuk `401 UNAUTHORIZED` (satu permintaan bersama, antar tab diantrekan dengan Web Locks), header `X-Elevation-Token` hanya untuk permintaan bertanda `elevated`, dan galat seragam `ApiError`.
- `pnpm gen:api`: tipe dari Swagger backend (API 0.8.0) di `src/lib/api/schema.d.ts`.
- Kartu **Status API** di beranda (database, Redis, bot Telegram).
