# AGENTS.md — seyvenkost_frontend

Repo web admin SiKost (React 19 + Vite + TS + Tailwind v4). **Baca dulu `docs/AGENTS.md` (aturan bersama)**, lalu `docs/07-WEB-REACT.md`, `docs/09-DESIGN-SYSTEM.md`, `docs/10-SCREENS.md` bagian A, dan `docs/design/web-*.png`. `docs/` adalah submodule `seyvenkost_docs`: jangan diubah dari repo ini.

## Kontrak API
- `openapi/openapi.yaml` adalah **salinan** dari repo backend (`openapi/SOURCE` mencatat commit asalnya). Jangan diedit di sini.
- Perbarui: `scripts/sync-openapi.sh <ref>` lalu `pnpm gen:api` → `src/api/schema.d.ts` (hasil generate, jangan diedit).
- Endpoint yang belum ada di openapi: minta/tambahkan di repo backend, jangan membuat tipe manual.

## Titik sambung
- `src/app/router.tsx` me-lazy-load `src/features/<fitur>/routes.tsx`; agen fitur hanya mengisi folder fiturnya.
- `src/components/ui` dan `src/features/board/components` milik shell; fitur memakai, tidak mengubah (kecuali bug).
- Mock MSW per fitur di `src/mocks/handlers/<fitur>.ts`.

## Perintah
```bash
pnpm dev          # vite :5173, proxy /v1 → :8080; VITE_MOCK=1 untuk tanpa backend
pnpm gen:api      # openapi-typescript
pnpm lint
pnpm test
pnpm e2e          # Playwright, butuh backend e2e (lihat e2e/README)
pnpm build
```

## Git
- Jangan menambahkan `Co-Authored-By: Claude`, "Generated with Claude Code", atau atribusi AI apa pun di commit maupun PR.
- Jangan `git push`; pemilik repo yang push dan merge.
