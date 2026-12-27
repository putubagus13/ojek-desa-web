# ojek-desa-web

Dashboard admin Ojek Desa: tempat admin membuat order, memantau driver, dan menjalankan dispatch.
Dibangun dengan Vite + React + TypeScript (strict), Tailwind CSS + shadcn/ui, dan TanStack Query.

- Kebutuhan produk: [`../ojek-desa-docs/PRD.md`](../ojek-desa-docs/PRD.md)
- Kontrak API: [`../ojek-desa-docs/api/CONTRACT.md`](../ojek-desa-docs/api/CONTRACT.md)
- Aturan kode: [`CLAUDE.md`](CLAUDE.md)
- Status: Sprint **S7** frontend (rating, laporan, audit log, persiapan staging). Belum dipasang di server.

## Halaman

| Rute                | Isi                                                                       | Peran        |
| ------------------- | ------------------------------------------------------------------------- | ------------ |
| `/login`            | Masuk                                                                     | Semua        |
| `/`                 | Papan Order per status dan kartu Status API                               | OWNER, ADMIN |
| `/orders/new`       | Panel order cepat di atas papan                                           | OWNER, ADMIN |
| `/orders/:id`       | Panel detail: aksi, teks untuk disalin, riwayat, data customer            | OWNER, ADMIN |
| `/drivers`          | Panel driver realtime: ringkasan per status (sekaligus saringan) dan zona | Semua peran  |
| `/drivers/manage`   | Semua driver: cari, saring status akun, tambah (OWNER)                    | OWNER, ADMIN |
| `/drivers/:id`      | Profil: data, foto, link aktivasi dan QR, status akun, riwayat order      | OWNER, ADMIN |
| `/shifts`           | Mulai/akhiri shift, catatan serah terima, riwayat, tutup paksa            | OWNER, ADMIN |
| `/reports`          | Laporan harian, driver, dan shift admin                                   | OWNER, ADMIN |
| `/master/zones`     | Zona dan zona tetangga                                                    | OWNER        |
| `/master/landmarks` | Tab daftar dan peta patokan; tab hitung ulang dan koreksi jarak           | OWNER        |
| `/settings`         | Tab tarif (tabel per km, simulasi), dispatch & driver, layanan & aplikasi | OWNER        |
| `/users`            | Akun: buat, ubah, nonaktifkan, reset password, izin dispatch manual       | OWNER        |
| `/audit`            | Audit log semua aksi tulis, dengan saringan                               | OWNER        |

ADMIN hanya bisa membuat dan mengubah order saat shift-nya aktif; di luar itu papan dan detail tetap
bisa dibaca. Koordinator hanya punya panel driver (tanpa nomor telepon), dan langsung diantar ke sana.

## Papan order dan realtime

- Papan memuat semua order aktif, ditambah order selesai atau batal **yang dibuat hari ini** (menurut
  `app.timezone`).
- Perubahan datang lewat Socket.IO namespace `/realtime`; event hanya memicu pemuatan ulang data, dan
  event yang berdekatan digabung menjadi satu kali muat. Papan juga memuat ulang berkala sebagai cadangan.
- API membatasi permintaan per alamat IP (`RATE_LIMIT_PER_MINUTE`, bawaan 120 per endpoint). Beberapa
  dashboard di satu jaringan berbagi jatah itu; naikkan nilainya bila muncul `429 Too Many Requests`.
- Bila header menampilkan **Realtime terputus**, dashboard sedang mencoba menyambung lagi sendiri.
- Tanda "sudah disalin" pada teks untuk customer hanya ada di layar dan hilang saat panel ditutup.

## Mengirim order ke driver

1. Buka order yang sudah **dikonfirmasi** (dan tidak menunggu transfer), lalu klik **Kirim ke driver**.
2. Order diposting ke Grup Order. Kartu dan detail menampilkan sisa waktu dan jumlah peminat.
3. Saat bot memilih driver, muncul pemberitahuan dengan tombol **Buka**; salin info driver untuk customer.

Bila tidak ada yang mengambil setelah ronde ulang, muncul tanda bahaya dan tombol **Kirim ulang ke driver**.
Order terjadwal dikirim sendiri oleh backend (`dispatch.scheduledLeadMin` menit sebelum jemput), dan detail
menyebut kapan. Butuh bot Telegram dan Grup Order yang sudah diatur di backend.

## Dispatch manual dan Kunci Dispatch

Hanya OWNER dan ADMIN yang diberi izin di halaman **Akun** (ADMIN juga harus sedang bertugas).

1. Atur PIN 6 angka lewat tombol **Kunci Dispatch** di header (perlu password akun). Di HP tombolnya berupa ikon kunci.
2. Di detail order pilih aksinya. Setiap aksi meminta alasan, dan PIN bila kunci belum terbuka.

| Keadaan order                                 | Aksi                         |
| --------------------------------------------- | ---------------------------- |
| Dikonfirmasi, atau mencari driver tanpa ronde | **Pilih driver**             |
| Ronde otomatis sedang berjalan                | **Ambil alih**               |
| Dapat driver atau menuju jemput               | **Ganti driver**             |
| Sudah ada driver                              | **Ubah status** satu langkah |

Kunci tetap terbuka selama `auth.elevationMinutes` (bawaan 10 menit) dan tertutup bila halaman dimuat ulang.
Lima kali salah PIN memblokirnya 15 menit; OWNER mendapat pemberitahuan dan bisa mereset PIN di **Akun**.

