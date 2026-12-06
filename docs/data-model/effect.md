# Effect

Elastyczny model bonusów i efektów nadawanych przez encje gry (profesje, poziomy profesji, zaklęcia, umiejętności, przedmioty). Jeden rekord = jeden efekt. Analogiczna struktura właściciela jak w `Condition`. Magia i jej poziomy nie nadają bonusów — mogą być natomiast bonusem docelowym (np. `magic.unlock`).

> Dokładnie jedno z pól `owner_*` jest wypełnione — pozostałe są `null`.

| Pole                        | Typ                                                      | Opis                                                     |
| --------------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| `id`                        | `uuid`                                                   | Klucz główny                                             |
| `owner_spell_id`            | `FK → Spell \| null`                                     | Efekt należy do zaklęcia                                 |
| `owner_spell_level_id`      | `FK → SpellLevel \| null`                                | Efekt należy do poziomu zaklęcia                         |
| `owner_skill_id`            | `FK → Skill \| null`                                     | Efekt należy do umiejętności                             |
| `owner_skill_level_id`      | `FK → SkillLevel \| null`                                | Efekt należy do poziomu umiejętności                     |
| `owner_item_id`             | `FK → Item \| null`                                      | Efekt należy do przedmiotu                               |
| `owner_profession_id`       | `FK → Profession \| null`                                | Efekt należy do profesji                                 |
| `owner_profession_level_id` | `FK → ProfessionLevel \| null`                           | Efekt należy do poziomu profesji                         |
| `attribute_type`            | `enum`                                                   | Typ efektu — patrz tabela poniżej                        |
| `attribute_label`           | `string \| null`                                         | Własna nazwa efektu (tylko dla `custom`)                 |
| `operator`                  | `enum: add \| subtract \| multiply \| percent \| unlock` | Operator efektu                                          |
| `value_number`              | `integer \| null`                                        | Wartość liczbowa (np. +10 do statystyki)                 |
| `value_ref_id`              | `uuid \| null`                                           | Referencja do encji (np. odblokowana umiejętność, magia) |
| `value_custom`              | `string \| null`                                         | Opis własnego efektu                                     |

**Predefiniowane wartości `attribute_type`:**

| Wartość        | Opis                | Operator                                    | Wartość                                          |
| -------------- | ------------------- | ------------------------------------------- | ------------------------------------------------ |
| `stat`         | Bonus do statystyki | `add` / `subtract` / `multiply` / `percent` | `value_number` + nazwa statu w `attribute_label` |
| `skill.free`   | Darmowa umiejętność | `unlock`                                    | `value_ref_id → Skill`                           |
| `magic.unlock` | Odblokowanie magii  | `unlock`                                    | `value_ref_id → Magic`                           |
| `pd.discount`  | Zniżka na koszt PD  | `subtract` / `percent`                      | `value_number`                                   |
| `custom`       | Własny efekt        | dowolny                                     | `value_custom`                                   |

**Powiązane:** [Condition](condition.md) · [Spell](spell.md) · [Skill](skill.md) · [Item](item.md) · [Profession](profession.md) · [Magic](magic.md) · [Wzorzec owner_*](README.md#wzorzec-właściciela-owner_)
