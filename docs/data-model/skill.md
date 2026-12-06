# Skill

Encja reprezentująca **umiejętność** postaci. Podobnie jak zaklęcia, umiejętności mogą być predefiniowane przez system lub tworzone przez graczy. Zawiera poziomy jako sub-model oraz wymagania do odblokowania.

| Pole              | Typ                      | Opis                                                                             |
| ----------------- | ------------------------ | -------------------------------------------------------------------------------- |
| `id`              | `uuid`                   | Klucz główny                                                                     |
| `created_by`      | `FK → Character \| null` | Twórca umiejętności. Null dla umiejętności systemowych                           |
| `is_public`       | `boolean`                | Czy umiejętność jest dostępna dla wszystkich (true) czy tylko dla twórcy (false) |
| `name`            | `string`                 | Nazwa umiejętności                                                               |
| `description`     | `text`                   | Opis umiejętności                                                                |
| `images`          | `string[]`               | Tablica URL-i obrazków                                                           |
| `pd_cost`         | `integer`                | Koszt w PD nauki umiejętności                                                    |
| `additional_info` | `text \| null`           | Dodatkowe informacje i uwagi                                                     |
| `created_at`      | `timestamp`              | Data utworzenia                                                                  |
| `updated_at`      | `timestamp`              | Data ostatniej modyfikacji                                                       |

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `levels` → `SkillLevel[]` (1:N) — poziomy umiejętności
- `conditions` → `Condition[]` (1:N, gdzie `owner_skill_id` jest wypełnione) — wymagania do odblokowania
- `effects` → `Effect[]` (1:N, gdzie `owner_skill_id` jest wypełnione) — bonusy nadawane przez umiejętność
- `characters` → `Character[]` (M:M)

---

## SkillLevel

Sub-model reprezentujący **pojedynczy poziom umiejętności**. Analogiczny do `SpellLevel`.

| Pole           | Typ          | Opis                                         |
| -------------- | ------------ | -------------------------------------------- |
| `id`           | `uuid`       | Klucz główny                                 |
| `skill_id`     | `FK → Skill` | Umiejętność, do której należy poziom         |
| `level_number` | `integer`    | Numer poziomu (1, 2, 3...)                   |
| `pd_cost`      | `integer`    | Koszt w PD awansu na ten poziom umiejętności |
| `description`  | `text`       | Opis działania umiejętności na tym poziomie  |
| `images`       | `string[]`   | Tablica URL-i obrazków dla tego poziomu      |

**Relacje:**

- `skill` → `Skill` (N:1)
- `conditions` → `Condition[]` (1:N, gdzie `owner_skill_level_id` jest wypełnione) — wymagania do odblokowania tego poziomu umiejętności

**Powiązane:** [Character](character.md) · [Profession](profession.md) · [Condition](condition.md) · [Effect](effect.md)
