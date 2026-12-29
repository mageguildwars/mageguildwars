# Creature

Wpis w **bestiariuszu** — stworzenie ze świata gry. Ma część opisową dla zalogowanych i dane dla obsługi.

| Pole          | Typ                    | Kto widzi  | Opis                                                        |
| ------------- | ---------------------- | ---------- | ----------------------------------------------------------- |
| `id`          | `uuid`                 | —          | Klucz główny                                                |
| `name`        | `string`               | zalogowani | Nazwa, unikalna                                             |
| `description` | `text`                 | zalogowani | Opis: wygląd, zachowanie, środowisko                        |
| `images`      | `string[]`             | zalogowani | [Obrazki](README.md#obrazki)                                |
| `strength`    | `enum: E … S+ \| null` | obsługa    | Siła                                                        |
| `endurance`   | `enum: E … S+ \| null` | obsługa    | Wytrzymałość                                                |
| `speed`       | `enum: E … S+ \| null` | obsługa    | Szybkość                                                    |
| `reflexes`    | `enum: E … S+ \| null` | obsługa    | Reakcje                                                     |
| `arcana`      | `enum: E … S+ \| null` | obsługa    | Arkana                                                      |
| `ethernano`   | `enum: E … S+ \| null` | obsługa    | Ethernano                                                   |
| `abilities`   | `text \| null`         | obsługa    | Zdolności — zwykły opis, bez powiązania z katalogiem zaklęć |
| `weaknesses`  | `text \| null`         | obsługa    | Słabe punkty                                                |
| `created_at`  | `timestamp`            | —          | Data utworzenia                                             |
| `updated_at`  | `timestamp`            | —          | Data ostatniej modyfikacji                                  |

- Część opisową widzą zalogowani (`creature.view`), dane dla obsługi — Mistrz Gry, Moderator i Administrator (`creature.view.private`). API nie wysyła tych danych nikomu innemu.
- Wpisy dodaje, zmienia i usuwa cała obsługa (`creature.manage`). Goście bestiariusza nie widzą.
- Statystyki używają tej samej [skali rang](stats.md#rangi) co postacie i są opcjonalne. [Ograniczenia rozwoju](stats.md#ograniczenia-rozwoju) ich nie dotyczą.
- Pola typu `text` są pisane w [BBCode](../content-format.md).

**Powiązane:** [Statystyki](stats.md) · [Misje i eventy](quest.md) · [Macierz uprawnień](../permissions/matrix.md)
