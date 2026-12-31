# Role, Permission, RolePermission, UserRestriction

Encje systemu uprawnień. Zasady działania: [model.md](../permissions/model.md).

| Encja             | Czym jest                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `Permission`      | Słownik pojedynczych akcji możliwych w systemie (np. `character.edit.basic.own`). Nie należy do nikogo. |
| `Role`            | Nazwany zestaw uprawnień. Każda postać ma dokładnie jedną rolę.                                         |
| `RolePermission`  | Tabela łącząca rolę z uprawnieniami — jej zawartość to [macierz uprawnień](../permissions/matrix.md).   |
| `UserRestriction` | Blokada konta: odbiera jedno uprawnienie Gracza wszystkim postaciom tego konta.                         |

## Role

| Pole   | Typ                 | Opis                                                                    |
| ------ | ------------------- | ----------------------------------------------------------------------- |
| `id`   | `uuid`              | Klucz główny                                                            |
| `key`  | `string` (unikalny) | Identyfikator techniczny: `player`, `game_master`, `moderator`, `admin` |
| `name` | `string`            | Wyświetlana nazwa (np. "Mistrz Gry")                                    |

**Relacje:**

- `characters` → `Character[]` (1:N)
- `permissions` → `Permission[]` (M:M przez `RolePermission`)

## Permission

| Pole          | Typ                 | Opis                                               |
| ------------- | ------------------- | -------------------------------------------------- |
| `id`          | `uuid`              | Klucz główny                                       |
| `key`         | `string` (unikalny) | Klucz uprawnienia (np. `character.edit.basic.own`) |
| `description` | `string`            | Opis uprawnienia                                   |

## RolePermission

| Pole            | Typ               | Opis                           |
| --------------- | ----------------- | ------------------------------ |
| `role_id`       | `FK → Role`       | Rola                           |
| `permission_id` | `FK → Permission` | Uprawnienie przypisane do roli |

Klucz główny złożony: (`role_id`, `permission_id`).

## UserRestriction

| Pole            | Typ               | Opis                                     |
| --------------- | ----------------- | ---------------------------------------- |
| `user_id`       | `FK → User`       | Zablokowane konto                        |
| `permission_id` | `FK → Permission` | Odebrane uprawnienie                     |
| `reason`        | `string`          | Powód blokady, widzi go właściciel konta |
| `created_by`    | `FK → User`       | Kto nałożył blokadę                      |
| `created_at`    | `timestamp`       | Kiedy                                    |

Klucz główny złożony: (`user_id`, `permission_id`). Ponowne nałożenie tej samej blokady zastępuje powód. Zdjęcie blokady usuwa wiersz — historii nie ma.

**Powiązane:** [User](user.md) · [Character](character.md) · [Model uprawnień](../permissions/model.md) · [Role](../permissions/roles.md) · [Macierz](../permissions/matrix.md)
