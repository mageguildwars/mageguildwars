# Role, Permission, RolePermission, UserPermission

Encje systemu uprawnień. Zasady działania: [model.md](../permissions/model.md).

| Encja            | Czym jest                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `Permission`     | Słownik pojedynczych akcji możliwych w systemie (np. `character.edit.basic.own`). Nie należy do nikogo. |
| `Role`           | Nazwany zestaw uprawnień. Każdy użytkownik ma dokładnie jedną rolę.                                     |
| `RolePermission` | Tabela łącząca rolę z uprawnieniami — jej zawartość to [macierz uprawnień](../permissions/matrix.md).   |
| `UserPermission` | Wyjątek dla użytkownika: nadaje lub odbiera jedno uprawnienie niezależnie od roli (poza banem).         |

## Role

| Pole   | Typ                 | Opis                                                                                               |
| ------ | ------------------- | -------------------------------------------------------------------------------------------------- |
| `id`   | `uuid`              | Klucz główny                                                                                       |
| `key`  | `string` (unikalny) | Identyfikator techniczny (np. `new_user`, `player`, `game_master`, `moderator`, `admin`, `banned`) |
| `name` | `string`            | Wyświetlana nazwa (np. "Mistrz Gry")                                                               |

**Relacje:**

- `users` → `User[]` (1:N)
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

## UserPermission

| Pole            | Typ               | Opis                                |
| --------------- | ----------------- | ----------------------------------- |
| `user_id`       | `FK → User`       | Użytkownik, którego dotyczy wyjątek |
| `permission_id` | `FK → Permission` | Uprawnienie                         |
| `granted`       | `boolean`         | `true` = nadane, `false` = odebrane |

Klucz główny złożony: (`user_id`, `permission_id`).

**Powiązane:** [User](user.md) · [Model uprawnień](../permissions/model.md) · [Role](../permissions/roles.md) · [Macierz](../permissions/matrix.md)
