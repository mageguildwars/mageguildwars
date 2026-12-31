# Session, EmailToken

Encje [uwierzytelniania](../architecture.md#uwierzytelnianie): sesje i jednorazowe linki z e-maili. Należą do [konta](user.md), nie do postaci.

## Session

| Pole         | Typ                 | Opis                                                    |
| ------------ | ------------------- | ------------------------------------------------------- |
| `id`         | `uuid`              | Klucz główny                                            |
| `token_hash` | `string` (unikalny) | Skrót identyfikatora z ciasteczka                       |
| `user_id`    | `FK → User`         | Konto                                                   |
| `expires_at` | `timestamp`         | 30 dni od ostatniego użycia (z dokładnością do godziny) |
| `created_at` | `timestamp`         | Data zalogowania                                        |

Sesję przedłużamy najwyżej raz na godzinę, żeby nie zapisywać do bazy przy każdym odczycie.

Wylogowanie usuwa sesję, a [reset hasła](user.md#potwierdzenie-adresu-i-hasło) i usunięcie konta — wszystkie sesje konta. Zmiana hasła usuwa wszystkie poza bieżącą.

## EmailToken

Link z e-maila: potwierdzenie adresu, zmiana adresu albo reset hasła.

| Pole         | Typ                                                    | Opis                                                                                        |
| ------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `id`         | `uuid`                                                 | Klucz główny                                                                                |
| `token_hash` | `string` (unikalny)                                    | Skrót tokenu z linku                                                                        |
| `user_id`    | `FK → User`                                            | Konto                                                                                       |
| `type`       | `enum: verify_email \| change_email \| reset_password` | Do czego służy link                                                                         |
| `expires_at` | `timestamp`                                            | [Ważność](user.md#potwierdzenie-adresu-i-hasło): 24 godziny dla adresu, 1 godzina dla hasła |
| `created_at` | `timestamp`                                            | Data wysłania                                                                               |

Link jest jednorazowy — użycie usuwa wiersz. Konto ma najwyżej jeden link danego typu: wysłanie nowego unieważnia poprzedni (unikalna para `user_id`, `type`).

Niewykorzystany link unieważnia też:

- `change_email` — zmiana i reset hasła,
- `reset_password` — [potwierdzenie nowego adresu](user.md#zmiana-adresu-e-mail).

Wygasłe sesje i linki usuwa co godzinę zadanie w API. Razem z linkiem `change_email` czyści `pending_email` konta.

W obu tabelach zapisujemy tylko skrót: sam odczyt bazy nie pozwala przejąć sesji ani użyć linku.

**Powiązane:** [User](user.md) · [Architektura](../architecture.md)
