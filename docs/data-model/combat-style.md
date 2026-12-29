# CombatStyle

Encja reprezentująca **styl walki** postaci. Działa jak [profesja](profession.md): tworzy go wyłącznie Administrator (`game.manage`), ma poziomy I, II, III…, a postać może mieć wiele stylów (M:M).

| Pole              | Typ            | Opis                         |
| ----------------- | -------------- | ---------------------------- |
| `id`              | `uuid`         | Klucz główny                 |
| `name`            | `string`       | Nazwa stylu                  |
| `description`     | `text`         | Główny opis stylu            |
| `images`          | `string[]`     | Tablica URL-i obrazków       |
| `additional_info` | `text \| null` | Dodatkowe informacje i uwagi |
| `created_at`      | `timestamp`    | Data utworzenia              |
| `updated_at`      | `timestamp`    | Data ostatniej modyfikacji   |

**Relacje:**

- `levels` → `CombatStyleLevel[]` (1:N) — poziomy stylu
- `conditions` → `Condition[]` (1:N, gdzie `owner_combat_style_id` jest wypełnione) — wymagania do nauki stylu
- `effects` → `Effect[]` (1:N, gdzie `owner_combat_style_id` jest wypełnione) — bonusy ogólne, niezależne od poziomu
- `characters` → `Character[]` (M:M przez [CharacterCombatStyle](character-content.md))

---

## CombatStyleLevel

| Pole              | Typ                | Opis                                                    |
| ----------------- | ------------------ | ------------------------------------------------------- |
| `id`              | `uuid`             | Klucz główny                                            |
| `combat_style_id` | `FK → CombatStyle` | Styl, do którego należy poziom                          |
| `level_number`    | `integer`          | Numer poziomu (1, 2, 3…), wyświetlany cyframi rzymskimi |
| `pd_cost`         | `integer`          | Koszt poziomu w PD. Poziom I to zakup stylu             |
| `description`     | `text`             | Opis poziomu                                            |

Para (`combat_style_id`, `level_number`) jest unikalna. Poziomy kupuje się po kolei.

**Relacje:**

- `conditions` → `Condition[]` (1:N, gdzie `owner_combat_style_level_id` jest wypełnione) — wymagania poziomu
- `effects` → `Effect[]` (1:N, gdzie `owner_combat_style_level_id` jest wypełnione) — bonusy poziomu

**Powiązane:** [Profession](profession.md) · [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md) · [Effect](effect.md)
