# User

Encja reprezentująca **konto systemowe** — służy wyłącznie do uwierzytelnienia i zarządzania dostępem. Nie zawiera danych fabularnych (avatar, podpis, tytuł — te należą do Postaci).

| Pole                    | Typ                      | Opis                                                                                           |
| ----------------------- | ------------------------ | ---------------------------------------------------------------------------------------------- |
| `id`                    | `uuid`                   | Klucz główny                                                                                   |
| `login`                 | `string \| null` (unik.) | Nazwa użytkownika do logowania; `null` na kontach Google i po usunięciu konta                  |
| `email`                 | `string \| null` (unik.) | Adres email do logowania; `null` po usunięciu konta                                            |
| `email_verified_at`     | `timestamp \| null`      | Data potwierdzenia adresu; `null` = niepotwierdzony                                            |
| `pending_email`         | `string \| null`         | Nowy adres czekający na potwierdzenie                                                          |
| `password`              | `string \| null`         | Hash hasła. Nullable dla kont Google                                                           |
| `google_id`             | `string \| null` (unik.) | Identyfikator konta Google OAuth                                                               |
| `auth_provider`         | `enum: local \| google`  | Metoda uwierzytelnienia                                                                        |
| `active_character_id`   | `FK → Character \| null` | Aktywna postać — dowolna z tego konta, także niezatwierdzona; `null`, gdy konto nie ma postaci |
| `banned_at`             | `timestamp \| null`      | Data zbanowania konta; `null` = konto niezbanowane                                             |
| `banned_by`             | `FK → User \| null`      | Kto zbanował                                                                                   |
| `ban_reason`            | `string \| null`         | Powód bana — wymagany przy banowaniu, widzi go zbanowany                                       |
| `app_notifications`     | `boolean`                | Powiadomienia w aplikacji                                                                      |
| `discord_notifications` | `boolean`                | Powiadomienia przez Discord                                                                    |
| `deleted_at`            | `timestamp \| null`      | Data usunięcia (anonimizacji) konta                                                            |
| `created_at`            | `timestamp`              | Data założenia konta                                                                           |
| `updated_at`            | `timestamp`              | Data ostatniej modyfikacji konta                                                               |

**Relacje:**

- `characters` → `Character[]` (1:N) — jeden user może mieć wiele postaci
- `restrictions` → `UserRestriction[]` (1:N) — blokady konta
- `sessions` → `Session[]`, `email_tokens` → `EmailToken[]` (1:N) — [sesje i linki z e-maili](auth.md)

**Uwagi:**

