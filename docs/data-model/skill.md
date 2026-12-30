# Skill

Encja reprezentująca **umiejętność** postaci. Rozwija się w [rangach](stats.md#rangi) E–S+, tak jak zaklęcie, ale nie należy do magii, nie zużywa Energii Magicznej i nie wzmacnia jej Arkana. Tworzy ją Administrator albo [zgłasza gracz](README.md#zgłaszanie-i-zatwierdzanie-treści).

| Pole              | Typ            | Opis                                                               |
| ----------------- | -------------- | ------------------------------------------------------------------ |
| `id`              | `uuid`         | Klucz główny                                                       |
| `name`            | `string`       | Nazwa umiejętności                                                 |
| `description`     | `text`         | Opis umiejętności                                                  |
| `images`          | `string[]`     | Tablica URL-i obrazków                                             |
| `start_rank`      | `enum: E … S+` | Ranga startowa — od niej zaczyna się zakup ([zasady](pd.md#zakup)) |
| `additional_info` | `text \| null` | Dodatkowe informacje i uwagi                                       |
| `created_at`      | `timestamp`    | Data utworzenia                                                    |
| `updated_at`      | `timestamp`    | Data ostatniej modyfikacji                                         |

Do tego [wspólne pola zgłoszeń](README.md#zgłaszanie-i-zatwierdzanie-treści). Koszt w PD wynika z [tabeli dla rangi](stats.md#tabele-kosztów).

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `ranks` → `SkillRank[]` (1:N) — rangi umiejętności
- `profession_levels` → `ProfessionLevel[]` (M:M przez `ProfessionLevelSkill`) — [poziomy profesji, które ją odblokowują](profession.md#umiejętności-profesji)
- `conditions` → `Condition[]` (1:N, gdzie `owner_skill_id` jest wypełnione) — wymagania do odblokowania
- `effects` → `Effect[]` (1:N, gdzie `owner_skill_id` jest wypełnione) — bonusy niezależne od rangi
- `characters` → `Character[]` (M:M przez [CharacterSkill](character-content.md))

---

## SkillRank

Sub-model reprezentujący **pojedynczą rangę umiejętności**.

| Pole          | Typ            | Opis                                      |
| ------------- | -------------- | ----------------------------------------- |
| `id`          | `uuid`         | Klucz główny                              |
| `skill_id`    | `FK → Skill`   | Umiejętność, do której należy ranga       |
| `rank`        | `enum: E … S+` | Ranga                                     |
| `description` | `text`         | Opis działania umiejętności na tej randze |
| `images`      | `string[]`     | Tablica URL-i obrazków dla tej rangi      |

Para (`skill_id`, `rank`) jest unikalna. Rangi idą po kolei od `start_rank`, ale nie muszą sięgać S+.

**Relacje:**

- `skill` → `Skill` (N:1)
- `conditions` → `Condition[]` (1:N, gdzie `owner_skill_rank_id` jest wypełnione) — wymagania tej rangi
- `effects` → `Effect[]` (1:N, gdzie `owner_skill_rank_id` jest wypełnione) — bonusy tej rangi

**Powiązane:** [Profession](profession.md) · [Statystyki](stats.md) · [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md) · [Effect](effect.md)
