# Todo List (Vite + React + TypeScript)

## Tech Stack

- React 18 + TypeScript
- Vite
- Axios (HTTP client)
- TanStack Query v5 (data fetching & caching)
- Tailwind CSS + Radix UI
- Deploy: Vercel

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Buat file environment di root proyek:

```bash
# .env.development
VITE_API_URL=http://localhost:8080
VITE_API_KEY=

# .env.production
VITE_API_URL=https://............vercel.app
VITE_API_KEY=
```

- Sesuaikan `VITE_API_URL` dengan URL backend Anda.
- Jika backend mewajibkan header `api-key`, isi `VITE_API_KEY`.

3. Jalankan dev server:

```bash
npm run dev
```

4. Build untuk production:

```bash
npm run build
```

## Catatan Integrasi API

- Axios instance berada di `src/lib/api.ts` dan otomatis membaca `VITE_API_URL`.
- Hooks CRUD: `src/hooks/useTasks.ts` (`useTasks`, `useTask`, `useCreateTask`, `useUpdateTask`, `useDeleteTask`).

## Deploy ke Vercel (opsional)

- Pastikan project sudah ter-link: `npx vercel link`
- Set Environment Variables (Project → Settings → Environment Variables):
  - `VITE_API_URL`
  - `VITE_API_KEY` (opsional)
- Deploy:

```bash
npx vercel deploy --prod
```
