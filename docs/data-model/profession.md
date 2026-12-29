# Profession

Encja reprezentująca **profesję** postaci — określa specjalizację, odblokowuje umiejętności i daje bonusy. Tworzy ją wyłącznie Administrator (`game.manage`). Postać może mieć wiele profesji (M:M). Rozwija się w poziomach I, II, III…; każda profesja ma własną ich liczbę.

| Pole              | Typ            | Opis                         |
| ----------------- | -------------- | ---------------------------- |
| `id`              | `uuid`         | Klucz główny                 |
| `name`            | `string`       | Nazwa profesji               |
| `description`     | `text`         | Główny opis profesji         |
| `images`          | `string[]`     | Tablica URL-i obrazków       |
| `additional_info` | `text \| null` | Dodatkowe informacje i uwagi |
| `created_at`      | `timestamp`    | Data utworzenia              |
| `updated_at`      | `timestamp`    | Data ostatniej modyfikacji   |

**Relacje:**

- `levels` → `ProfessionLevel[]` (1:N) — poziomy profesji
- `conditions` → `Condition[]` (1:N, gdzie `owner_profession_id` jest wypełnione) — wymagania do odblokowania profesji
- `effects` → `Effect[]` (1:N, gdzie `owner_profession_id` jest wypełnione) — bonusy ogólne, niezależne od poziomu
- `characters` → `Character[]` (M:M przez [CharacterProfession](character-content.md))

---

## ProfessionLevel

Sub-model reprezentujący **pojedynczy poziom profesji**.

| Pole            | Typ               | Opis                                                    |
| --------------- | ----------------- | ------------------------------------------------------- |
| `id`            | `uuid`            | Klucz główny                                            |
| `profession_id` | `FK → Profession` | Profesja, do której należy poziom                       |
| `level_number`  | `integer`         | Numer poziomu (1, 2, 3…), wyświetlany cyframi rzymskimi |
| `pd_cost`       | `integer`         | Koszt poziomu w PD. Poziom I to zakup profesji          |
| `description`   | `text`            | Opis poziomu profesji                                   |

Para (`profession_id`, `level_number`) jest unikalna. Poziomy kupuje się po kolei.

**Relacje:**

- `conditions` → `Condition[]` (1:N, gdzie `owner_profession_level_id` jest wypełnione) — wymagania poziomu
- `effects` → `Effect[]` (1:N, gdzie `owner_profession_level_id` jest wypełnione) — bonusy poziomu
- `skills` → `Skill[]` (M:M) — [umiejętności odblokowane na tym poziomie](#umiejętności-profesji)

## Umiejętności profesji

Umiejętność przypisaną do poziomu profesji może kupić tylko postać, która ma ten poziom lub wyższy. Odblokowanie jej nie daje — nadal kosztuje [PD](pd.md#zakup). Gdy umiejętność jest przypisana do kilku profesji, wystarczy jedna z nich. Umiejętność bez przypisania jest dostępna dla wszystkich.

**Powiązane:** [Skill](skill.md) · [CombatStyle](combat-style.md) · [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md) · [Effect](effect.md)
