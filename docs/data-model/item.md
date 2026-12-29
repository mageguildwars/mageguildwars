# Item

Encja reprezentująca **przedmiot** posiadany przez postać. Tworzy go obsługa albo [zgłasza gracz](README.md#zgłaszanie-i-zatwierdzanie-treści). Nie ma rang ani poziomów. Postać może mieć kilka sztuk; za każdą płaci osobno.

| Pole              | Typ               | Opis                                                                                                                               |
| ----------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `uuid`            | Klucz główny                                                                                                                       |
| `name`            | `string`          | Nazwa przedmiotu                                                                                                                   |
| `description`     | `text`            | Opis przedmiotu                                                                                                                    |
| `images`          | `string[]`        | Tablica URL-i obrazków przedmiotu                                                                                                  |
| `pd_cost`         | `integer`         | Koszt zakupu w PD; dla zgłoszeń ustala go osoba zatwierdzająca                                                                     |
| `weapon_strength` | `integer \| null` | Siła/ostrość broni w skali 1–10. Null jeśli przedmiot nie jest bronią. Walidacja zakresu po stronie aplikacji (`@Min(1) @Max(10)`) |
| `additional_info` | `text \| null`    | Dodatkowe informacje i uwagi                                                                                                       |
| `created_at`      | `timestamp`       | Data utworzenia                                                                                                                    |
| `updated_at`      | `timestamp`       | Data ostatniej modyfikacji                                                                                                         |

Do tego [wspólne pola zgłoszeń](README.md#zgłaszanie-i-zatwierdzanie-treści).

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `conditions` → `Condition[]` (1:N, gdzie `owner_item_id` jest wypełnione) — wymagania do zakupu
- `effects` → `Effect[]` (1:N, gdzie `owner_item_id` jest wypełnione) — bonusy nadawane przez przedmiot
- `characters` → `Character[]` (M:M przez [CharacterItem](character-content.md))

**Powiązane:** [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md) · [Effect](effect.md)
