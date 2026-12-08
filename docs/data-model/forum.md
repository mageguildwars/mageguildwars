# Forum — Category, Section, Thread, Post

Świat gry i część pozafabularna działają jak zwykłe forum:

```
Category → Section (z poddziałami) → Thread → Post
```

Przykład: kategoria z krainami → dział „Królestwo Fiore” → wątek „Ogromne Jezioro” → posty.

**Lokacja** to wątek w kategorii fabularnej — nie ma osobnej encji `Location`.

## Category

| Pole          | Typ       | Opis                                               |
| ------------- | --------- | -------------------------------------------------- |
| `id`          | `uuid`    | Klucz główny                                       |
| `name`        | `string`  | Nazwa kategorii (np. "Strefa gracza")              |
| `description` | `string`  | Opis kategorii                                     |
| `position`    | `integer` | Kolejność wyświetlania                             |
| `is_roleplay` | `boolean` | Kategoria fabularna — wymaga zatwierdzonej postaci |

## Section

Dział w kategorii. Może zawierać poddziały.

| Pole                | Typ                    | Opis                                        |
| ------------------- | ---------------------- | ------------------------------------------- |
| `id`                | `uuid`                 | Klucz główny                                |
| `category_id`       | `FK → Category`        | Kategoria (poddział ma tę samą co rodzic)   |
| `parent_section_id` | `FK → Section \| null` | Dział nadrzędny; `null` dla działu głównego |
| `name`              | `string`               | Nazwa działu (np. "Królestwo Fiore")        |
| `description`       | `string`               | Opis działu                                 |
| `position`          | `integer`              | Kolejność wyświetlania                      |

## Thread

| Pole           | Typ                  | Opis                                                          |
| -------------- | -------------------- | ------------------------------------------------------------- |
| `id`           | `uuid`               | Klucz główny                                                  |
| `section_id`   | `FK → Section`       | Dział, w którym jest wątek                                    |
| `title`        | `string`             | Tytuł wątku (np. "Ogromne Jezioro")                           |
| `guild_id`     | `FK → Guild \| null` | Gildia, do której należy lokacja                              |
| `members_only` | `boolean`            | Lokacja „tylko dla członków” — wymaga wypełnionego `guild_id` |
| `is_closed`    | `boolean`            | Wątek zamknięty                                               |
| `is_pinned`    | `boolean`            | Wątek przyklejony (ważny)                                     |
| `created_at`   | `timestamp`          | Data utworzenia                                               |
| `updated_at`   | `timestamp`          | Data ostatniej modyfikacji                                    |

- Dostęp do wątków z `members_only`: [Model uprawnień](../permissions/model.md#lokacje-tylko-dla-członków).
- Mistrz Gry ustawia ograniczenie gildyjne przy tworzeniu lokacji; późniejsza zmiana wymaga `thread.manage`.
- W zamkniętym wątku piszą i edytują posty tylko postacie z `thread.close`.

## Post

| Pole           | Typ              | Opis                        |
| -------------- | ---------------- | --------------------------- |
| `id`           | `uuid`           | Klucz główny                |
| `thread_id`    | `FK → Thread`    | Wątek                       |
| `user_id`      | `FK → User`      | Konto autora                |
| `character_id` | `FK → Character` | Postać, którą napisano post |
| `content`      | `text`           | Treść posta                 |
| `is_hidden`    | `boolean`        | Post ukryty                 |
| `created_at`   | `timestamp`      | Data utworzenia             |
| `updated_at`   | `timestamp`      | Data ostatniej modyfikacji  |

### Autor posta

Każdy post pisze **postać** z konta autora.

- **Kategoria fabularna:** postać musi być zatwierdzona (`approved`). [Profile służbowe](character.md#profil-służbowy) są zatwierdzone od razu.
- **Poza fabułą:** wystarczy dowolna postać, także niezatwierdzona.
- **Edycja:** „własny” post to post napisany aktywną postacią. Żeby edytować post innej swojej postaci, trzeba się na nią przełączyć.

### Wybór postaci

- Aktywną postać (`user.active_character_id`) wybiera się z listy swoich postaci w menu użytkownika.
- Formularz posta podpowiada aktywną postać. Zmiana w formularzu dotyczy tylko tego posta.
- Przed zapisem API sprawdza, czy postać należy do konta i może pisać w tym wątku ([rozstrzyganie](../permissions/model.md#rozstrzyganie)).

### Moderacja

Ukryty post widzą tylko postacie z `post.hide`. Usunięcie posta jest trwałe. Kto może co robić: [Macierz uprawnień](../permissions/matrix.md).

**Powiązane:** [User](user.md) · [Character](character.md) · [Guild](guild.md) · [Macierz uprawnień](../permissions/matrix.md)
