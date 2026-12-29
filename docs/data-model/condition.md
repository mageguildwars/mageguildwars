# Condition

Wymaganie do zakupu treści gry. Jeden rekord = jedna reguła. Wszystkie reguły właściciela muszą być spełnione — bez grupowania AND/OR.

Każda reguła znaczy **„co najmniej”**: ranga lub liczba postaci musi być równa podanej albo wyższa. Operatorów nie ma.

> Dokładnie jedno z pól `owner_*` jest wypełnione — pozostałe są `null`.

| Pole                          | Typ                             | Opis                                              |
| ----------------------------- | ------------------------------- | ------------------------------------------------- |
| `id`                          | `uuid`                          | Klucz główny                                      |
| `owner_magic_id`              | `FK → Magic \| null`            | Wymaganie magii                                   |
| `owner_spell_id`              | `FK → Spell \| null`            | Wymaganie zaklęcia (każdej jego rangi)            |
| `owner_spell_rank_id`         | `FK → SpellRank \| null`        | Wymaganie rangi zaklęcia                          |
| `owner_skill_id`              | `FK → Skill \| null`            | Wymaganie umiejętności (każdej jej rangi)         |
| `owner_skill_rank_id`         | `FK → SkillRank \| null`        | Wymaganie rangi umiejętności                      |
| `owner_item_id`               | `FK → Item \| null`             | Wymaganie przedmiotu                              |
| `owner_profession_id`         | `FK → Profession \| null`       | Wymaganie profesji (każdego jej poziomu)          |
| `owner_profession_level_id`   | `FK → ProfessionLevel \| null`  | Wymaganie poziomu profesji                        |
| `owner_combat_style_id`       | `FK → CombatStyle \| null`      | Wymaganie stylu walki (każdego jego poziomu)      |
| `owner_combat_style_level_id` | `FK → CombatStyleLevel \| null` | Wymaganie poziomu stylu walki                     |
| `type`                        | `string`                        | Typ warunku — klucz z tabeli poniżej              |
| `stat`                        | `enum \| null`                  | [Statystyka](stats.md#statystyki), której dotyczy |
| `target_id`                   | `uuid \| null`                  | Wymagane zaklęcie lub umiejętność                 |
| `min_rank`                    | `enum: E … S+ \| null`          | Minimalna ranga                                   |
| `min_number`                  | `integer \| null`               | Minimalna liczba                                  |

**Typy warunków:**

| `type`         | Znaczenie                | Wypełnione pola         | Przykład           |
| -------------- | ------------------------ | ----------------------- | ------------------ |
| `stat.rank`    | Ranga statystyki         | `stat`, `min_rank`      | Siła co najmniej B |
| `spell.rank`   | Ranga innego zaklęcia    | `target_id`, `min_rank` | Ściana Ognia od C  |
| `skill.rank`   | Ranga innej umiejętności | `target_id`, `min_rank` | Skradanie od D     |
| `energy.total` | Suma Energii Magicznej   | `min_number`            | Co najmniej 200    |

## Zasady

- Sprawdzamy je przy zakupie. Późniejsza utrata warunku niczego postaci nie odbiera.
- Statystyki i energię liczymy ze **stałymi** [bonusami](effect.md#bonus-stały-i-warunkowy). Bonusy warunkowe i wzmocnienie [Arkaną](stats.md#arkana) się nie liczą.
- `Condition` to jedyne miejsce na wymagania **ustawiane przy treści**. Poprzednia ranga, magia zaklęcia i poziom profesji umiejętności wynikają z modelu — sprawdza je [zakup](pd.md#zakup).
- Każdy warunek musi umieć sprawdzić system. Warunku opisowego nie ma.

## Nowy typ warunku

Typy są w **rejestrze w kodzie**: klucz, wymagane pola, funkcja sprawdzająca i etykieta. Dlatego `type` jest w bazie tekstem, a API odrzuca klucze spoza rejestru. Nowy typ to nowy wpis w rejestrze i wiersz w tabeli powyżej; nowa kolumna jest potrzebna tylko wtedy, gdy nie wystarczą istniejące.

**UI:** dynamiczna lista reguł (Rule Builder) — po wyborze typu wiersz pokazuje jego pola.

**Powiązane:** [Effect](effect.md) · [Statystyki](stats.md) · [PD](pd.md) · [Wzorzec owner_*](README.md#wzorzec-właściciela-owner_)
