# ojek-desa-web

Dashboard admin Ojek Desa: tempat admin membuat order, memantau driver, dan menjalankan dispatch.
Dibangun dengan Vite + React + TypeScript (strict), Tailwind CSS + shadcn/ui, dan TanStack Query.

- Kebutuhan produk: [`../ojek-desa-docs/PRD.md`](../ojek-desa-docs/PRD.md)
- Kontrak API: [`../ojek-desa-docs/api/CONTRACT.md`](../ojek-desa-docs/api/CONTRACT.md)
- Aturan kode: [`CLAUDE.md`](CLAUDE.md)
- Status: Sprint **S2** frontend (zona, patokan, jarak, tarif). Berikutnya S3: customer dan order.

## Halaman

| Rute                | Isi                                                                       | Peran        |
| ------------------- | ------------------------------------------------------------------------- | ------------ |
| `/login`            | Masuk                                                                     | Semua        |
| `/`                 | Papan Order (belum dibangun) dan kartu Status API                         | OWNER, ADMIN |
| `/shifts`           | Mulai/akhiri shift, catatan serah terima, riwayat, tutup paksa            | OWNER, ADMIN |
| `/master/zones`     | Zona dan zona tetangga                                                    | OWNER        |
| `/master/landmarks` | Patokan (klik peta atau tempel koordinat), hitung ulang dan koreksi jarak | OWNER        |
| `/settings`         | Tabel tarif per km, simulasi tarif, dispatch, jam layanan, zona waktu     | OWNER        |
| `/users`            | Akun: buat, ubah, nonaktifkan, reset password, izin dispatch manual       | OWNER        |

Koordinator sudah bisa masuk, tetapi belum punya halaman sampai panel driver dibangun (S4).

## Prasyarat

- Node **22.12.0** (`nvm use` membaca `.nvmrc`)
- pnpm **10** (`corepack enable`)
- Backend [`ojek-desa-api`](../ojek-desa-api) berjalan di `http://localhost:3000`, dengan `APP_URL=http://localhost:5000`

Beberapa pustaka sengaja ditahan di versi lama (React Router 7, jsdom 28, lint-staged 16, ESLint 9)
karena versi terbarunya menuntut Node di atas 22.12. Naikkan bersamaan dengan `.nvmrc`, termasuk di API.

## Setup lokal

```bash
pnpm install
cp .env.example .env    # opsional; bawaannya sudah http://localhost:3000
pnpm dev                # http://localhost:5000
```

Masuk pertama kali memakai akun OWNER dari seed backend (`SEED_OWNER_USERNAME` dan
`SEED_OWNER_PASSWORD`). Hanya ADMIN yang bisa memulai shift, jadi buat akunnya di halaman **Akun**.

Beranda menampilkan kartu **Status API** (database, Redis, bot Telegram). Bila muncul galat, pastikan
backend berjalan dan `APP_URL` backend sama persis dengan alamat dashboard (CORS). Port 5000 harus
kosong: `pnpm dev` berhenti bila port itu dipakai proyek lain.

## Perintah

```bash
pnpm dev            # server pengembangan
pnpm build          # typecheck lalu build ke dist/
pnpm preview        # menyajikan hasil build
pnpm lint           # ESLint (pnpm lint:fix untuk memperbaiki otomatis)
pnpm format:check   # cek Prettier (pnpm format untuk menulis ulang)
pnpm typecheck      # tsc -b
pnpm test           # Vitest + Testing Library + MSW
pnpm gen:api        # buat ulang tipe dari Swagger backend (backend harus berjalan)
```

Jalankan `pnpm gen:api` setiap kali kontrak backend berubah, lalu commit `src/lib/api/schema.d.ts`.
Berkas itu hasil generate dan tidak diedit manual.

## Konfigurasi

| Variabel       | Keterangan                                                      |
| -------------- | --------------------------------------------------------------- |
| `VITE_API_URL` | Alamat backend tanpa `/api/v1` (bawaan `http://localhost:3000`) |

Semua variabel `VITE_*` ikut tertanam di berkas yang dikirim ke browser: jangan pernah menaruh rahasia di sana.

## Struktur

```
src/
├─ app/          # rute, layout, provider
├─ components/   # ui/ (shadcn) dan shared/ (lintas fitur)
├─ features/     # <fitur>/{api.ts, hooks.ts, schemas.ts, components/, pages/}
├─ lib/api/      # client.ts, refresh.ts, errors.ts, schema.d.ts (generate)
├─ stores/       # sesi dan elevation token (Zustand, hanya di memori)
└─ test/         # setup Vitest dan server MSW
```

## Layanan luar

- Peta di halaman Patokan memuat ubin dari `tile.openstreetmap.org`, jadi butuh internet.
- **Hitung ulang jarak** dikerjakan backend, yang mengirim koordinat patokan ke server routing
  (`ROUTING_BASE_URL` di API; bawaannya server OSRM publik).

## Sesi dan akses API

- Access token **hanya di memori**. Refresh token adalah cookie `httpOnly` yang diurus backend, sehingga
  skrip halaman tidak bisa membacanya (ADR-0022).
- `apiClient` me-refresh sekali saat mendapat `401 UNAUTHORIZED`, lalu mengulang permintaan. Permintaan
  serentak (dan tab lain) berbagi atau mengantre satu refresh.
- Masuk atau keluar di satu tab diumumkan ke tab lain (`BroadcastChannel`), supaya komputer bersama
  tidak menampilkan nama admin lama sambil memakai sesi admin baru.
- Penjaga rute hanya mengatur tampilan; hak akses ditegakkan backend.
- Untuk endpoint bertanda _elevation_, panggil dengan `{ elevated: true }`; header `X-Elevation-Token`
  tidak dikirim ke endpoint lain.
- Setiap galat berbentuk `ApiError { code, message, status, details }`. Aksi yang gagal otomatis
  menampilkan `message` sebagai toast.
