# User

Encja reprezentująca **konto systemowe** — służy wyłącznie do uwierzytelnienia i zarządzania dostępem. Nie zawiera danych fabularnych (avatar, podpis, tytuł — te należą do Postaci).

| Pole                    | Typ                      | Opis                                                         |
| ----------------------- | ------------------------ | ------------------------------------------------------------ |
| `id`                    | `uuid`                   | Klucz główny                                                 |
| `login`                 | `string` (unikalny)      | Nazwa użytkownika — używana do logowania                     |
| `email`                 | `string` (unikalny)      | Adres email — używany do logowania                           |
| `password`              | `string \| null`         | Hash hasła. Nullable dla kont Google                         |
| `google_id`             | `string \| null`         | Identyfikator konta Google OAuth                             |
| `auth_provider`         | `enum: local \| google`  | Metoda uwierzytelnienia                                      |
| `active_character_id`   | `FK → Character \| null` | Aktywna postać — dowolna z tego konta, także niezatwierdzona |
| `banned_at`             | `timestamp \| null`      | Data zbanowania konta; `null` = konto niezbanowane           |
| `app_notifications`     | `boolean`                | Powiadomienia w aplikacji                                    |
| `discord_notifications` | `boolean`                | Powiadomienia przez Discord                                  |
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

**Powiązane:** [Character](character.md) · [Role / Permission / UserRestriction](permission.md) · [Role](../permissions/roles.md) · [Model uprawnień](../permissions/model.md)
