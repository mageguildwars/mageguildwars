# ThreadSubscription, Notification

Obserwowanie wątków i powiadomienia o nowych odpowiedziach. Jedno i drugie należy do **konta**, nie do postaci. W pierwszej wersji powiadomienia są tylko w aplikacji (licznik i lista).

## ThreadSubscription

Obserwowany wątek. Włącza się i wyłącza wyłącznie ręcznie — napisanie posta nie włącza obserwowania.

| Pole         | Typ           | Opis                        |
| ------------ | ------------- | --------------------------- |
| `user_id`    | `FK → User`   | Obserwujące konto           |
| `thread_id`  | `FK → Thread` | Obserwowany wątek           |
| `created_at` | `timestamp`   | Data włączenia obserwowania |

Klucz główny złożony: (`user_id`, `thread_id`).

## Notification

| Pole         | Typ                 | Opis                     |
| ------------ | ------------------- | ------------------------ |
| `id`         | `uuid`              | Klucz główny             |
| `user_id`    | `FK → User`         | Odbiorca                 |
| `thread_id`  | `FK → Thread`       | Wątek z nową odpowiedzią |
| `created_at` | `timestamp`         | Data powiadomienia       |
| `read_at`    | `timestamp \| null` | `null` = nieprzeczytane  |

- Powstaje po nowym poście w obserwowanym wątku, o ile konto ma `app_notifications`. Własne posty nie powiadamiają.
- Najwyżej jedno nieprzeczytane powiadomienie na wątek. Otwarcie wątku oznacza je jako przeczytane.
- [Dostęp do wątku](../permissions/model.md#dostęp-do-działów) sprawdzamy także przy odczycie — po jego utracie powiadomienia się nie wyświetlają.
- Usunięcie wątku usuwa jego obserwacje i powiadomienia.

**Powiązane:** [Forum](forum.md) · [User](user.md)
