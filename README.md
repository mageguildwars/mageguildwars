# MageGuildWars

Silnik forum do gry PBF (Play By Forum) osadzonej we własnej interpretacji uniwersum Fairy Tail.
Dokumentacja projektu: [docs/README.md](docs/README.md).

## Wymagania

- Node.js 24.7+
- pnpm 12 (`corepack enable`)
- Docker (lokalny PostgreSQL i Mailpit)

## Szybki start

```bash
pnpm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d
pnpm build
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:3001
- E-maile wysłane lokalnie (Mailpit): http://localhost:8025

Pierwszy Administrator: załóż konto w aplikacji, potwierdź adres i uruchom
`pnpm admin:create --email <adres konta> --name <nazwa profilu>`.

## Skrypty

| Polecenie                                       | Opis                                         |
| ----------------------------------------------- | -------------------------------------------- |
| `pnpm dev`                                      | Wszystkie aplikacje i pakiety w trybie watch |
| `pnpm build`                                    | Build całego monorepo                        |
| `pnpm lint` / `pnpm typecheck` / `pnpm test`    | ESLint, TypeScript, testy jednostkowe (Jest) |
| `pnpm format` / `pnpm format:check`             | Prettier                                     |
| `pnpm secrets:check`                            | Szukanie sekretów i adresów IP w repo        |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Migracje i podgląd bazy (drizzle-kit)        |
| `pnpm db:seed`                                  | Zapis ról i macierzy uprawnień do bazy       |
| `pnpm --filter @mageguildwars/api test:e2e`     | Testy integracyjne API (wymagają bazy)       |
