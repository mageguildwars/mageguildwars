# Model danych — indeks encji

Każda encja ma osobny plik; sub-modele (poziomy) są opisane w pliku encji nadrzędnej. Czytaj tylko pliki potrzebne do zadania.

| Encja                                                     | Plik                           | Powiązanie                                       | Status                       |
| --------------------------------------------------------- | ------------------------------ | ------------------------------------------------ | ---------------------------- |
| `User`                                                    | [user.md](user.md)             | Character 1:N                                    | ✅                           |
| `Character`                                               | [character.md](character.md)   | User N:1, Guild N:1, Role N:1                    | ✅                           |
| `Title` + `CharacterTitle`                                | [title.md](title.md)           | Character M:M                                    | ✅                           |
| `Magic` + `MagicLevel`                                    | [magic.md](magic.md)           | Character M:M                                    | ✅                           |
| `Spell` + `SpellLevel`                                    | [spell.md](spell.md)           | MagicLevel 1:N                                   | ✅                           |
| `Skill` + `SkillLevel`                                    | [skill.md](skill.md)           | Character M:M                                    | ✅                           |
| `Item`                                                    | [item.md](item.md)             | Character M:M                                    | ✅                           |
| `Profession` + `ProfessionLevel`                          | [profession.md](profession.md) | Character M:M                                    | ✅                           |
| `Condition`                                               | [condition.md](condition.md)   | Spell/Skill/Item/Magic/Profession                | ✅                           |
| `Effect`                                                  | [effect.md](effect.md)         | Spell/Skill/Item/Profession                      | ✅                           |
| `Role`, `Permission`, `RolePermission`, `UserRestriction` | [permission.md](permission.md) | Character N:1 (Role), User 1:N (UserRestriction) | ✅                           |
| `Guild`                                                   | [guild.md](guild.md)           | Character N:1                                    | szkic — ustalenia bez pól    |
| `Category`, `Section`, `Thread`, `Post`                   | [forum.md](forum.md)           | Thread N:1 Guild, Post N:1 Character             | ✅                           |
| `Familiar`                                                | —                              | Character M:M                                    | do rozwinięcia (Chowańce)    |
| `CombatStyle`                                             | —                              | Character M:M                                    | do rozwinięcia (Style walki) |

## Wzorzec właściciela (`owner_*`)

`Condition` i `Effect` nie mają jednego polimorficznego klucza — mają zestaw nullable FK `owner_*`, po jednym na każdy typ właściciela. Reguła: **dokładnie jedno pole `owner_*` jest wypełnione**, pozostałe są `null`. W bazie egzekwowane ograniczeniem `CHECK` (patrz [architecture.md](../architecture.md)).

- `Condition` — właściciele: Spell, SpellLevel, Skill, SkillLevel, Item, Magic, MagicLevel, Profession, ProfessionLevel.
- `Effect` — właściciele: Spell, SpellLevel, Skill, SkillLevel, Item, Profession, ProfessionLevel (magia nie nadaje bonusów).

## Wspólne konwencje encji treści gry

- `Spell`, `Skill`, `Item`, `Magic` mają `created_by` (`FK → Character | null`, null = systemowe) oraz `is_public`. `Profession` tworzy wyłącznie Administrator.
- Wymagania wyrażane są **wyłącznie** przez [Condition](condition.md) — bez pól typu `required_level`.
- Pola `images: string[]` są zawsze opcjonalne (pusta tablica dozwolona). Sposób przechowywania — patrz [open-questions.md](../open-questions.md).
