# User

Encja reprezentująca **konto systemowe** — służy wyłącznie do uwierzytelnienia i zarządzania dostępem. Nie zawiera danych fabularnych (avatar, podpis, tytuł — te należą do Postaci).

| Pole                    | Typ                      | Opis                                                         |
| ----------------------- | ------------------------ | ------------------------------------------------------------ |
| `id`                    | `uuid`                   | Klucz główny                                                 |
| `login`                 | `string \| null` (unik.) | Nazwa użytkownika do logowania; `null` po usunięciu konta    |
| `email`                 | `string \| null` (unik.) | Adres email do logowania; `null` po usunięciu konta          |
| `email_verified_at`     | `timestamp \| null`      | Data potwierdzenia adresu; `null` = niepotwierdzony          |
| `pending_email`         | `string \| null`         | Nowy adres czekający na potwierdzenie                        |
| `password`              | `string \| null`         | Hash hasła. Nullable dla kont Google                         |
| `google_id`             | `string \| null`         | Identyfikator konta Google OAuth                             |
| `auth_provider`         | `enum: local \| google`  | Metoda uwierzytelnienia                                      |
| `active_character_id`   | `FK → Character \| null` | Aktywna postać — dowolna z tego konta, także niezatwierdzona |
| `banned_at`             | `timestamp \| null`      | Data zbanowania konta; `null` = konto niezbanowane           |
| `app_notifications`     | `boolean`                | Powiadomienia w aplikacji                                    |
| `discord_notifications` | `boolean`                | Powiadomienia przez Discord                                  |
| `deleted_at`            | `timestamp \| null`      | Data usunięcia (anonimizacji) konta                          |
| `created_at`            | `timestamp`              | Data założenia konta                                         |
| `updated_at`            | `timestamp`              | Data ostatniej modyfikacji konta                             |

**Relacje:**

- `characters` → `Character[]` (1:N) — jeden user może mieć wiele postaci
- `restrictions` → `UserRestriction[]` (1:N) — blokady konta

**Uwagi:**

- Konto nie ma roli — [role](../permissions/roles.md) należą do postaci
- Przy rejestracji (także przez Google) powstaje [pierwsza postać](character.md#pierwsza-postać)
- Użytkownik może logować się przez `login` lub `email`
- Konta Google mają `password = null` i wypełniony `google_id`
- Konta lokalne mają `google_id = null`
- Konto ma zawsze **jedną** metodę logowania. Logowanie przez Google na adres zajęty przez konto lokalne jest odrzucane z informacją, żeby zalogować się hasłem

## Potwierdzenie adresu i hasło

- Konto lokalne może się zalogować dopiero po kliknięciu linku z e-maila; wysłanie linku można ponowić.
- Konta Google mają adres potwierdzony od razu.
- „Zapomniałem hasła” — samodzielny reset przez link z e-maila.
- Linki z e-maili są jednorazowe. Potwierdzenie adresu jest ważne 24 godziny, reset hasła — 1 godzinę.
- Konto lokalne, które nie potwierdzi adresu w ciągu 7 dni od rejestracji, jest usuwane trwale razem ze swoją postacią. Login, e-mail i imię postaci się zwalniają. Postać nie ma postów, bo bez potwierdzenia nie da się zalogować.

## Zmiana adresu e-mail

Nowy adres trafia do `pending_email`, a na niego idzie link potwierdzający. Do kliknięcia linku konto działa na starym adresie. Po potwierdzeniu nowy adres zastępuje stary, a na stary idzie informacja o zmianie.

Nowy adres musi być wolny — nie może go mieć żadne konto w `email`.

## Usuwanie konta

Użytkownik nie usuwa konta sam — robi to na jego prośbę Administrator (`user.delete`). Usunięcie to **anonimizacja**: `login`, `email`, `password` i `google_id` są czyszczone, sesje kończone, a postacie i posty zostają.

**Powiązane:** [Character](character.md) · [Role / Permission / UserRestriction](permission.md) · [Role](../permissions/roles.md) · [Model uprawnień](../permissions/model.md)
