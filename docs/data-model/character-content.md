# Co posiada postać

Tabele łączące [postać](character.md) z tym, co ma. Nowa postać nie ma nic — wszystko kupuje za [PD](pd.md#zakup). Statystyki są osobno: [CharacterStat](stats.md#characterstat).

| Encja                  | Łączy z                        | Dodatkowe pole                           |
| ---------------------- | ------------------------------ | ---------------------------------------- |
| `CharacterMagic`       | [Magic](magic.md)              | —                                        |
| `CharacterSpell`       | [Spell](spell.md)              | `rank` — posiadana ranga                 |
| `CharacterSkill`       | [Skill](skill.md)              | `rank` — posiadana ranga                 |
| `CharacterItem`        | [Item](item.md)                | `quantity` — liczba sztuk, co najmniej 1 |
| `CharacterProfession`  | [Profession](profession.md)    | `level_number` — posiadany poziom        |
| `CharacterCombatStyle` | [CombatStyle](combat-style.md) | `level_number` — posiadany poziom        |

Pola wspólne dla wszystkich:

| Pole           | Typ              | Opis                                                  |
| -------------- | ---------------- | ----------------------------------------------------- |
| `character_id` | `FK → Character` | Postać                                                |
| `<encja>_id`   | `FK`             | Posiadana rzecz, np. `spell_id`                       |
| `created_at`   | `timestamp`      | Data zdobycia                                         |
| `updated_at`   | `timestamp`      | Data ostatniej zmiany rangi, poziomu lub liczby sztuk |

Klucz główny złożony: (`character_id`, `<encja>_id`). `rank` to E–S+; rangi X się nie posiada ([Arkana](stats.md#arkana)). Odebranie ostatniej sztuki przedmiotu usuwa wiersz.

Zapłacone PD, poprzednie rangi i osoba wykonująca zmianę są w [historii PD](pd.md#pdtransaction) — tu ich nie powtarzamy.

## Na karcie

Wszystko to należy do [części prywatnej](character.md#część-publiczna-i-prywatna) karty. Lista pokazuje tylko nazwę oraz rangę, poziom lub liczbę sztuk, np. „Ściana Ognia · S → S+”, „Kowal · III”, „Eliksir · 3 szt.”. Opis, koszty i bonusy są w szczegółach danej rzeczy.

**Powiązane:** [Character](character.md) · [PD](pd.md) · [Statystyki](stats.md)