- Konto nie ma roli — [role](../permissions/roles.md) należą do postaci
- „Dane podstawowe” własnego konta (`profile.edit.basic.own`) to `login` i `email`. [Cudze](#zarządzanie-cudzym-kontem) mają osobne uprawnienia
- Rejestracja, także przez Google, tworzy samo konto. [Pierwszą postać](character.md#pierwsza-postać) gracz zakłada po zalogowaniu
- Na konto lokalne można logować się przez `login` lub `email`, na konto Google — tylko przez Google
- Konta Google mają `password = null`, `login = null` i wypełniony `google_id`
- Konta lokalne mają `google_id = null`
- `login` ma od 3 do 30 znaków: litery, cyfry, kropka, podkreślenie i łącznik. Jest unikalny bez rozróżniania wielkości liter i nie zawiera `@`, więc nie da się go pomylić z adresem
- `email` zapisujemy małymi literami
- Zdjęcie bana czyści `banned_at`, `banned_by` i `ban_reason` — historii banów nie ma
- Konto ma zawsze **jedną** metodę logowania. Szczegóły: [Logowanie przez Google](#logowanie-przez-google)

## Profil

Profil cudzego konta otwiera każdy zalogowany, który ma postać (`profile.view`). Widzi na nim listę zatwierdzonych, nieusuniętych postaci konta, także [profile służbowe](character.md#profil-służbowy). Postaci niezatwierdzonych lista nie pokazuje.

`login` i `email` widzą tylko właściciel oraz Moderator i Administrator, zgodnie z [hierarchią kont](../permissions/model.md#ograniczenia-poza-macierzą). API nie wysyła ich nikomu innemu.

## Zarządzanie cudzym kontem

Moderator i Administrator mają listę kont z wyszukiwaniem po loginie, adresie i imieniu postaci. Działania są na profilu konta. Obowiązuje [hierarchia kont](../permissions/model.md#ograniczenia-poza-macierzą): kont, którymi Moderator nie może zarządzać, lista mu nie pokazuje, także w wynikach wyszukiwania.

Widać tam wszystkie nieusunięte postacie konta z ich stanem, także szkice, ale nie ich karty.

- **Login** (`profile.edit.basic.other`) zmienia się od razu, a właściciel dostaje e-mail z nowym loginem.
- **Adres** (`profile.edit.email.other`) zmienia tylko Administrator, bo kto ustawi swój adres, może zresetować hasło i przejąć konto. Działa jak [własna zmiana](#zmiana-adresu-e-mail), tylko bez podawania hasła. Tak poprawia się też literówkę w adresie z rejestracji.
- **Reset hasła** (`profile.password.reset.other`) wysyła zwykły link na adres konta. Administrator hasła nie poznaje ani nie ustawia.
- Danych logowania kont Google nikt nie zmienia.

## Potwierdzenie adresu i hasło

- Konto lokalne może się zalogować dopiero po kliknięciu linku z e-maila; wysłanie linku można ponowić.
- Konta Google mają adres potwierdzony od razu.
- Link z e-maila otwiera stronę z przyciskiem „Potwierdź adres” — samo wejście go nie zużywa, bo linki otwierają też skanery poczty. Potwierdzenie nie loguje.
- Hasło ma od 14 do 128 znaków, w tym małą i dużą literę, cyfrę i znak specjalny.
- „Zapomniałem hasła” — samodzielny reset przez link z e-maila, tylko dla kont z potwierdzonym adresem.
- Zmiana hasła wymaga podania obecnego. Zmiana loginu go nie wymaga.
- Reset hasła kończy wszystkie [sesje](auth.md#session) konta, a zmiana hasła — wszystkie poza bieżącą. Oba anulują też niepotwierdzoną [zmianę adresu](#zmiana-adresu-e-mail), bo mógł ją zlecić ktoś, kto znał stare hasło.
- Reset i ponowna wysyłka linku odpowiadają zawsze tak samo, żeby nie zdradzać, czy konto istnieje. Rejestracja mówi wprost, że login lub adres jest zajęty.
- Linki z e-maili są jednorazowe. Potwierdzenie adresu, także nowego, jest ważne 24 godziny, reset hasła — 1 godzinę.
- Konto lokalne, które nie potwierdzi adresu w ciągu 7 dni od rejestracji, jest usuwane trwale, a login i e-mail się zwalniają. Nie ma postaci ani postów, bo bez potwierdzenia nie da się zalogować.

## Logowanie przez Google

- Konto rozpoznajemy po `google_id`, nie po adresie, bo adres w Google może się zmienić.
- Pierwsze logowanie zakłada konto. Przycisk na stronie logowania i rejestracji działa tak samo.
- Konto powstaje tylko wtedy, gdy Google potwierdza adres.
- Gdy adres ma już inne konto, także lokalne i niepotwierdzone, logowanie jest odrzucane z informacją, żeby zalogować się hasłem.
- Przy każdym logowaniu zapisujemy bieżący adres z Google. Zostaje stary, gdy nowy ma już inne konto albo Google go nie potwierdza.

## Zmiana adresu e-mail

Dotyczy tylko kont lokalnych. Adres konta Google [pochodzi z Google](#logowanie-przez-google) i nikt go u nas nie zmienia, także Administrator.

Zmiana wymaga obecnego hasła: bez niego ktoś z dostępem do otwartej sesji mógłby podmienić adres, zresetować hasło i przejąć konto.

Nowy adres trafia do `pending_email`, a na niego idzie link potwierdzający. Do kliknięcia linku konto działa na starym adresie. Po potwierdzeniu nowy adres zastępuje stary, a na stary idzie informacja o zmianie, bez podawania nowego. Na adres, który nigdy nie był potwierdzony, nic nie wysyłamy.

- Nowy adres musi być wolny — nie może go mieć żadne konto w `email`. Sprawdzamy to przy zleceniu zmiany i jeszcze raz przy potwierdzeniu.
- Potwierdzenie nie wymaga zalogowania, bo link można otworzyć na innym urządzeniu. Tak jak przy rejestracji, trzeba kliknąć przycisk na stronie.
- Potwierdzenie unieważnia niewykorzystany link do resetu hasła, bo poszedł na stary adres.
- Ponowne zlecenie zmiany wysyła nowy link i unieważnia poprzedni. Gdy link wygaśnie, `pending_email` jest czyszczony.

## Usuwanie konta

Użytkownik nie usuwa konta sam — robi to na jego prośbę Administrator (`user.delete`). Usunięcie to **anonimizacja**: `login`, `email`, `pending_email`, `password` i `google_id` są czyszczone, [sesje i niewykorzystane linki](auth.md) usuwane, a postacie i posty zostają. Karty czekające na zatwierdzenie wracają do stanu sprzed złożenia. Imiona postaci pozostają zajęte, a login i adres się zwalniają. Tej operacji nie da się cofnąć.

**Powiązane:** [Character](character.md) · [Sesje i linki](auth.md) · [Role / Permission / UserRestriction](permission.md) · [Role](../permissions/roles.md) · [Model uprawnień](../permissions/model.md)
