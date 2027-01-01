# Title

Encja reprezentująca **tytuł** przyznawany postaci. Tytuł jest **wyłącznie napisem** — nie nadaje uprawnień ani funkcji systemowych i nie jest [wymaganiem](condition.md) do niczego w grze. Jedna postać może mieć wiele tytułów.

| Pole          | Typ         | Opis                                                                                                 |
| ------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `id`          | `uuid`      | Klucz główny                                                                                         |
| `name`        | `string`    | Wyświetlana nazwa tytułu (np. "Mag S-Klasy"), 2–60 znaków, unikalna bez rozróżniania wielkości liter |
| `description` | `string`    | Za co jest przyznawany; wymagany, do 300 znaków zwykłego tekstu                                      |
| `created_at`  | `timestamp` | Data utworzenia                                                                                      |

**Relacje:**

- `characters` → `Character[]` (M:M przez `CharacterTitle`) — postacie posiadające ten tytuł

## CharacterTitle

Tabela łącząca postać z tytułem.

| Pole           | Typ              | Opis               |
| -------------- | ---------------- | ------------------ |
| `character_id` | `FK → Character` | Postać             |
| `title_id`     | `FK → Title`     | Tytuł              |
| `assigned_at`  | `timestamp`      | Data przyznania    |
| `assigned_by`  | `FK → User`      | Kto przyznał tytuł |

Kluczem jest para `character_id` i `title_id`, więc postać ma dany tytuł najwyżej raz.

## Zasady

- Tytuły tworzy, zmienia, przyznaje, odbiera i usuwa tylko Administrator (`title.manage`). Nadaje się je na stronie tytułu.
- Tytuł może dostać tylko zatwierdzona postać gracza. Szkic i [profil służbowy](character.md#profil-służbowy) nie mają publicznej karty, na której byłoby go widać.
- Tytuły widać na [publicznej części karty](character.md#część-publiczna-i-prywatna), od najdawniej nadanego. Kliknięcie tytułu pokazuje jego opis.
- Usunąć można także nadany tytuł: znika wtedy z kart wszystkich postaci. Tej operacji nie da się cofnąć.
- [Usunięta postać](character.md#usuwanie-postaci) nie liczy się jako posiadacz tytułu.

**Przykłady:** Mag S-Klasy · Magnat Krawędzi 2026 · Bohater Fiore

**Powiązane:** [Character](character.md) · [Condition](condition.md)
