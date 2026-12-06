# Condition

Elastyczny model wymagań zastępujący sztywny `Requirement`. Jeden rekord = jedna reguła warunkowa. Właściciel wskazywany przez nullable FK. Operator i wartość zależą od wybranego `attribute_type`.

> Dokładnie jedno z pól `owner_*` jest wypełnione — pozostałe są `null`.

| Pole                        | Typ                                  | Opis                                                     |
| --------------------------- | ------------------------------------ | -------------------------------------------------------- |
| `id`                        | `uuid`                               | Klucz główny                                             |
| `owner_spell_id`            | `FK → Spell \| null`                 | Wymaganie należy do zaklęcia                             |
| `owner_spell_level_id`      | `FK → SpellLevel \| null`            | Wymaganie należy do poziomu zaklęcia                     |
| `owner_skill_id`            | `FK → Skill \| null`                 | Wymaganie należy do umiejętności                         |
| `owner_skill_level_id`      | `FK → SkillLevel \| null`            | Wymaganie należy do poziomu umiejętności                 |
| `owner_item_id`             | `FK → Item \| null`                  | Wymaganie należy do przedmiotu                           |
| `owner_magic_id`            | `FK → Magic \| null`                 | Wymaganie należy do magii                                |
| `owner_magic_level_id`      | `FK → MagicLevel \| null`            | Wymaganie należy do poziomu magii                        |
| `owner_profession_id`       | `FK → Profession \| null`            | Wymaganie należy do profesji                             |
| `owner_profession_level_id` | `FK → ProfessionLevel \| null`       | Wymaganie należy do poziomu profesji                     |
| `attribute_type`            | `enum`                               | Typ atrybutu — patrz tabela poniżej                      |
| `attribute_label`           | `string \| null`                     | Własna nazwa atrybutu (tylko dla `custom`)               |
| `operator`                  | `enum: gte \| lte \| has \| not_has` | Operator porównania                                      |
| `value_number`              | `integer \| null`                    | Wartość liczbowa (np. wymagany poziom)                   |
| `value_ref_id`              | `uuid \| null`                       | Referencja do encji (magia, zaklęcie, umiejętność, itp.) |
| `value_custom`              | `string \| null`                     | Wartość tekstowa dla warunku własnego                    |

**Predefiniowane wartości `attribute_type`:**

| Wartość                | Opis                | Operator          | Wartość                     |
| ---------------------- | ------------------- | ----------------- | --------------------------- |
| `character.level`      | Poziom postaci      | `gte` / `lte`     | `value_number`              |
| `character.magic`      | Posiada magię       | `has` / `not_has` | `value_ref_id → Magic`      |
| `character.spell`      | Posiada zaklęcie    | `has` / `not_has` | `value_ref_id → Spell`      |
| `character.skill`      | Posiada umiejętność | `has` / `not_has` | `value_ref_id → Skill`      |
| `character.item`       | Posiada przedmiot   | `has` / `not_has` | `value_ref_id → Item`       |
| `character.title`      | Posiada tytuł       | `has` / `not_has` | `value_ref_id → Title`      |
| `character.profession` | Posiada profesję    | `has` / `not_has` | `value_ref_id → Profession` |
| `character.pd`         | Ilość dostępnych PD | `gte` / `lte`     | `value_number`              |
| `custom`               | Własny warunek      | `has` / `not_has` | `value_custom`              |

**Zasada:** `Condition` jest **jedynym** sposobem wyrażania wymagań. Encje nie mają osobnych pól typu `required_level` — wymagany poziom postaci to `attribute_type = character.level`, `operator = gte`, `value_number = N`.

**Uwaga projektowa — UI Rule Builder:**
Formularz wymagań działa jako dynamiczna lista reguł (wzorzec Rule Builder). Każdy wiersz to jeden rekord `Condition`. Bez grupowania AND/OR — prosta lista warunków, które wszystkie muszą być spełnione. Po wyborze `attribute_type` pole wartości zmienia się dynamicznie (liczba / dropdown encji / tekst własny).

**Powiązane:** [Effect](effect.md) · [Spell](spell.md) · [Skill](skill.md) · [Item](item.md) · [Magic](magic.md) · [Profession](profession.md) · [Wzorzec owner_*](README.md#wzorzec-właściciela-owner_)
