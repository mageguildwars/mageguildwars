# Effect

Bonus, który posiadana rzecz daje postaci. Jeden rekord = jeden bonus. [Magia](magic.md) nie daje bonusów — dają je jej zaklęcia.

> Dokładnie jedno z pól `owner_*` jest wypełnione — pozostałe są `null`.

| Pole                          | Typ                             | Opis                                                            |
| ----------------------------- | ------------------------------- | --------------------------------------------------------------- |
| `id`                          | `uuid`                          | Klucz główny                                                    |
| `owner_spell_id`              | `FK → Spell \| null`            | Bonus zaklęcia, niezależny od rangi                             |
| `owner_spell_rank_id`         | `FK → SpellRank \| null`        | Bonus rangi zaklęcia                                            |
| `owner_skill_id`              | `FK → Skill \| null`            | Bonus umiejętności, niezależny od rangi                         |
| `owner_skill_rank_id`         | `FK → SkillRank \| null`        | Bonus rangi umiejętności                                        |
| `owner_item_id`               | `FK → Item \| null`             | Bonus przedmiotu                                                |
| `owner_profession_id`         | `FK → Profession \| null`       | Bonus profesji, niezależny od poziomu                           |
| `owner_profession_level_id`   | `FK → ProfessionLevel \| null`  | Bonus poziomu profesji                                          |
| `owner_combat_style_id`       | `FK → CombatStyle \| null`      | Bonus stylu walki, niezależny od poziomu                        |
| `owner_combat_style_level_id` | `FK → CombatStyleLevel \| null` | Bonus poziomu stylu walki                                       |
| `type`                        | `string`                        | Typ bonusu — klucz z tabeli poniżej                             |
| `stat`                        | `enum \| null`                  | [Statystyka](stats.md#statystyki), której dotyczy               |
| `value`                       | `integer \| null`               | Wartość; ujemna oznacza karę                                    |
| `text`                        | `string \| null`                | Opis bonusu (tylko `custom`)                                    |
| `condition_text`              | `string \| null`                | Kiedy bonus działa; `null` = [zawsze](#bonus-stały-i-warunkowy) |

**Typy bonusów:**

| `type`           | Znaczenie                          | Wypełnione pola | Przykład                     |
| ---------------- | ---------------------------------- | --------------- | ---------------------------- |
| `stat.rank`      | Zmiana statystyki o liczbę rang    | `stat`, `value` | Szybkość +1 ranga            |
| `energy.flat`    | Zmiana Energii Magicznej o liczbę  | `value`         | +50 energii                  |
| `energy.percent` | Zmiana Energii Magicznej o procent | `value`         | +10% energii                 |
| `custom`         | Własny opis, bez wpływu na liczby  | `text`          | Widzi w całkowitej ciemności |

Nowy typ dodaje się tak samo jak [typ warunku](condition.md#nowy-typ-warunku) — w rejestrze w kodzie.

## Bonus stały i warunkowy

- **Stały** (`condition_text` = `null`) — wliczamy go do statystyk i energii ([kolejność liczenia](stats.md#energia-magiczna)).
- **Warunkowy** (`condition_text` wypełnione) — karta pokazuje go osobno, obok wartości podstawowej, np. „Energia 210 · +50, gdy walczysz nocą”. System nie sprawdza, czy warunek zaszedł, i nie zmienia sum — pilnują tego gracz i Mistrz Gry.

`condition_text` opisuje, **kiedy działa bonus**. Wymagania **zakupu** to [Condition](condition.md).

## Które bonusy działają

Bonusy ogólne posiadanej rzeczy oraz bonusy jej **aktualnej** rangi lub poziomu. Bonusy niższych rang i poziomów się nie sumują — wyższa ranga zastępuje niższą. Kilka sztuk tego samego przedmiotu daje bonus raz.

**Powiązane:** [Condition](condition.md) · [Statystyki](stats.md) · [Posiadane rzeczy](character-content.md) · [Wzorzec owner_*](README.md#wzorzec-właściciela-owner_)
