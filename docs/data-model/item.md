# Item

Encja reprezentująca **przedmiot** posiadany przez postać. Może być tworzony przez Admina/GM w panelu zarządzania lub przez gracza. Nie posiada poziomów (w przeciwieństwie do `Spell` i `Skill`).

| Pole              | Typ                      | Opis                                                                                                                               |
| ----------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `uuid`                   | Klucz główny                                                                                                                       |
| `created_by`      | `FK → Character \| null` | Twórca przedmiotu. Null dla przedmiotów systemowych                                                                                |
| `is_public`       | `boolean`                | Czy przedmiot jest dostępny dla wszystkich (true) czy tylko dla twórcy (false)                                                     |
| `name`            | `string`                 | Nazwa przedmiotu                                                                                                                   |
| `description`     | `text`                   | Opis przedmiotu                                                                                                                    |
| `images`          | `string[]`               | Tablica URL-i obrazków przedmiotu                                                                                                  |
| `pd_cost`         | `integer`                | Koszt w PD zakupu przedmiotu                                                                                                       |
| `weapon_strength` | `integer \| null`        | Siła/ostrość broni w skali 1–10. Null jeśli przedmiot nie jest bronią. Walidacja zakresu po stronie aplikacji (`@Min(1) @Max(10)`) |
| `additional_info` | `text \| null`           | Dodatkowe informacje i uwagi                                                                                                       |
| `created_at`      | `timestamp`              | Data utworzenia                                                                                                                    |
| `updated_at`      | `timestamp`              | Data ostatniej modyfikacji                                                                                                         |

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `conditions` → `Condition[]` (1:N, gdzie `owner_item_id` jest wypełnione) — wymagania do użycia/posiadania
- `effects` → `Effect[]` (1:N, gdzie `owner_item_id` jest wypełnione) — bonusy nadawane przez przedmiot
- `characters` → `Character[]` (M:M)

**Powiązane:** [Character](character.md) · [Condition](condition.md) · [Effect](effect.md)
