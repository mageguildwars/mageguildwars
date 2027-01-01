# Architektura

> **Status:** fazy 1 i 2 oraz część fazy 3 z [planu prac](roadmap.md) — konta, logowanie przez Google, uprawnienia, pierwsza postać, ustawienia własnego konta, moderacja kont, BBCode, gildie oraz edycja i zatwierdzanie kart postaci. Zmiany decyzji dokumentujemy tutaj.

## Stos technologiczny

| Warstwa       | Technologia                           | Uwagi                                                                                                               |
| ------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Język         | **TypeScript**                        | Cały stack — jeden język do utrzymania i testowania                                                                 |
| Frontend      | **Next.js** (React)                   | SSR/SSG (publiczne wątki forum indeksowane przez wyszukiwarki)                                                      |
| Stylowanie    | **Tailwind CSS**                      | Utility-first                                                                                                       |
| Komponenty UI | **shadcn/ui** (Base UI)               | Komponenty kopiowane do repo — pełna kontrola nad wyglądem                                                          |
| Dane (front)  | **TanStack Query**                    | Cache i pobieranie danych po stronie klienta, wyłącznie przez własne hooki (patrz [frontend.md](frontend.md))       |
| Backend       | **NestJS**                            | Osobna aplikacja REST API, modularny monolit                                                                        |
| ORM           | **Drizzle**                           | Schemat i migracje w TypeScript (`drizzle-kit`)                                                                     |
| Baza danych   | **PostgreSQL**                        | Relacyjna baza danych                                                                                               |
| Repozytorium  | **pnpm workspaces + Turborepo**       | Monorepo w organizacji GitHub `mageguildwars`                                                                       |
| Testy         | **Jest** + Testing Library            | Jedno narzędzie w całym monorepo (api, web, packages)                                                               |
| Sekrety       | **Pliki env** (poza repo)             | Lokalnie `.env.development` w `.gitignore`; na serwerze zmienne ustawiane w platformie deploymentu, tylko w runtime |
| Deploy        | **Docker** (Dockerfile per aplikacja) | Dev i prod twardo rozdzielone                                                                                       |

## Uzasadnienia decyzji

