# Magic

Encja reprezentująca **rodzaj magii**, np. Magia Ognia, Magia Ziemi, Magia Zniszczenia. Magia nie ma poziomów ani rang i nie daje bonusów — grupuje [zaklęcia](spell.md). Kupuje się ją raz; bez niej nie można kupić jej zaklęć. Tworzy ją Administrator albo [zgłasza gracz](README.md#zgłaszanie-i-zatwierdzanie-treści).

| Pole              | Typ               | Opis                                                                                                   |
| ----------------- | ----------------- | ------------------------------------------------------------------------------------------------------ |
| `id`              | `uuid`            | Klucz główny                                                                                           |
| `name`            | `string`          | Nazwa magii                                                                                            |
| `description`     | `text`            | Główny opis magii                                                                                      |
| `images`          | `string[]`        | Tablica URL-i obrazków                                                                                 |
| `pd_cost`         | `integer \| null` | Koszt nauki magii w PD; dla zgłoszeń ustala go osoba zatwierdzająca. `null` tylko przed zatwierdzeniem |
| `additional_info` | `text \| null`    | Dodatkowe informacje i uwagi                                                                           |
| `created_at`      | `timestamp`       | Data utworzenia                                                                                        |
| `updated_at`      | `timestamp`       | Data ostatniej modyfikacji                                                                             |

Do tego [wspólne pola zgłoszeń](README.md#zgłaszanie-i-zatwierdzanie-treści).

**Relacje:**

- `created_by` → `Character` (N:1, nullable)
- `spells` → `Spell[]` (1:N) — zaklęcia tej magii
- `conditions` → `Condition[]` (1:N, gdzie `owner_magic_id` jest wypełnione) — wymagania do nauki magii
- `characters` → `Character[]` (M:M przez [CharacterMagic](character-content.md))

**Powiązane:** [Spell](spell.md) · [Posiadane rzeczy](character-content.md) · [PD](pd.md) · [Condition](condition.md)
