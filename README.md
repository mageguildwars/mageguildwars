# MageGuildWars

Silnik forum do gry PBF (Play By Forum) osadzonej we własnej interpretacji uniwersum Fairy Tail.
Dokumentacja projektu: [docs/README.md](docs/README.md).

## Wymagania

- Node.js 24+
- pnpm 12 (`corepack enable`)
- Docker (lokalny PostgreSQL)

## Szybki start

```bash
pnpm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:3001

## Skrypty

| Polecenie                                       | Opis                                         |
| ----------------------------------------------- | -------------------------------------------- |
| `pnpm dev`                                      | Wszystkie aplikacje i pakiety w trybie watch |
| `pnpm build`                                    | Build całego monorepo                        |
| `pnpm lint` / `pnpm typecheck` / `pnpm test`    | ESLint, TypeScript, testy jednostkowe (Jest) |
| `pnpm format` / `pnpm format:check`             | Prettier                                     |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Migracje i podgląd bazy (drizzle-kit)        |
| `pnpm --filter @mageguildwars/api test:e2e`     | Testy integracyjne API (wymagają bazy)       |
