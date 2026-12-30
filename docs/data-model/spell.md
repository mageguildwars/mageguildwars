# Spell

Encja reprezentująca **zaklęcie** należące do jednej [magii](magic.md). Rozwija się w [rangach](stats.md#rangi) E–S+. Tworzy je Administrator albo [zgłasza gracz](README.md#zgłaszanie-i-zatwierdzanie-treści).

| Pole              | Typ            | Opis                                                               |
| ----------------- | -------------- | ------------------------------------------------------------------ |
| `id`              | `uuid`         | Klucz główny                                                       |
| `magic_id`        | `FK → Magic`   | Magia, do której należy zaklęcie                                   |
| `name`            | `string`       | Nazwa zaklęcia                                                     |
| `description`     | `text`         | Główny opis działania zaklęcia                                     |
| `images`          | `string[]`     | Tablica URL-i obrazków przedstawiających zaklęcie                  |
| `start_rank`      | `enum: E … S+` | Ranga startowa — od niej zaczyna się zakup ([zasady](pd.md#zakup)) |
| `additional_info` | `text \| null` | Dodatkowe informacje i uwagi                                       |
| `created_at`      | `timestamp`    | Data utworzenia                                                    |
| `updated_at`      | `timestamp`    | Data ostatniej modyfikacji                                         |

Do tego [wspólne pola zgłoszeń](README.md#zgłaszanie-i-zatwierdzanie-treści). Kosztu w PD zaklęcie nie ma — wynika on z [tabeli dla rangi](stats.md#tabele-kosztów).

**Relacje:**

- `magic` → `Magic` (N:1)
- `created_by` → `Character` (N:1, nullable)
- `ranks` → `SpellRank[]` (1:N) — rangi zaklęcia
- `conditions` → `Condition[]` (1:N, gdzie `owner_spell_id` jest wypełnione) — wymagania do odblokowania
- `effects` → `Effect[]` (1:N, gdzie `owner_spell_id` jest wypełnione) — bonusy niezależne od rangi
- `characters` → `Character[]` (M:M przez [CharacterSpell](character-content.md))

---

## SpellRank

Sub-model reprezentujący **pojedynczą rangę zaklęcia**.

| Pole          | Typ               | Opis                                                                                     |
| ------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| `id`          | `uuid`            | Klucz główny                                                                             |
| `spell_id`    | `FK → Spell`      | Zaklęcie, do którego należy ranga                                                        |
| `rank`        | `enum: E … S+, X` | Ranga                                                                                    |
| `energy_cost` | `integer \| null` | Koszt użycia w Energii Magicznej; `null` = [domyślny dla rangi](stats.md#tabele-kosztów) |
| `description` | `text`            | Opis działania zaklęcia na tej randze                                                    |
| `images`      | `string[]`        | Tablica URL-i obrazków dla tej rangi                                                     |

- Para (`spell_id`, `rank`) jest unikalna. Rangi idą po kolei od `start_rank`, ale nie muszą sięgać S+ — kupić można tylko rangę, która istnieje.
- `energy_cost` może zmienić osoba zatwierdzająca zgłoszenie.
- Wiersz z rangą **X** jest opcjonalny: opisuje działanie po [wzmocnieniu Arkaną](stats.md#arkana). Nie można go kupić, nie ma kosztu, wymagań ani bonusów.
- Wzmocnienie działa także wtedy, gdy wyższa ranga nie ma własnego opisu — o skutku decyduje wtedy Mistrz Gry.

**Relacje:**

- `spell` → `Spell` (N:1)
- `conditions` → `Condition[]` (1:N, gdzie `owner_spell_rank_id` jest wypełnione) — wymagania tej rangi
- `effects` → `Effect[]` (1:N, gdzie `owner_spell_rank_id` jest wypełnione) — bonusy tej rangi

**Powiązane:** [Magic](magic.md) · [Statystyki i Arkana](stats.md) · [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md) · [Effect](effect.md)
