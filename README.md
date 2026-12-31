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
cp .env.example .env.development
cp apps/api/.env.example apps/api/.env.development
cp apps/web/.env.example apps/web/.env.development
pnpm services:up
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

### Pliki env

Wgrane obrazki trafiają do katalogu z `UPLOADS_DIR` (lokalnie `apps/api/uploads`, poza repozytorium).

Każde środowisko ma własny plik obok `.env.example`: `.env.development` i `.env.production`. Domyślnie działa development; `pnpm build` strony i `start:prod` w API używają produkcyjnego. Więcej: [docs/architecture.md](docs/architecture.md#pliki-env).

### Logowanie przez Google

Z wartościami zastępczymi z `.env.example` działa wszystko poza logowaniem przez Google. Żeby je włączyć:

1. W Google Cloud Console załóż klienta OAuth typu „Web application”.
2. Jako adres powrotu (redirect URI) podaj `http://localhost:3001/auth/google/callback`.
3. Wpisz identyfikator i sekret klienta do `apps/api/.env.development` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).

Każde środowisko ma osobnego klienta.

## Skrypty

| Polecenie                                       | Opis                                         |
| ----------------------------------------------- | -------------------------------------------- |
| `pnpm dev`                                      | Wszystkie aplikacje i pakiety w trybie watch |
| `pnpm build`                                    | Build całego monorepo                        |
| `pnpm lint` / `pnpm typecheck` / `pnpm test`    | ESLint, TypeScript, testy jednostkowe (Jest) |
| `pnpm format` / `pnpm format:check`             | Prettier                                     |
| `pnpm secrets:check`                            | Szukanie sekretów i adresów IP w repo        |
| `pnpm services:up` / `services:down`            | Lokalny PostgreSQL i Mailpit w Dockerze      |
| `pnpm db:generate` / `db:migrate` / `db:studio` | Migracje i podgląd bazy (drizzle-kit)        |
| `pnpm db:seed`                                  | Zapis ról i macierzy uprawnień do bazy       |
| `pnpm --filter @mageguildwars/api test:e2e`     | Testy integracyjne API (wymagają bazy)       |