- **NestJS** — moduły i dependency injection dają czytelne granice domenowe wewnątrz jednej aplikacji (podobnie jak projekty w solucji .NET). Guardy i własne dekoratory pasują do [permission-based RBAC](permissions/model.md), np. `@RequirePermission('character.edit.basic.own')` + jeden resolver uprawnień (ban i blokady konta → rola postaci).
- **Drizzle zamiast Prismy** — schemat to zwykły TypeScript (typy można współdzielić), zapytania blisko SQL, wsparcie `check()` w definicji tabeli. Potrzebne m.in. dla reguły „dokładnie jedno pole `owner_*` wypełnione" w [Condition](data-model/condition.md) i [Effect](data-model/effect.md): `CHECK (num_nonnulls(owner_spell_id, ...) = 1)`.
- **shadcn/ui zamiast Mantine** — lepszy wygląd kontrolek, kod komponentów w repo.
- **[BBCode](content-format.md) z jednym, własnym parserem we współdzielonym pakiecie** (`contracts/src/bbcode`) — API wycina nim [ukrytą treść](content-format.md#ukryta-treść), web renderuje. Dwa różne parsery mogłyby inaczej odczytać ten sam tekst i ujawnić ukryty fragment. Z tego samego powodu API wysyła gotowe drzewo (`redactBbCode`), a nie tekst do ponownego odczytania. Biblioteka odpadła, bo reguły ukrywania i walidacji i tak trzeba by dopisać.
- **Widoczność [ukrytej treści](content-format.md#ukryta-treść) w jednej funkcji** (`apps/api/src/common/hidden-content.ts`) — używa jej każdy moduł, który zwraca BBCode. Endpoint publiczny bierze czytelnika z dekoratora `@Reader()`, który dla gościa i konta zbanowanego daje `null`.
- **Edycja karty w osobnym module Nest** (`characters/cards.module.ts`) — karta potrzebuje gildii, a gildie postaci (`[dla=…]` w opisie), więc jeden moduł dałby cykl. Zależności idą w jedną stronę: `characters` ← `guilds` ← karty. Kto widzi kartę, co może w niej zmienić i czy może o niej zdecydować, rozstrzyga `characters/card-access.ts`, a web dostaje gotowy wynik. Składaniem i decyzjami w [obu etapach](data-model/character.md#cykl-życia-karty-postaci) zajmuje się `card-reviews.service.ts`, a PD i ich historią `pd.service.ts`; każda zmiana stanu sprawdza kartę w transakcji, na zablokowanym wierszu.
- **Zmiany postaci jednego konta czekają na siebie** — zakładanie, przełączanie i usuwanie postaci najpierw blokuje wiersz konta (`lockActiveCharacterId` w `users.service.ts`). Bez tego konto mogłoby zostać z usuniętą postacią jako aktywną. Kolejność blokad: konto, potem postać.
- **Adresaci `[dla]` i `[gildia]` sprawdzani w jednym miejscu** (`guilds/mentions.service.ts`) — używa go każdy moduł, który zapisuje BBCode.
- **Monorepo zamiast wielu repozytoriów** — wspólne typy (DTO, schematy walidacji, klucze uprawnień) bez publikowania pakietów; zmiana przekrojowa (baza + API + UI) w jednym PR; jeden pipeline CI.
- **Dockerfile per aplikacja** — pełna kontrola nad obrazem w monorepo pnpm (kontekst budowania = root repo, lockfile w root); automatyczne buildery nie radzą sobie pewnie z tym układem.
- **Modularny monolit zamiast mikroserwisów** — jedna baza i proste transakcje (np. zakup zaklęcia: sprawdzenie warunków + odjęcie PD + przypisanie w jednej transakcji), brak narzutu sieciowego i infrastruktury rozproszonej. Granice modułów pilnowane tak, by dało się je w przyszłości wydzielić.

## Układ monorepo

```
apps/
  web/          @mageguildwars/web — Next.js + Tailwind + shadcn/ui (Base UI)
  api/          @mageguildwars/api — NestJS (modularny monolit)
  notifier/     (później) worker powiadomień Discord — pierwszy kandydat na osobny serwis
packages/
  contracts/    @mageguildwars/contracts — schematy walidacji, typy DTO, klucze uprawnień (wspólne dla web i api)
  db/           @mageguildwars/db — schemat Drizzle, klient (createDb), migracje (drizzle/)
  config/       @mageguildwars/config — wspólne tsconfig, konfiguracje ESLint, lint-staged
docs/           dokumentacja projektu
```

## Narzędzia i konwencje kodu

**Wersje — świadome wyjątki od „najnowszej”:**

- **TypeScript 6.0** (nie 7.x) — `typescript-eslint` i `eslint-config-next` wspierają TS `<6.1`. Podbijamy, gdy oba dodadzą wsparcie.
- **ESLint 10** — ESLint 9 nie jest już wspierany. `eslint-plugin-react`, `jsx-a11y` i `import` deklarują peer `eslint ≤9`, ale `eslint-config-next` opakowuje je własną warstwą zgodności; wyjątek peer jest jawnie wpisany w `pnpm-workspace.yaml` (`peerDependencyRules`).
- Wersje zależności przypinamy dokładnie (bez `^`); pnpm wymusza minimalny wiek wydania pakietu — nie omijamy tego wyjątkami, tylko bierzemy poprzednią wersję.

**Format modułów:**

- `packages/*` i `apps/web` — **ESM**. Pakiety są kompilowane `tsc` do `dist/` (turbo `build` z `dependsOn: ["^build"]`), aplikacje importują zbudowany kod.
- `apps/api` — **CommonJS**: Nest 12 łączy Jest wyłącznie z trybem CJS, a projekt używa Jesta w całym monorepo. Pakiety ESM API ładuje przez `require(esm)` (Node 24). Same pakiety `@nestjs/*` są ESM-only, dlatego Jest w API działa z `node --experimental-vm-modules`.

**ESLint** — flat config w `packages/config/eslint/` (`base`, `nest`, `next`), każda aplikacja/pakiet ma `eslint.config.mjs` wołający fabrykę z `import.meta.dirname` (type-aware lint przez `projectService`). Reguły wymuszają zasady z `CLAUDE.md`: brak `var`, `function` (`func-style: expression`; w `apps/web` poza komponentami — patrz niżej), `any`, `console.log`, inline `style` w JSX. Wyjątki:

- `apps/api` i `packages/db` — wyłączone `consistent-type-imports` (Nest DI czyta typy parametrów konstruktora w runtime); włączony `eslint-plugin-drizzle` (`delete`/`update` tylko z `.where()` na obiektach `db`/`tx`).
- `apps/web` — zamiast `func-style`: komponenty React muszą być deklaracjami `function` (`react/function-component-definition`), a każda inna funkcja strzałkowa (`no-restricted-syntax`: `FunctionDeclaration` o nazwie z małej litery i `function` expression). Zgodne z kodem generowanym przez CLI shadcn, więc bez wyjątków dla `ui/`.
- `apps/web` — reguły konwencji frontendu ([frontend.md](frontend.md)) generowane w `eslint/next.mjs` z listy katalogów `src/modules/`: granice modułów (`no-restricted-imports`), hooki TanStack Query tylko w `<moduł>/api/`, `fetch` tylko w `common/api` (`no-restricted-globals`), zakaz importu aliasu `common/components/ui` (istnieje tylko dla CLI shadcn). Do tego `@tanstack/eslint-plugin-query` (`flat/recommended`).
- `apps/web` — inline `style` wolno użyć tylko w `common/components/HexColor`: przekazuje do CSS kolor wybrany przez użytkownika, dla którego nie da się przygotować klasy. Czytelny odcień liczy klasa `hex-color` z `globals.css`.
- `eslint-plugin-drizzle` nie deklaruje zależności od `@typescript-eslint/utils` — uzupełnione przez `packageExtensions`.

**Sortowanie importów i eksportów** — `eslint-plugin-perfectionist` (auto-fix przy zapisie w VSCode przez `source.fixAll.eslint`). Grupy: side-effect → builtin → external → internal (`@mageguildwars/*`, w `apps/web` także aliasy modułów, np. `common/components`) → parent/sibling/index → style. Typy sortowane razem z wartościami.

**Prettier** — jedna konfiguracja w roocie (`prettier.config.mjs`), z `prettier-plugin-tailwindcss` (sortuje klasy, także w `cn()` i `cva()`). Nie jest w `packages/config`, bo pnpm izoluje `node_modules` i pluginy rozwiązywane z innego pakietu są zawodne.

**Pre-commit** — husky + lint-staged. Każdy pakiet ma `lint-staged.config.mjs` re-eksportujący wspólną konfigurację (ESLint `--fix` + Prettier); polecenia działają w katalogu pakietu, więc ESLint znajduje właściwy config.

**Frontend: zmienne i klient API** — `apps/web/.env.example` (`NEXT_PUBLIC_API_URL`, bez sekretów). Adres czyta wyłącznie `common/api/config.ts`, przy pierwszym zapytaniu (brak wartości nie psuje `next build` stron, które nie wołają API).

## Lokalna baza danych

- `docker-compose.yml` w roocie: PostgreSQL 18 i Mailpit (porty tylko na `127.0.0.1`), dane z root `.env.development`. Uruchamia je `pnpm services:up`, bo samo `docker compose` szuka tylko pliku `.env`. Mailpit przechwytuje wszystkie wysłane lokalnie e-maile: http://localhost:8025.
- API: `ConfigModule` z walidacją `zod` (`apps/api/src/config/env.schema.ts`) — błędny lub brakujący env zatrzymuje start. Połączenie z bazą udostępnia globalny `DatabaseModule` pod tokenem `DRIZZLE`; pula `pg` jest zamykana przy `onApplicationShutdown`.
- Operatory zapytań (`eq`, `and`, `sql`…) API importuje z `@mageguildwars/db`, nie z `drizzle-orm` — jedna instancja biblioteki dla schematu i zapytań.
- Testy integracyjne używają osobnej bazy `mageguildwars_test` i same ją zakładają. Inny adres: `TEST_DATABASE_URL`; nazwa bazy musi kończyć się na `_test`, bo testy czyszczą tabele.

## Pliki env

Każde środowisko ma własny plik: `.env.development` i `.env.production`. Pliku `.env` nie używamy, bo z nazwy nie wynika, czego dotyczy.

| Katalog    | Kto czyta                                      | Wzór                    |
| ---------- | ---------------------------------------------- | ----------------------- |
| root       | docker-compose i `drizzle-kit` (`packages/db`) | `.env.example`          |
| `apps/api` | API i jego [komendy](#komendy-api)             | `apps/api/.env.example` |
| `apps/web` | Next.js                                        | `apps/web/.env.example` |

- Plik wybiera `NODE_ENV` procesu, domyślnie `development`. Dlatego nie wpisujemy `NODE_ENV` do pliku.
- `next build` zawsze działa jako produkcja, więc `pnpm build` bierze adres API z `apps/web/.env.production`.
- `db:migrate`, `db:seed` i `admin:create` działają na bazie deweloperskiej. Na innej tylko z jawnym `NODE_ENV=production`.
- Zmienne ustawione w systemie mają pierwszeństwo przed plikiem. Na serwerze plik jest zbędny.
- Testy integracyjne działają z `NODE_ENV=test` i nie czytają żadnego z tych plików.
- `.env.local` nie używamy: Next.js czyta go w obu środowiskach i przesłania nim pozostałe.

## Komendy API

Wymagają zbudowanego API (`pnpm build`) i wykonanych migracji:

- `pnpm db:seed` — zapisuje role i [macierz uprawnień](permissions/matrix.md) z `@mageguildwars/contracts`. Można uruchamiać wielokrotnie; **trzeba po każdej zmianie macierzy**. Bez niej nie da się założyć postaci.
- `pnpm admin:create --email <adres konta> --name <nazwa profilu>` — [pierwszy Administrator](permissions/roles.md#uwagi-do-ról). Odmawia, gdy jakiś już istnieje.

## Uwierzytelnianie

- **Sesje w PostgreSQL**, identyfikator w ciasteczku `httpOnly` ([Session](data-model/auth.md#session)). Ban i wylogowanie działają od razu — dlatego sesje zamiast JWT.
- Sesja wygasa po 30 dniach bez aktywności; użycie przedłuża ją o kolejne 30 dni (zapis najwyżej raz na godzinę).
- Ciasteczko jest `httpOnly`, `SameSite=Lax` i należy tylko do hosta API. W produkcji ma `Secure` i prefiks `__Host-`, więc subdomeny dev i prod go nie współdzielą.
- **Hasła:** argon2id wbudowany w Node (od 24.7), parametry OWASP zapisane w skrócie, więc można je później podnieść.
- **Google:** `GET /auth/google` przekierowuje do Google, a `GET /auth/google/callback` odbiera odpowiedź, zakłada zwykłą sesję i wraca na `/login`. Sprawdzeniem odpowiedzi zajmuje się `openid-client`; NextAuth odpadł, bo działa wewnątrz Next.js, a konta i sesje ma API.
  - `state`, `nonce` i klucz PKCE czekają 10 minut w ciasteczku `httpOnly`, więc odpowiedź przyjmujemy tylko w przeglądarce, która zaczęła logowanie.
  - Błąd wraca jako kod w `/login?error=…`; treść komunikatów jest w `contracts`, strona nie pokazuje tekstu z adresu.
  - Konfigurację Google API pobiera przy pierwszym logowaniu, więc awaria Google nie blokuje startu.
  - Wymagane zmienne: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` i `GOOGLE_REDIRECT_URI` (taki sam jak w ustawieniach klienta w Google).
- **Endpointy są domyślnie zamknięte:** bez `@Public()` wymagają sesji, a `@RequirePermission('klucz')` dodatkowo uprawnienia. Dane konta z wynikiem [rozstrzygania](permissions/model.md#rozstrzyganie) zwraca `GET /auth/me` (dla gościa `user: null`).
- **CSRF i CORS:** zapytania inne niż odczyt muszą mieć nagłówek `Origin` równy `WEB_URL`; ten sam adres jest jedynym dozwolonym w CORS (z `credentials`).
- **Limity zapytań:** ogólny na IP, ostrzejsze dla logowania (IP oraz IP + login), wysyłki linków i zmian wymagających obecnego hasła. Liczniki są w pamięci procesu, co wystarcza dla jednej instancji API. Za reverse proxy trzeba ustawić `TRUST_PROXY_HOPS`, inaczej wszyscy klienci mają wspólny limit.
- **Błędy API** mają wspólny format `{ code, message, fields? }` (`ApiErrorBody` w `contracts`); `message` jest po polsku i nadaje się do pokazania.
- API wysyła e-maile: potwierdzenie adresu, reset hasła, potwierdzenie nowego adresu, informacja o zmianie na stary i nowy login ustawiony przez moderację ([User](data-model/user.md#potwierdzenie-adresu-i-hasło)).
- E-maile idą przez **SMTP**; serwer i dane logowania pochodzą z konfiguracji. Lokalnie przechwytuje je Mailpit, żeby nic nie wychodziło na zewnątrz. Wysyłka nie wstrzymuje odpowiedzi, bo jej czas zdradzałby, czy konto istnieje.
- Niepotwierdzone konta usuwa zadanie cykliczne w API ([User](data-model/user.md#potwierdzenie-adresu-i-hasło)).
- Pierwszego Administratora zakłada [skrypt seed](permissions/roles.md#uwagi-do-ról).

## Pliki wgrywane przez użytkowników

- Wgrane [obrazki](data-model/README.md#obrazki) leżą w katalogu na serwerze aplikacji i są obsługiwane przez API.
- Katalog znajduje się na trwałym dysku poza obrazem aplikacji (inaczej pliki znikną przy wdrożeniu), a jego ścieżkę podaje zmienna `UPLOADS_DIR`. Jest wymagana: domyślny katalog mógłby po cichu trafić do obrazu aplikacji.
- Katalog nie trafia do repozytorium ani do obrazu.
- Pliki wydaje `useStaticAssets` pod `/files/`, przed guardami: obrazek nie potrzebuje sesji, nie zużywa limitu zapytań i nie odsyła ciasteczka, więc można go trzymać w cache. Nazwa pliku nigdy nie wskazuje na inną treść.
- Formularz z plikiem to `multipart/form-data`; endpoint oznacza się dekoratorem `@ImageUpload('pole')`. Zapis pliku i bazy: najpierw plik, potem transakcja, na końcu usunięcie poprzedniego pliku. Przerwanie w trakcie może zostawić nieużywany plik, ale nigdy adres bez pliku.

## Planowane moduły API

| Moduł           | Zakres                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `auth`          | Rejestracja, logowanie (login/email + hasło, Google OAuth), sesje, linki z e-maili                                        |
| `users`         | Dane kont, ban, anonimizacja                                                                                              |
| `moderation`    | Zarządzanie cudzymi kontami i hierarchia kont; bez własnych tabel, korzysta z serwisów innych modułów                     |
| `permissions`   | Role postaci, blokady kont, rozstrzyganie uprawnień                                                                       |
| `characters`    | Karty postaci, cykl zatwierdzania, statystyki, posiadane rzeczy, tytuły, PD i ich historia                                |
| `game-content`  | Magie, zaklęcia, umiejętności, przedmioty, profesje, style walki, zgłoszenia graczy, warunki (Condition), bonusy (Effect) |
| `forum`         | Kategorie, działy i dostęp do nich, wątki (lokacje), posty, nieprzeczytane, wyszukiwarka                                  |
| `notifications` | Obserwowanie wątków, powiadomienia                                                                                        |
| `world`         | Misje i eventy z zapisami, bestiariusz, data świata                                                                       |
| `guilds`        | Gildie jako przynależność fabularna postaci, lokacje gildyjne (patrz [guild.md](data-model/guild.md))                     |
| `files`         | Wgrywanie, serwowanie i usuwanie obrazków                                                                                 |
| `mail`          | Wysyłka e-maili przez SMTP                                                                                                |

Zasada granic: moduł nie sięga bezpośrednio do tabel innego modułu — korzysta z jego publicznego serwisu.

## Sekrety i środowiska

> Konkretne narzędzia infrastruktury (platforma deploymentu, hosting) celowo **nie są opisane w repozytorium** — repo jest publiczne. Tu są tylko zasady.

**Zasady sekretów:**

- **Lokalnie:** sekrety w [plikach env](#pliki-env), które są w `.gitignore` i nigdy nie trafiają do repo.
- W repo jest tylko `.env.example` — lista kluczy bez wartości (lub z bezpiecznymi wartościami lokalnymi, np. dla Postgresa w Dockerze).
- **Na serwerze:** zmienne ustawiane w platformie deploymentu, dostępne **tylko w runtime** — nigdy podczas budowania obrazu. Pliki `.env*` muszą być wykluczone w `.dockerignore`, żeby nie trafiły do obrazu — plik powstaje razem z pierwszym Dockerfile.
- Osobne wartości dla dev i prod — żaden sekret nie jest współdzielony między środowiskami.
- Te same **nazwy kluczy** we wszystkich środowiskach, różnią się tylko wartości. Format POSIX: `DATABASE_URL`, bez myślników.
- **Kontrola przed commitem:** `pnpm secrets:check` (secretlint, reguły w `.secretlintrc.json`) szuka w repo kluczy, tokenów i adresów IP. Skill `secrets-check` dodaje do tego przegląd zmian i jest uruchamiany po części lub całej fazie, zależnie od wyboru w planie.
- Przy wycieku sekretu: natychmiastowa rotacja (nowa wartość + restart), nie tylko usunięcie z miejsca wycieku.
- **Sekrety tylko w `apps/api`.** Frontend nie potrzebuje sekretów; zmienne `NEXT_PUBLIC_*` trafiają do bundla przeglądarki i nigdy nie zawierają sekretów.
- **Konfiguracja API:** jeden moduł konfiguracji NestJS z walidacją schematu przy starcie — brak lub błędna wartość zatrzymuje start aplikacji.

**Obrazy Docker:**

| Aplikacja  | Dockerfile            | Kontekst budowania | Sekrety                                                              |
| ---------- | --------------------- | ------------------ | -------------------------------------------------------------------- |
| `apps/api` | `apps/api/Dockerfile` | root repo          | Zmienne środowiskowe w runtime                                       |
| `apps/web` | `apps/web/Dockerfile` | root repo          | Brak — tylko publiczne zmienne budowania (np. `NEXT_PUBLIC_API_URL`) |

**Rozdział dev / prod:**

- osobne bazy danych i **osobni użytkownicy PostgreSQL** (aplikacja dev nie może połączyć się z bazą prod), z minimalnymi uprawnieniami,
- osobne sieci Dockera,
- osobne (sub)domeny,
- osobni klienci OAuth (Google) dla dev i prod,
- backupy bazy prod przechowywane **poza serwerem aplikacji**.

**Powiązane:** [Frontend](frontend.md) · [Model danych](data-model/README.md) · [Model uprawnień](permissions/model.md) · [Otwarte kwestie](open-questions.md)
