# Magic

Encja reprezentująca **typ magii** postaci. Magia posiada poziomy jako sub-model — każdy poziom zawiera własny opis, wymagania oraz listę przynależnych zaklęć. Może być predefiniowana przez system lub tworzona przez gracza. Magia sama w sobie nie nadaje bonusów — może być natomiast bonusem w innych encjach (np. efekt `magic.unlock`).

| Pole              | Typ                      | Opis                                                                       |
| ----------------- | ------------------------ | -------------------------------------------------------------------------- |
| `id`              | `uuid`                   | Klucz główny                                                               |
| `created_by`      | `FK → Character \| null` | Twórca magii. Null dla magii systemowych                                   |
| `is_public`       | `boolean`                | Czy magia jest dostępna dla wszystkich (true) czy tylko dla twórcy (false) |
| `name`            | `string`                 | Nazwa magii                                                                |
| `description`     | `text`                   | Główny opis magii                                                          |
| `images`          | `string[]`               | Tablica URL-i obrazków                                                     |
| `pd_cost`         | `integer`                | Koszt w PD nauki magii                                                     |
| `additional_info` | `text \| null`           | Dodatkowe informacje i uwagi                                               |
| `created_at`      | `timestamp`              | Data utworzenia                                                            |
| `updated_at`      | `timestamp`              | Data ostatniej modyfikacji                                                 |

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `levels` → `MagicLevel[]` (1:N) — poziomy magii
- `conditions` → `Condition[]` (1:N, gdzie `owner_magic_id` jest wypełnione) — wymagania do nauki magii
- `characters` → `Character[]` (M:M)

---

## MagicLevel

Sub-model reprezentujący **pojedynczy poziom magii**. Każdy poziom zawiera opis, wymagania (poprzedni poziom magii; pozostałe, np. poziom postaci, przez `Condition`) oraz listę zaklęć dostępnych na tym poziomie.

| Pole                | Typ                       | Opis                                                                  |
| ------------------- | ------------------------- | --------------------------------------------------------------------- |
| `id`                | `uuid`                    | Klucz główny                                                          |
| `magic_id`          | `FK → Magic`              | Magia, do której należy poziom                                        |
| `level_number`      | `integer`                 | Numer poziomu (1, 2, 3...)                                            |
| `pd_cost`           | `integer`                 | Koszt w PD awansu na ten poziom magii                                 |
| `description`       | `text`                    | Opis poziomu magii                                                    |
| `images`            | `string[]`                | Tablica URL-i obrazków dla tego poziomu (opcjonalna — może być pusta) |
| `previous_level_id` | `FK → MagicLevel \| null` | Wymagany poprzedni poziom tej samej magii. Null dla poziomu 1         |

**Relacje:**

- `spells` → `Spell[]` (1:N) — zaklęcia przypisane do tego poziomu magii (przez `Spell.magic_level_id`)
- `conditions` → `Condition[]` (1:N, gdzie `owner_magic_level_id` jest wypełnione) — wymagania dodatkowe poza poprzednim poziomem

**Powiązane:** [Spell](spell.md) · [Character](character.md) · [Condition](condition.md) · [Effect (`magic.unlock`)](effect.md)
