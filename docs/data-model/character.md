# Character

Encja reprezentująca **postać** przypisaną do konta użytkownika — grywalną albo [profil służbowy](#profil-służbowy). Jeden user może posiadać wiele postaci. Zawiera wszystkie dane fabularne, ma [rolę](../permissions/roles.md) i jest głównym bytem rozgrywki PBF.

| Pole               | Typ                                              | Opis                                                                                        |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `id`               | `uuid`                                           | Klucz główny                                                                                |
| `user_id`          | `FK → User`                                      | Właściciel postaci                                                                          |
| `role_id`          | `FK → Role`                                      | Rola postaci — decyduje o uprawnieniach                                                     |
| `guild_id`         | `FK → Guild \| null`                             | Gildia postaci (nullable — postać może być bezgildyjna). Przynależność czysto fabularna     |
| `guild_title`      | `string \| null`                                 | Ranga postaci w gildii (np. "Zastępca Mistrza"). Dokładnie jedna na postać. Wyłącznie napis |
| `status`           | `enum: draft \| pending \| approved \| rejected` | Stan karty postaci w procesie zatwierdzania                                                 |
| `rejection_reason` | `string \| null`                                 | Powód odrzucenia KP przez Moderatora/Admina                                                 |
| `first_name`       | `string`                                         | Imię postaci                                                                                |
| `last_name`        | `string`                                         | Nazwisko postaci                                                                            |
| `birth_date`       | `string`                                         | Data urodzenia w dowolnym formacie (elastyczność dla świata fantasy)                        |
| `avatar`           | `string`                                         | Adres avatara — [link lub wgrany plik](README.md#obrazki)                                   |
| `signature`        | `string`                                         | Sygnatura wyświetlana pod postami tej postaci                                               |
| `backstory`        | `text`                                           | Prolog / historia postaci                                                                   |
| `appearance`       | `text`                                           | Opis wyglądu postaci                                                                        |
| `personality`      | `text`                                           | Opis osobowości i charakteru                                                                |
| `trivia`           | `text`                                           | Dodatkowe fakty i ciekawostki o postaci                                                     |
| `origin`           | `string`                                         | Miejsce lub kraina pochodzenia                                                              |
| `level`            | `integer`                                        | Poziom postaci — wartość liczbowa bez górnego limitu, startuje od 1                         |
| `pd_total`         | `integer`                                        | Łączne PD zdobyte przez postać (nigdy nie maleje)                                           |
| `pd_available`     | `integer`                                        | PD dostępne do wydania (`pd_total` minus wydane)                                            |
| `magic`            | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `Magic`                                           |
| `spells`           | `any[]`                                          | Tymczasowe — docelowo relacja poprzez `Magic → Spell`                                       |
| `skills`           | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `Skill`                                           |
| `items`            | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `Item`                                            |
| `familiars`        | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `Familiar`                                        |
| `professions`      | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `Profession`                                      |
| `combat_styles`    | `any[]`                                          | Tymczasowe — docelowo relacja M:M z encją `CombatStyle`                                     |
| `created_at`       | `timestamp`                                      | Data utworzenia karty                                                                       |
| `updated_at`       | `timestamp`                                      | Data ostatniej modyfikacji                                                                  |

`signature` i pola typu `text` są pisane w [BBCode](../content-format.md), także z [ukrytą treścią](../content-format.md#ukryta-treść).

**Relacje:**

- `user` → `User` (N:1)
- `role` → `Role` (N:1)
- `guild` → `Guild` (N:1, nullable)
- `titles` → `Title[]` (M:M) — postać może mieć wiele tytułów

## Pierwsza postać

Przy rejestracji podaje się nazwę pierwszej postaci (`first_name`). Powstaje postać gracza w stanie `draft` i staje się aktywna — po [potwierdzeniu adresu](user.md#potwierdzenie-adresu-i-hasło) i zalogowaniu można nią od razu pisać poza fabułą.

## Profil służbowy

Postać z rolą `game_master`, `moderator` lub `admin`:

- ma tylko nazwę, avatar i sygnaturę — bez karty, PD i zatwierdzania (od razu `approved`),
- zakłada ją i nadaje jej rolę Administrator (`character.role.assign`),
- nie służy do grania.

## Cykl życia karty postaci

```
draft → pending → approved
              ↘ rejected → (gracz poprawia) → pending
```

- `draft` — karta w trakcie tworzenia, widoczna tylko wtedy, gdy ta postać jest aktywna
- `pending` — złożona do zatwierdzenia, widoczna dla Moderatora i Admina (oni ją zatwierdzają lub odrzucają)
- `approved` — zatwierdzona, publicznie widoczna
- `rejected` — odrzucona z powodem, gracz może ją poprawić i ponownie złożyć

Przy postach niezatwierdzonej postaci widać jej nazwę, avatar i sygnaturę; sama karta pozostaje ukryta.

Gracz sam wybiera gildię i pozostałe elementy karty, ale **obowiązują one dopiero po zatwierdzeniu** przez Moderatora lub Administratora. Przykład: gildia wpisana w niezatwierdzonej karcie nie daje dostępu do jej ukrytych lokacji.

## Edycja zatwierdzonej karty

Status `pending` dotyczy tylko wejścia do gry — edycja zatwierdzonej karty go nie przywraca, karta pozostaje `approved`.

- **Gracz sam zmienia:** `appearance`, `personality`, `backstory`, `trivia`, `avatar`, `signature`. Sam też rozwija postać: wydaje PD na magię, zaklęcia i umiejętności oraz przydziela statystyki.
- **Tylko obsługa zmienia:** `first_name`, `last_name`, `guild_id`, `guild_title`, `birth_date`, `origin`.
- Moderator może edytować w cudzej karcie dane podstawowe (w tym gildię) i historię, Administrator — wszystko. Dotyczy to także postaci z własnego konta.

**Powiązane:** [User](user.md) · [Guild](guild.md) · [Title](title.md) · [Magic](magic.md) · [Spell](spell.md) · [Skill](skill.md) · [Item](item.md) · [Profession](profession.md) · [Macierz uprawnień](../permissions/matrix.md)
