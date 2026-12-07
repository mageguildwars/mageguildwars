# Character

Encja reprezentująca **grywalną postać** przypisaną do konta użytkownika. Jeden user może posiadać wiele postaci. Zawiera wszystkie dane fabularne i jest głównym bytem rozgrywki PBF.

| Pole               | Typ                                              | Opis                                                                                        |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `id`               | `uuid`                                           | Klucz główny                                                                                |
| `user_id`          | `FK → User`                                      | Właściciel postaci                                                                          |
| `guild_id`         | `FK → Guild \| null`                             | Gildia postaci (nullable — postać może być bezgildyjna). Przynależność czysto fabularna     |
| `guild_title`      | `string \| null`                                 | Ranga postaci w gildii (np. "Zastępca Mistrza"). Dokładnie jedna na postać. Wyłącznie napis |
| `status`           | `enum: draft \| pending \| approved \| rejected` | Stan karty postaci w procesie zatwierdzania                                                 |
| `rejection_reason` | `string \| null`                                 | Powód odrzucenia KP przez Moderatora/Admina                                                 |
| `first_name`       | `string`                                         | Imię postaci                                                                                |
| `last_name`        | `string`                                         | Nazwisko postaci                                                                            |
| `birth_date`       | `string`                                         | Data urodzenia w dowolnym formacie (elastyczność dla świata fantasy)                        |
| `avatar`           | `string`                                         | URL avatara postaci                                                                         |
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

**Relacje:**

- `user` → `User` (N:1)
- `guild` → `Guild` (N:1, nullable)
- `titles` → `Title[]` (M:M) — postać może mieć wiele tytułów

## Cykl życia karty postaci

```
draft → pending → approved
              ↘ rejected → (gracz poprawia) → pending
```

- `draft` — karta w trakcie tworzenia, widoczna tylko dla właściciela
- `pending` — złożona do zatwierdzenia, widoczna dla Moderatora i Admina (oni ją zatwierdzają lub odrzucają)
- `approved` — zatwierdzona, publicznie widoczna
- `rejected` — odrzucona z powodem, gracz może ją poprawić i ponownie złożyć

Gracz sam wybiera gildię i pozostałe elementy karty, ale **obowiązują one dopiero po zatwierdzeniu** przez Moderatora lub Administratora. Przykład: gildia wpisana w niezatwierdzonej karcie nie daje dostępu do jej ukrytych lokacji.

**Powiązane:** [User](user.md) · [Guild](guild.md) · [Title](title.md) · [Magic](magic.md) · [Spell](spell.md) · [Skill](skill.md) · [Item](item.md) · [Profession](profession.md) · [Macierz uprawnień](../permissions/matrix.md)
