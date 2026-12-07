# CLAUDE.md — ojek-desa-web (Frontend Dashboard Admin)

Aturan umum ada di `../CLAUDE.md`. PRD: `../ojek-desa-docs/PRD.md` (bagian 6, 7.3, 13, 14 paling relevan).

## Stack
Vite + React + TypeScript strict · React Router · TanStack Query & Table · react-hook-form + zod ·
Tailwind CSS + shadcn/ui + lucide-react · axios · socket.io-client · Zustand (sesi & elevation saja) ·
react-leaflet · sonner · date-fns · openapi-typescript · Vitest + Testing Library + MSW.

## Struktur
- Fitur: `src/features/<fitur>/{api.ts, hooks.ts, schemas.ts, components/, pages/}`.
- `src/components/ui` = shadcn (jangan diubah manual kecuali perlu). `src/components/shared` = komponen lintas fitur.
- `src/lib/api/client.ts` = axios (interceptor refresh token + header `X-Elevation-Token`).
- `src/lib/api/schema.d.ts` = **hasil generate, jangan diedit**. Jalankan `pnpm gen:api` setelah backend berubah.

## Aturan khusus frontend
- Tipe request/response API selalu dari `schema.d.ts`, tidak ditulis manual.
- Data server hanya lewat TanStack Query (`hooks.ts`). Komponen tidak memanggil axios langsung.
- Event Socket.IO memperbarui cache TanStack Query (`setQueryData` / `invalidateQueries`), bukan state terpisah.
- Zustand hanya untuk sesi login dan elevation token. Elevation token disimpan di memori saja (bukan localStorage), hilang saat refresh.
- Form: react-hook-form + skema zod di `schemas.ts`. Pesan validasi dalam Bahasa Indonesia.
- Satu komponen per file. Logika data di hooks, bukan di komponen.
- Aksi manual dispatch selalu lewat `ElevatedButton` → `ElevationDialog` (PIN + alasan).
- Tampilkan `message` error dari API lewat toast (sonner).
- Nyaman di laptop 1366×768 dan tetap bisa dipakai di HP.

## Perintah
```
pnpm install
pnpm gen:api            # butuh backend jalan di http://localhost:3000
pnpm dev                # http://localhost:5000
pnpm lint && pnpm typecheck && pnpm test
```
