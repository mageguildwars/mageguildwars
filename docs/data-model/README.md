# Model danych — indeks encji

Każda encja ma osobny plik; sub-modele (poziomy) są opisane w pliku encji nadrzędnej. Czytaj tylko pliki potrzebne do zadania.

| Encja                                                                                                                | Plik                                         | Powiązanie                                       | Status                    |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------ | ------------------------- |
| `User`                                                                                                               | [user.md](user.md)                           | Character 1:N                                    | ✅                        |
| `Session`, `EmailToken`                                                                                              | [auth.md](auth.md)                           | User N:1                                         | ✅                        |
| `Character`                                                                                                          | [character.md](character.md)                 | User N:1, Guild N:1, Role N:1                    | ✅                        |
| `Title` + `CharacterTitle`                                                                                           | [title.md](title.md)                         | Character M:M                                    | ✅                        |
| `CharacterStat`                                                                                                      | [stats.md](stats.md)                         | Character N:1                                    | ✅                        |
| `PdTransaction`                                                                                                      | [pd.md](pd.md)                               | Character N:1                                    | ✅                        |
| `CharacterMagic`, `CharacterSpell`, `CharacterSkill`, `CharacterItem`, `CharacterProfession`, `CharacterCombatStyle` | [character-content.md](character-content.md) | Character M:M z treściami gry                    | ✅                        |
| `Magic`                                                                                                              | [magic.md](magic.md)                         | Character M:M                                    | ✅                        |
| `Spell` + `SpellRank`                                                                                                | [spell.md](spell.md)                         | Magic N:1, Character M:M                         | ✅                        |
| `Skill` + `SkillRank`                                                                                                | [skill.md](skill.md)                         | Character M:M, ProfessionLevel M:M               | ✅                        |
| `Item`                                                                                                               | [item.md](item.md)                           | Character M:M                                    | ✅                        |
| `Profession` + `ProfessionLevel`, `ProfessionLevelSkill`                                                             | [profession.md](profession.md)               | Character M:M                                    | ✅                        |
| `CombatStyle` + `CombatStyleLevel`                                                                                   | [combat-style.md](combat-style.md)           | Character M:M                                    | ✅                        |
| `Condition`                                                                                                          | [condition.md](condition.md)                 | Magic/Spell/Skill/Item/Profession/CombatStyle    | ✅                        |
| `Effect`                                                                                                             | [effect.md](effect.md)                       | Spell/Skill/Item/Profession/CombatStyle          | ✅                        |
| `Role`, `Permission`, `RolePermission`, `UserRestriction`                                                            | [permission.md](permission.md)               | Character N:1 (Role), User 1:N (UserRestriction) | ✅                        |
| `Guild`                                                                                                              | [guild.md](guild.md)                         | Character N:1                                    | ✅                        |
| `Category`, `Section`, `Thread`, `Post`                                                                              | [forum.md](forum.md)                         | Thread N:1 Guild, Post N:1 Character             | ✅                        |
| `SectionRolePermission`, `ThreadRead`                                                                                | [forum.md](forum.md)                         | Section M:M Role, User M:M Thread                | ✅                        |
| `ThreadSubscription`, `Notification`                                                                                 | [notification.md](notification.md)           | User M:M Thread                                  | ✅                        |
| `Quest`, `QuestParticipant`                                                                                          | [quest.md](quest.md)                         | Thread N:1, Character M:M                        | ✅                        |
| `Creature`                                                                                                           | [creature.md](creature.md)                   | —                                                | ✅                        |
| `WorldState`                                                                                                         | [world.md](world.md)                         | —                                                | ✅                        |
| `Familiar`                                                                                                           | —                                            | Character M:M                                    | do rozwinięcia (Chowańce) |

## Wzorzec właściciela (`owner_*`)

`Condition` i `Effect` nie mają jednego polimorficznego klucza — mają zestaw nullable FK `owner_*`, po jednym na każdy typ właściciela. Reguła: **dokładnie jedno pole `owner_*` jest wypełnione**, pozostałe są `null`. W bazie egzekwowane ograniczeniem `CHECK` (patrz [architecture.md](../architecture.md)).

- `Condition` — właściciele: Magic, Spell, SpellRank, Skill, SkillRank, Item, Profession, ProfessionLevel, CombatStyle, CombatStyleLevel.
- `Effect` — właściciele: ci sami oprócz Magic (magia nie daje bonusów).

## Wspólne konwencje encji treści gry

