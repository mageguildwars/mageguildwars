# Spell

Encja reprezentująca **zaklęcie** przypisane do konkretnego poziomu magii. Zaklęcia mogą być predefiniowane przez system (publiczne) lub tworzone przez graczy (prywatne lub publiczne). Zawiera poziomy zaklęcia jako sub-model oraz wymagania do odblokowania.

| Pole              | Typ                      | Opis                                                                          |
| ----------------- | ------------------------ | ----------------------------------------------------------------------------- |
| `id`              | `uuid`                   | Klucz główny                                                                  |
| `magic_level_id`  | `FK → MagicLevel`        | Poziom magii, do którego należy zaklęcie. Przez poziom → magia                |
| `created_by`      | `FK → Character \| null` | Twórca zaklęcia. Null dla zaklęć systemowych                                  |
| `is_public`       | `boolean`                | Czy zaklęcie jest dostępne dla wszystkich (true) czy tylko dla twórcy (false) |
| `name`            | `string`                 | Nazwa zaklęcia                                                                |
| `description`     | `text`                   | Główny opis działania zaklęcia                                                |
| `images`          | `string[]`               | Tablica URL-i obrazków przedstawiających zaklęcie                             |
| `pd_cost`         | `integer`                | Koszt w PD zakupu zaklęcia                                                    |
| `additional_info` | `text \| null`           | Dodatkowe informacje i uwagi                                                  |
| `created_at`      | `timestamp`              | Data utworzenia                                                               |
| `updated_at`      | `timestamp`              | Data ostatniej modyfikacji                                                    |

**Relacje:**

- `magic_level` → `MagicLevel` (N:1)
- `created_by` → `Character` (N:1, nullable)
- `levels` → `SpellLevel[]` (1:N) — poziomy zaklęcia
- `conditions` → `Condition[]` (1:N, gdzie `owner_spell_id` jest wypełnione) — wymagania do odblokowania
- `effects` → `Effect[]` (1:N, gdzie `owner_spell_id` jest wypełnione) — bonusy nadawane przez zaklęcie

---

## SpellLevel

Sub-model reprezentujący **pojedynczy poziom zaklęcia**. Każde zaklęcie może mieć wiele poziomów — każdy z osobnym opisem i obrazkami.

| Pole           | Typ          | Opis                                     |
| -------------- | ------------ | ---------------------------------------- |
| `id`           | `uuid`       | Klucz główny                             |
| `spell_id`     | `FK → Spell` | Zaklęcie, do którego należy poziom       |
| `level_number` | `integer`    | Numer poziomu (1, 2, 3...)               |
| `pd_cost`      | `integer`    | Koszt w PD awansu na ten poziom zaklęcia |
| `description`  | `text`       | Opis działania zaklęcia na tym poziomie  |
| `images`       | `string[]`   | Tablica URL-i obrazków dla tego poziomu  |

**Relacje:**

- `spell` → `Spell` (N:1)
- `conditions` → `Condition[]` (1:N, gdzie `owner_spell_level_id` jest wypełnione) — wymagania do odblokowania tego poziomu zaklęcia

**Powiązane:** [Magic / MagicLevel](magic.md) · [Character](character.md) · [Condition](condition.md) · [Effect](effect.md)