**Mode dispatch** (OWNER, di **Pengaturan → Dispatch & driver**) hanya menentukan tombol utama di order.
Banner muncul saat mode Manual atau bot bermasalah; sistem tidak pernah berpindah mode sendiri.

## Rating, laporan, dan audit log

- **Rating** diisi di detail order yang sudah selesai (bintang 1–5, boleh dikoreksi).
- **Laporan** memakai tanggal menurut `app.timezone`. Laporan driver dan shift dibuka dengan tujuh hari
  terakhir, maksimal 93 hari. _Respons_ = lama dari order diposting sampai driver menekan AMBIL;
  _lambat_ = konfirmasi melewati batas di Pengaturan.
- **Audit log** menampilkan siapa, apa, kapan, dan alasannya; **Rincian** memuat data yang dikirim dan
  alamat IP. Aksi yang dibuka dengan Kunci Dispatch diberi tanda.

## Mengaktifkan driver

1. **Driver → Semua driver → Tambah driver** (OWNER).
2. Di profilnya, **Buat link aktivasi**. Driver memindai QR atau membuka link di HP-nya, lalu menekan **Start**.
3. Klik **Aktifkan**. Setelah itu driver bisa menekan ON di bot dan muncul di panel sebagai siap.

Link aktivasi rahasia, sekali pakai, dan tidak bisa ditampilkan lagi setelah dialog ditutup. Membuat link
baru langsung melepas tautan Telegram yang lama. Butuh bot Telegram yang aktif di backend.

## Komponen bersama

- Pilihan pendek memakai `Select`, daftar yang perlu dicari memakai `Combobox` (`src/components/ui`).
  Di test, pilih dengan `choose(tombol, teksPilihan)` dari `src/test/choose.ts`.
- Halaman memakai `Page`, kartu memakai `SectionCard`, tab memakai `Tabs`, status memakai `StatusBadge`.
- Di `DataTable`, fungsi sel tidak boleh memanggil hook. Kolom yang disembunyikan di HP memakai `WIDE_ONLY`.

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
`VITE_API_URL` yang dikosongkan berarti API berada di alamat yang sama dengan dashboard (dipakai image Docker).

## Deploy staging

Sudah dicoba di laptop; **belum pernah dipasang di server**.

Dashboard dan API harus berada di **satu alamat**, karena cookie sesi memakai `SameSite=Strict`. Image di
repo ini berisi hasil build dan nginx yang meneruskan `/api/`, `/socket.io/`, `/health`, dan
`/telegram/webhook/` ke API.

```
internet ──HTTPS──> proxy TLS ──> web (nginx, 127.0.0.1:8080) ──> api:3000
```

1. Jalankan API lebih dulu ([runbook](../ojek-desa-docs/runbook.md) → _Deploy staging_), dengan dua nilai
   berikut di `.env.staging` milik API:
   - `APP_URL` = alamat dashboard, mis. `https://admin.contoh.id`
   - `TRUST_PROXY=2` (proxy TLS dan nginx dashboard). Dengan nilai 1, audit log dan pembatas permintaan
     melihat IP proxy, bukan IP pengguna.
2. Di server, cukup berkas `docker-compose.staging.yml` (tanpa kode sumber). Isi `IMAGE_TAG` (mis.
   `IMAGE_TAG=0.1.0` di berkas `.env` di sampingnya), lalu
   `docker compose -f docker-compose.staging.yml pull && docker compose -f docker-compose.staging.yml up -d`.
   Image berasal dari Docker Hub (`putubagus13/ojek-desa-web`).
3. Arahkan proxy TLS ke `127.0.0.1:8080`, **bukan** ke port API. HTTPS wajib: cookie sesi bertanda
   `Secure` di produksi.
4. Daftarkan webhook Telegram memakai domain yang sama. Rahasia webhook ada di URL-nya; nginx dashboard
   tidak mencatatnya, pastikan proxy TLS juga tidak.

Pembaruan: kirim image baru dari laptop (lihat bawah), ganti `IMAGE_TAG`, lalu ulangi langkah 2. Nama jaringan Docker API bawaannya `ojek-desa-api_default`;
bila berbeda, isi `API_NETWORK`.

### Mengirim image ke Docker Hub

Dari laptop, setelah `docker login` (access token read & write) dan semua perubahan di-commit:

```bash
./scripts/docker-push.sh               # build linux/arm64 + push: tag <versi>, sha-<commit>, latest
PLATFORM=linux/amd64 ./scripts/docker-push.sh  # untuk server Intel/AMD
./scripts/docker-push.sh --build-only  # hanya build ke Docker lokal, tanpa push
```

Namespace bawaan `putubagus13` (ubah dengan `DOCKERHUB_NAMESPACE`). `VITE_API_URL` dikosongkan saat
build, jadi satu image berlaku untuk domain mana pun. Naikkan `version` di `package.json` bila ingin
tag versi baru; menjalankan ulang dengan versi sama menimpa tag itu.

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
  tidak dikirim ke endpoint lain. Aksinya dibuat dengan `ElevatedButton` dan `ElevationDialog`
  (`src/features/elevation`).
- Setiap galat berbentuk `ApiError { code, message, status, details }`. Aksi yang gagal otomatis
  menampilkan `message` sebagai toast.
