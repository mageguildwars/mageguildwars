# Architektura

> **Status:** kod jeszcze nie istnieje — poniżej opisany jest docelowy kształt projektu ustalony przy świeżym starcie (grudzień 2026). Zmiany decyzji dokumentujemy tutaj.

## Stos technologiczny

| Warstwa       | Technologia                     | Uwagi                                                         |
| ------------- | ------------------------------- | ------------------------------------------------------------- |
| Język         | **TypeScript**                  | Cały stack — jeden język do utrzymania i testowania           |
| Frontend      | **Next.js** (React)             | SSR/SSG (publiczne wątki forum indeksowane przez wyszukiwarki) |
| Stylowanie    | **Tailwind CSS**                | Utility-first                                                 |
| Komponenty UI | **shadcn/ui**                   | Komponenty kopiowane do repo — pełna kontrola nad wyglądem    |
| Backend       | **NestJS**                      | Osobna aplikacja REST API, modularny monolit                  |
| ORM           | **Drizzle**                     | Schemat i migracje w TypeScript (`drizzle-kit`)               |
| Baza danych   | **PostgreSQL**                  | Relacyjna baza danych                                         |
| Repozytorium  | **pnpm workspaces + Turborepo** | Monorepo w organizacji GitHub `mageguildwars`                 |
| Testy         | **Jest** + Testing Library       | Jedno narzędzie w całym monorepo (api, web, packages)         |
| Sekrety       | **Pliki `.env`** (poza repo)     | Lokalnie `.env` w `.gitignore`; na serwerze zmienne ustawiane w platformie deploymentu, tylko w runtime |
| Deploy        | **Docker** (Dockerfile per aplikacja) | Dev i prod twardo rozdzielone                            |

## Uzasadnienia decyzji

- **NestJS** — moduły i dependency injection dają czytelne granice domenowe wewnątrz jednej aplikacji (podobnie jak projekty w solucji .NET). Guardy i własne dekoratory pasują do [permission-based RBAC](permissions/model.md), np. `@RequirePermission('character.edit.basic.own')` + jeden resolver uprawnień (wyjątek użytkownika → rola).
- **Drizzle zamiast Prismy** — schemat to zwykły TypeScript (typy można współdzielić), zapytania blisko SQL, wsparcie `check()` w definicji tabeli. Potrzebne m.in. dla reguły „dokładnie jedno pole `owner_*` wypełnione" w [Condition](data-model/condition.md) i [Effect](data-model/effect.md): `CHECK (num_nonnulls(owner_spell_id, ...) = 1)`.
- **shadcn/ui zamiast Mantine** — lepszy wygląd kontrolek, kod komponentów w repo.
- **Monorepo zamiast wielu repozytoriów** — wspólne typy (DTO, schematy walidacji, klucze uprawnień) bez publikowania pakietów; zmiana przekrojowa (baza + API + UI) w jednym PR; jeden pipeline CI.
- **Dockerfile per aplikacja** — pełna kontrola nad obrazem w monorepo pnpm (kontekst budowania = root repo, lockfile w root); automatyczne buildery nie radzą sobie pewnie z tym układem.
- **Modularny monolit zamiast mikroserwisów** — jedna baza i proste transakcje (np. zakup zaklęcia: sprawdzenie warunków + odjęcie PD + przypisanie w jednej transakcji), brak narzutu sieciowego i infrastruktury rozproszonej. Granice modułów pilnowane tak, by dało się je w przyszłości wydzielić.

## Planowany układ monorepo

```
apps/
  web/          Next.js + Tailwind + shadcn/ui
  api/          NestJS (modularny monolit)
  notifier/     (później) worker powiadomień Discord — pierwszy kandydat na osobny serwis
packages/
  contracts/    schematy walidacji, typy DTO, klucze uprawnień (wspólne dla web i api)
  db/           schemat Drizzle + migracje
  config/       wspólne tsconfig, eslint, prettier
docs/           dokumentacja projektu
```

## Planowane moduły API

| Moduł          | Zakres                                                                              |
| -------------- | ----------------------------------------------------------------------------------- |
| `auth`         | Logowanie (login/email + hasło, Google OAuth), sesje                                |
| `permissions`  | Role, wyjątki indywidualne, rozstrzyganie uprawnień                                 |
| `characters`   | Karty postaci, cykl zatwierdzania, PD                                               |
| `game-content` | Magie, zaklęcia, umiejętności, przedmioty, profesje, warunki (Condition), efekty (Effect) |
| `forum`        | Wątki, posty, lokacje                                                               |
| `guilds`       | Gildie jako przynależność fabularna postaci, lokacje gildyjne (patrz [guild.md](data-model/guild.md)) |

Zasada granic: moduł nie sięga bezpośrednio do tabel innego modułu — korzysta z jego publicznego serwisu.

## Sekrety i środowiska

> Konkretne narzędzia infrastruktury (platforma deploymentu, hosting) celowo **nie są opisane w repozytorium** — repo jest publiczne. Tu są tylko zasady.

**Zasady sekretów:**

- **Lokalnie:** sekrety w plikach `.env` / `.env.local`, które są w `.gitignore` i nigdy nie trafiają do repo.
- W repo jest tylko `.env.example` — lista kluczy bez wartości (lub z bezpiecznymi wartościami lokalnymi, np. dla Postgresa w Dockerze).
- **Na serwerze:** zmienne ustawiane w platformie deploymentu, dostępne **tylko w runtime** — nigdy podczas budowania obrazu. Pliki `.env*` są wykluczone w `.dockerignore`, więc nie trafiają do obrazu.
- Osobne wartości dla dev i prod — żaden sekret nie jest współdzielony między środowiskami.
- Te same **nazwy kluczy** we wszystkich środowiskach, różnią się tylko wartości. Format POSIX: `DATABASE_URL`, bez myślników.
- Przy wycieku sekretu: natychmiastowa rotacja (nowa wartość + restart), nie tylko usunięcie z miejsca wycieku.
- **Sekrety tylko w `apps/api`.** Frontend nie potrzebuje sekretów; zmienne `NEXT_PUBLIC_*` trafiają do bundla przeglądarki i nigdy nie zawierają sekretów.
- **Konfiguracja API:** jeden moduł konfiguracji NestJS z walidacją schematu przy starcie — brak lub błędna wartość zatrzymuje start aplikacji.

**Obrazy Docker:**

| Aplikacja | Dockerfile | Kontekst budowania | Sekrety |
|-----------|------------|--------------------|---------|
| `apps/api` | `apps/api/Dockerfile` | root repo | Zmienne środowiskowe w runtime |
| `apps/web` | `apps/web/Dockerfile` | root repo | Brak — tylko publiczne zmienne budowania (np. `NEXT_PUBLIC_API_URL`) |

**Rozdział dev / prod:**

- osobne bazy danych i **osobni użytkownicy PostgreSQL** (aplikacja dev nie może połączyć się z bazą prod), z minimalnymi uprawnieniami,
- osobne sieci Dockera,
- osobne (sub)domeny,
- osobni klienci OAuth (Google) dla dev i prod,
- backupy bazy prod przechowywane **poza serwerem aplikacji**.
