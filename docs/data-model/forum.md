# Forum — Category, Section, SectionRolePermission, Thread, Post, ThreadRead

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

## SectionRolePermission

Ustawienia dostępu do działu dla poszczególnych ról. Zmienia je postać z `section.manage`. Jak działają: [Dostęp do działów](../permissions/model.md#dostęp-do-działów).

| Pole                | Typ            | Opis              |
| ------------------- | -------------- | ----------------- |
| `section_id`        | `FK → Section` | Dział             |
| `role_id`           | `FK → Role`    | Rola postaci      |
| `can_view`          | `boolean`      | Czytanie działu   |
| `can_post`          | `boolean`      | Pisanie postów    |
| `can_create_thread` | `boolean`      | Zakładanie wątków |

Klucz główny złożony: (`section_id`, `role_id`). Dział ma własne ustawienia (po wierszu na rolę) albo żadnych.

**Wątki graczy:** działów na luźne rozmowy na razie nie przewidujemy — od tego jest Discord. Gracz zakłada wątki tylko w działach mechanicznych (np. karty postaci, zdolności, przedmioty); w pozostałych działach poza fabułą Administrator wyłącza roli Gracz `can_create_thread`. [Zgłaszanie treści gry](README.md#zgłaszanie-i-zatwierdzanie-treści) i zatwierdzanie kart mają osobne ekrany i nie wymagają wątków.

## Thread

| Pole           | Typ                  | Opis                                                          |
| -------------- | -------------------- | ------------------------------------------------------------- |
| `id`           | `uuid`               | Klucz główny                                                  |
| `section_id`   | `FK → Section`       | Dział, w którym jest wątek                                    |
| `title`        | `string`             | Tytuł wątku (np. "Ogromne Jezioro")                           |
| `user_id`      | `FK → User`          | Konto autora                                                  |
| `character_id` | `FK → Character`     | Postać, która założyła wątek                                  |
| `guild_id`     | `FK → Guild \| null` | Gildia, do której należy lokacja                              |
| `members_only` | `boolean`            | Lokacja „tylko dla członków” — wymaga wypełnionego `guild_id` |
| `is_closed`    | `boolean`            | Wątek zamknięty                                               |
| `is_pinned`    | `boolean`            | Wątek przyklejony (ważny)                                     |
| `created_at`   | `timestamp`          | Data utworzenia                                               |
| `updated_at`   | `timestamp`          | Data ostatniej modyfikacji                                    |

- Dostęp do wątków z `members_only`: [Model uprawnień](../permissions/model.md#lokacje-tylko-dla-członków).
- Mistrz Gry ustawia ograniczenie gildyjne przy tworzeniu lokacji; późniejsza zmiana wymaga `thread.manage`.
- W wątku mogą się odbywać [misje i eventy](quest.md), także kilka. Nie zmieniają one jego ustawień ani dostępu.
- W zamkniętym wątku piszą i edytują posty tylko postacie z `thread.close`.
- Autor może zmienić tytuł swojego wątku (`thread.edit.title.own`), o ile wątek nie jest zamknięty. „Swój” = założony aktywną postacią.

## Post

| Pole           | Typ                 | Opis                                              |
| -------------- | ------------------- | ------------------------------------------------- |
| `id`           | `uuid`              | Klucz główny                                      |
| `thread_id`    | `FK → Thread`       | Wątek                                             |
| `user_id`      | `FK → User`         | Konto autora                                      |
| `character_id` | `FK → Character`    | Postać, którą napisano post                       |
| `content`      | `text`              | Treść posta w BBCode                              |
| `is_hidden`    | `boolean`           | Post ukryty                                       |
| `edited_by`    | `FK → User \| null` | Kto ostatnio zmienił treść; `null` = nieedytowany |
| `edited_at`    | `timestamp \| null` | Kiedy                                             |
| `created_at`   | `timestamp`         | Data utworzenia                                   |
| `updated_at`   | `timestamp`         | Data ostatniej modyfikacji                        |

### Autor posta

Każdy post pisze **postać** z konta autora.

- **Kategoria fabularna:** postać musi być zatwierdzona (`approved`). [Profile służbowe](character.md#profil-służbowy) są zatwierdzone od razu.
- **Poza fabułą:** wystarczy dowolna postać, także niezatwierdzona.
- **Edycja:** „własny” post to post napisany aktywną postacią. Żeby edytować post innej swojej postaci, trzeba się na nią przełączyć.
- **Usunięta postać:** jej posty i wątki zostają, a przy nich nazwa postaci ma dopisek „(Gracz)” ([usuwanie postaci](character.md#usuwanie-postaci)).

### Wybór postaci

- Aktywną postać (`user.active_character_id`) wybiera się z listy swoich postaci w menu użytkownika.
- Formularz posta podpowiada aktywną postać. Zmiana w formularzu dotyczy tylko tego posta.
- Przed zapisem API sprawdza, czy postać należy do konta i może pisać w tym wątku ([rozstrzyganie](../permissions/model.md#rozstrzyganie)).

### Moderacja

Ukryty post widzą tylko postacie z `post.hide`. Usunięcie posta jest trwałe. Po edycji zapisujemy tylko, kto i kiedy ostatnio zmienił treść (`edited_by`, `edited_at`) — wcześniejszych wersji nie przechowujemy. Kto może co robić: [Macierz uprawnień](../permissions/matrix.md).

Ukrycie całego posta to co innego niż [znaczniki ukrytej treści](../content-format.md#ukryta-treść), którymi ukrywa się fragment.

### Szkice

Pisany post zapisuje się automatycznie w przeglądarce (osobno dla konta i wątku) i znika po publikacji. Serwer nie przechowuje szkiców.

## ThreadRead

Nieprzeczytane posty — osobno dla każdego konta.

| Pole           | Typ           | Opis                         |
| -------------- | ------------- | ---------------------------- |
| `user_id`      | `FK → User`   | Konto                        |
| `thread_id`    | `FK → Thread` | Wątek                        |
| `last_read_at` | `timestamp`   | Kiedy konto ostatnio czytało |

Klucz główny złożony: (`user_id`, `thread_id`). Wątek jest nieprzeczytany, gdy ma widoczny dla czytającego, cudzy post nowszy niż `last_read_at`, a bez wpisu — nowszy niż założenie konta.

Obserwowanie wątków i powiadomienia: [notification.md](notification.md).

## Wyszukiwarka

Przeszukuje tytuły wątków i treść postów, tylko w tym, do czego szukający ma dostęp.

- **Ukryte posty** znajdują tylko postacie z `post.hide` (Moderator, Administrator).
- **[Ukryte fragmenty](../content-format.md#ukryta-treść)** przeszukuje tylko dla postaci z `content.search.hidden` (Moderator, Administrator), o ile mają też `content.view.hidden`. Mistrzowie Gry, autorzy i adresaci widzą w wątkach to, co dla nich przeznaczone, ale wyszukiwarka im tego nie przeszukuje.

**Powiązane:** [User](user.md) · [Character](character.md) · [Guild](guild.md) · [Format treści](../content-format.md) · [Powiadomienia](notification.md) · [Macierz uprawnień](../permissions/matrix.md)