- `Magic`, `Spell`, `Skill` i `Item` może [zgłosić gracz](#zgłaszanie-i-zatwierdzanie-treści). `Profession` i `CombatStyle` tworzy wyłącznie Administrator.
- Zaklęcia, umiejętności i statystyki mają [rangi](stats.md#rangi) E–S+, profesje i style walki — poziomy I–V
- Wymagania ustawiane przy treści to **wyłącznie** [Condition](condition.md) — bez pól typu `required_rank`.
- Pola typu `text` są pisane w [BBCode](../content-format.md).
- Pola `images: string[]` są zawsze opcjonalne (pusta tablica dozwolona). Trzymane bezpośrednio przy encji (PostgreSQL `text[]`), bez osobnej tabeli obrazków.

## Zgłaszanie i zatwierdzanie treści

Dotyczy `Magic`, `Spell`, `Skill` i `Item`. Wspólne pola:

| Pole               | Typ                                              | Opis                                                                           |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `created_by`       | `FK → Character \| null`                         | Autor zgłoszenia; `null` = treść systemowa                                     |
| `is_public`        | `boolean`                                        | Czy po zatwierdzeniu mogą ją kupić wszyscy (`true`), czy tylko autor (`false`) |
| `status`           | `enum: draft \| pending \| approved \| rejected` | Stan zgłoszenia                                                                |
| `rejection_reason` | `string \| null`                                 | Powód odrzucenia                                                               |
| `reviewed_by`      | `FK → User \| null`                              | Kto ostatnio zatwierdził lub odrzucił                                          |
| `reviewed_at`      | `timestamp \| null`                              | Kiedy                                                                          |

- Zatwierdzenie jest jedno: `draft` → `pending` → `approved` albo `rejected`. Autor edytuje w `draft` i `rejected`, a `pending` może wycofać.
- Zgłasza postać gracza (`game.propose`) z [zatwierdzoną historią](character.md#cykl-życia-karty-postaci) (`story_approved`, `approved`), żeby mogła kupić własną magię jeszcze przed wejściem do gry. Zatwierdza Moderator lub Administrator (`game.review`): może poprawić treść, ustala `pd_cost` magii i przedmiotu oraz może zmienić koszt energii zaklęcia.
- Treść zgłoszoną przez postać z własnego konta zatwierdza tylko Administrator ([ograniczenia](../permissions/model.md#ograniczenia-poza-macierzą)).
- Zaklęcie lub umiejętność z wysoką rangą startową powinny mieć [wymagania](condition.md), np. sumę energii albo rangę statystyki. Sama cena ich nie ogranicza: zaklęcie startujące od S kosztuje 30 PD, czyli mniej, niż nowa postać może dostać na start.
- Katalog zatwierdzonych treści publicznych, także profesji i stylów walki, widzą zalogowani (`game.view`). Goście go nie widzą.
- Kupić można tylko treść `approved`. Zatwierdzenie nie daje jej autorowi — on też [płaci PD](pd.md#zakup).
- Treść w `draft` widzi tylko autor, a w `pending` i `rejected` także osoby z `game.review`. Zatwierdzoną prywatną (`is_public = false`) widzą autor, osoby z `game.review` i osoby z `character.view.private.other`, bo oglądają ją na karcie autora.
- Treści systemowe tworzy Administrator (`game.manage`), od razu jako `approved`. Zatwierdzoną treść też zmienia tylko on.

## Obrazki

Dotyczy pól `images`, `image`, `avatar` i `crest`. Są dwie możliwości: podać **link** do obrazka z zewnątrz albo **wgrać plik** na serwer. W obu przypadkach w polu zapisujemy adres obrazka: pełny adres linku albo ścieżkę wgranego pliku (`/files/<nazwa>`) bez domeny, więc zmiana adresu API nie psuje obrazków.

Wymiary są dowolne; avatar wyświetlamy w ramce 200×300, przycinając nadmiar.

Zasady wgrywania (linków zewnętrznych nie dotyczą):

- Formaty JPG, PNG i WebP, maksymalnie 200 KB. Typ sprawdzamy po zawartości pliku, nie po rozszerzeniu.
- Wgrać plik może ten, kto może edytować dane pole.
- Plik jest wysyłany razem z zapisem formularza i dostaje unikalną nazwę. Gdy formularz zawiera i plik, i link, liczy się plik.
- Przy edycji brak pliku i linku zostawia obecny obrazek.
- Wgrany plik należy do jednego miejsca — pole na link nie przyjmuje adresów wgranych plików.
- Przy podmianie albo usunięciu obrazka lub całej encji API usuwa wgrany plik. Linków zewnętrznych nie rusza. Wyjątek: avatar [usuniętej postaci](character.md#usuwanie-postaci) zostaje.

Gdzie leżą pliki: [architektura](../architecture.md#pliki-wgrywane-przez-użytkowników).

**Powiązane:** [Format treści](../content-format.md) · [Macierz uprawnień](../permissions/matrix.md) · [Architektura](../architecture.md)
