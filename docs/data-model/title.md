# Title

Encja reprezentująca **tytuł** przyznawany postaci. Tytuł jest **wyłącznie napisem** — nie nadaje uprawnień ani funkcji systemowych i nie jest [wymaganiem](condition.md) do niczego w grze. Jedna postać może mieć wiele tytułów.

| Pole          | Typ         | Opis                                         |
| ------------- | ----------- | -------------------------------------------- |
| `id`          | `uuid`      | Klucz główny                                 |
| `name`        | `string`    | Wyświetlana nazwa tytułu (np. "Mag S-Klasy") |
| `description` | `string`    | Opis tytułu                                  |
| `created_at`  | `timestamp` | Data utworzenia                              |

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

Tytuły tworzy, przyznaje i odbiera tylko Administrator (`title.manage`).

**Przykłady:** Mag S-Klasy · Magnat Krawędzi 2026 · Bohater Fiore

**Powiązane:** [Character](character.md) · [Condition](condition.md)
