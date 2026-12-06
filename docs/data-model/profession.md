# Profession

Encja reprezentująca **profesję** postaci — określa specjalizację, odblokowuje dostęp do umiejętności i nadaje bonusy. Tworzona wyłącznie przez Administratora. Postać może mieć wiele profesji (M:M). Profesja posiada poziomy jako sub-model, każdy z własnymi wymaganiami, bonusami i przypisanymi umiejętnościami.

| Pole              | Typ            | Opis                         |
| ----------------- | -------------- | ---------------------------- |
| `id`              | `uuid`         | Klucz główny                 |
| `name`            | `string`       | Nazwa profesji               |
| `description`     | `text`         | Główny opis profesji         |
| `images`          | `string[]`     | Tablica URL-i obrazków       |
| `pd_cost`         | `integer`      | Koszt w PD wyboru profesji   |
| `additional_info` | `text \| null` | Dodatkowe informacje i uwagi |
| `created_at`      | `timestamp`    | Data utworzenia              |
| `updated_at`      | `timestamp`    | Data ostatniej modyfikacji   |

**Relacje:**

- `levels` → `ProfessionLevel[]` (1:N) — poziomy profesji
- `conditions` → `Condition[]` (1:N, gdzie `owner_profession_id` jest wypełnione) — wymagania do odblokowania profesji
- `effects` → `Effect[]` (1:N, gdzie `owner_profession_id` jest wypełnione) — bonusy ogólne profesji (niezależne od poziomów)
- `characters` → `Character[]` (M:M)

---

## ProfessionLevel

Sub-model reprezentujący **pojedynczy poziom profesji**. Każdy poziom ma własny opis, wymagania (w tym poprzedni poziom), bonusy oraz listę odblokowanych umiejętności.

| Pole                | Typ                            | Opis                                                             |
| ------------------- | ------------------------------ | ---------------------------------------------------------------- |
| `id`                | `uuid`                         | Klucz główny                                                     |
| `profession_id`     | `FK → Profession`              | Profesja, do której należy poziom                                |
| `level_number`      | `integer`                      | Numer poziomu (1, 2, 3...)                                       |
| `pd_cost`           | `integer`                      | Koszt w PD awansu na ten poziom profesji                         |
| `description`       | `text`                         | Opis poziomu profesji                                            |
| `previous_level_id` | `FK → ProfessionLevel \| null` | Wymagany poprzedni poziom tej samej profesji. Null dla poziomu 1 |

**Relacje:**

- `conditions` → `Condition[]` (1:N, gdzie `owner_profession_level_id` jest wypełnione) — wymagania dodatkowe poza poprzednim poziomem
- `effects` → `Effect[]` (1:N, gdzie `owner_profession_level_id` jest wypełnione) — bonusy nadawane przez ten poziom
- `skills` → `Skill[]` (M:M) — umiejętności odblokowane na tym poziomie profesji

**Powiązane:** [Skill](skill.md) · [Character](character.md) · [Condition](condition.md) · [Effect](effect.md)
