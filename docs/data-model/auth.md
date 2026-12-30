# Session, EmailToken

Encje [uwierzytelniania](../architecture.md#uwierzytelnianie): sesje i jednorazowe linki z e-maili. Należą do [konta](user.md), nie do postaci.

## Session

| Pole         | Typ                 | Opis                                               |
| ------------ | ------------------- | -------------------------------------------------- |
| `id`         | `uuid`              | Klucz główny                                       |
| `token_hash` | `string` (unikalny) | Skrót identyfikatora z ciasteczka                  |
| `user_id`    | `FK → User`         | Konto                                              |
| `expires_at` | `timestamp`         | 30 dni od ostatniego zapytania; każde ją przedłuża |
| `created_at` | `timestamp`         | Data zalogowania                                   |

Wylogowanie usuwa sesję, a usunięcie konta — wszystkie jego sesje.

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

Link jest jednorazowy — użycie usuwa wiersz.

W obu tabelach zapisujemy tylko skrót: sam odczyt bazy nie pozwala przejąć sesji ani użyć linku.

**Powiązane:** [User](user.md) · [Architektura](../architecture.md)
