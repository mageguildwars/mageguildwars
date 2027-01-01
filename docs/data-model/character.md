# Character

Encja reprezentująca **postać** przypisaną do konta użytkownika — grywalną albo [profil służbowy](#profil-służbowy). Jeden user może posiadać wiele postaci. Zawiera wszystkie dane fabularne, ma [rolę](../permissions/roles.md) i jest głównym bytem rozgrywki PBF.

| Pole               | Typ                                              | Opis                                                                                         |
| ------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `id`               | `uuid`                                           | Klucz główny                                                                                 |
| `user_id`          | `FK → User`                                      | Właściciel postaci                                                                           |
| `role_id`          | `FK → Role`                                      | Rola postaci — decyduje o uprawnieniach                                                      |
| `guild_id`         | `FK → Guild \| null`                             | Gildia postaci. Przynależność czysto fabularna; `null` tylko w `draft` i w profilu służbowym |
| `guild_title`      | `string \| null`                                 | Ranga postaci w gildii (np. "Zastępca Mistrza"). Dokładnie jedna na postać. Wyłącznie napis  |
| `status`           | `enum: draft \| pending \| approved \| rejected` | Stan karty postaci w procesie zatwierdzania                                                  |
| `submitted_at`     | `timestamp \| null`                              | Kiedy ostatnio złożono kartę; wymagane w `pending`                                           |
| `rejection_reason` | `string \| null`                                 | Powód ostatniego odrzucenia, 1–500 znaków. Zostaje do [zatwierdzenia](#decyzja)              |
| `reviewed_by`      | `FK → User \| null`                              | Kto ostatnio zatwierdził lub odrzucił kartę                                                  |
| `reviewed_at`      | `timestamp \| null`                              | Kiedy                                                                                        |
| `first_name`       | `string`                                         | Imię postaci, [unikalne](#imię-postaci)                                                      |
| `last_name`        | `string \| null`                                 | Nazwisko postaci (opcjonalne)                                                                |
| `birth_date`       | `string \| null`                                 | Data urodzenia w dowolnym formacie (elastyczność dla świata fantasy)                         |
| `avatar`           | `string \| null`                                 | Adres avatara — [link lub wgrany plik](README.md#obrazki)                                    |
| `signature`        | `text \| null`                                   | Sygnatura wyświetlana pod postami tej postaci                                                |
| `backstory`        | `text \| null`                                   | Prolog / historia postaci                                                                    |
| `appearance`       | `text \| null`                                   | Opis wyglądu postaci                                                                         |
| `personality`      | `text \| null`                                   | Opis osobowości i charakteru                                                                 |
| `trivia`           | `text \| null`                                   | Dodatkowe fakty i ciekawostki o postaci                                                      |
| `origin`           | `string \| null`                                 | Miejsce lub kraina pochodzenia                                                               |
| `pd_total`         | `integer`                                        | Łączne [PD](pd.md) przyznane postaci (maleje tylko przy korekcie)                            |
| `pd_available`     | `integer`                                        | PD do wydania — suma [historii PD](pd.md#pdtransaction)                                      |
| `deleted_at`       | `timestamp \| null`                              | Data [usunięcia postaci](#usuwanie-postaci); `null` = postać istnieje                        |
| `created_at`       | `timestamp`                                      | Data utworzenia karty                                                                        |
| `updated_at`       | `timestamp`                                      | Data ostatniej modyfikacji                                                                   |

Pola typu `text` są pisane w [BBCode](../content-format.md), także z [ukrytą treścią](../content-format.md#ukryta-treść).

Pola karty mogą być `null`, bo w `draft` wystarczy imię, a profil służbowy ma tylko nazwę, avatar i sygnaturę. Komplet sprawdza API przy [składaniu karty](#składanie-karty).

**Relacje:**

- `user` → `User` (N:1)
- `role` → `Role` (N:1)
- `guild` → `Guild` (N:1, wymagana od złożenia karty)
- `titles` → `Title[]` (M:M) — postać może mieć wiele tytułów
- `stats` → `CharacterStat[]` (1:N) — [statystyki](stats.md)
- `pd_transactions` → `PdTransaction[]` (1:N) — [historia PD](pd.md#pdtransaction)
- magie, zaklęcia, umiejętności, przedmioty, profesje i style walki — [co posiada postać](character-content.md)

## Część publiczna i prywatna

Zatwierdzona karta ma dwie części:

| Część         | Zawartość                                                                                                                         | Kto widzi                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Publiczna** | Imię i nazwisko, gildia i ranga, tytuły, avatar, sygnatura, data urodzenia, pochodzenie, wygląd, charakter, historia, ciekawostki | Wszyscy, także goście                                                              |
| **Prywatna**  | [Statystyki i energia](stats.md), [PD z historią](pd.md), [posiadane rzeczy](character-content.md) z bonusami                     | Właściciel (gdy ta postać jest aktywna) i obsługa z `character.view.private.other` |

API nie wysyła części prywatnej nikomu innemu — samo schowanie jej w interfejsie nie wystarcza.

## Pierwsza postać

Rejestracja tworzy samo [konto](user.md), bez postaci. Pierwszą postać gracz zakłada po zalogowaniu, podając jej imię (`first_name`, [unikalne](#imię-postaci)). Powstaje postać gracza w stanie `draft` i od razu staje się aktywna — można nią pisać poza fabułą. Do tego czasu konto [tylko czyta](../permissions/model.md#rozstrzyganie).

## Imię postaci

`first_name` jest unikalne bez rozróżniania wielkości liter („Natsu” i „natsu” to to samo imię) wśród wszystkich postaci nieusuniętych, także profili służbowych. Imię [usuniętej postaci](#usuwanie-postaci) się zwalnia.

Ma od 2 do 40 znaków: litery, spacje, apostrofy i łączniki. Nazwisko (`last_name`) ma do 40 takich samych znaków i nie musi być unikalne.

## Profil służbowy

Postać z rolą `game_master`, `moderator` lub `admin`:

- ma tylko nazwę, avatar i sygnaturę — bez karty, statystyk, PD i zatwierdzania (od razu `approved`),
- zakłada ją i nadaje jej rolę Administrator (`character.role.assign`), na dowolnym koncie z potwierdzonym adresem, także własnym. Rolę można później zmienić na inną służbową, ale nie na Gracza,
- staje się aktywną postacią tylko wtedy, gdy konto nie ma innej,
- nie jest postacią gracza i nie bierze udziału w misjach. Mistrz Gry pisze nią posty prowadzącego, w których opisuje też **NPC** — osobnej encji NPC nie ma.

## Cykl życia karty postaci

```
draft → pending → approved
          │    ↘ rejected → (gracz poprawia) → pending
          └→ draft (gracz wycofuje kartę)
```

- `draft` — karta w trakcie tworzenia, widoczna tylko wtedy, gdy ta postać jest aktywna
- `pending` — złożona do zatwierdzenia, widoczna dla Moderatora i Admina (oni ją zatwierdzają lub odrzucają). Gracz nie może jej edytować, ale może ją wycofać do `draft`, poprawić i złożyć ponownie
- `approved` — zatwierdzona; [część publiczną](#część-publiczna-i-prywatna) widzą wszyscy. Zatwierdzający przyznaje przy tym [od 0 do 60 PD na start](pd.md#przyznawanie)
- `rejected` — odrzucona z powodem, widoczna dla właściciela, Moderatora i Admina. Gracz może ją poprawić i ponownie złożyć

Przy postach niezatwierdzonej postaci widać jej nazwę, avatar i sygnaturę; sama karta pozostaje ukryta.

### Kto widzi kartę

| Karta                        | Kto widzi                                                                |
| ---------------------------- | ------------------------------------------------------------------------ |
| Własna (aktywnej postaci)    | Właściciel, w każdym stanie                                              |
| Cudza `draft`                | Nikt                                                                     |
| Cudza `pending` i `rejected` | `character.view.other.draft`                                             |
| `approved`                   | Wszyscy, także goście, z wyjątkiem kont z blokadą `character.view.other` |

Kto nie widzi karty, dostaje tę samą odpowiedź co przy karcie nieistniejącej. Profil służbowy i usunięta postać nie mają karty.

Gracz sam wybiera gildię i pozostałe elementy karty, ale **obowiązują one dopiero po zatwierdzeniu** przez Moderatora lub Administratora. Przykład: gildia wpisana w niezatwierdzonej karcie nie daje dostępu do jej ukrytych lokacji.

## Składanie karty

W `draft` wymagane jest tylko `first_name` — pozostałe pola karty mogą być puste. Przy złożeniu karty (`draft` lub `rejected` → `pending`) API sprawdza komplet:

- **wymagane:** `first_name`, `avatar`, `birth_date`, `origin`, `appearance`, `personality`, `backstory`, `guild_id`,
- **opcjonalne:** `last_name`, `trivia`, `signature`, `guild_title`.

Poza `draft` pól wymaganych nie można już wyczyścić, także po zatwierdzeniu. Gracz widzi w edytorze, czego jeszcze brakuje.

`birth_date`, `origin` i `guild_title` mają do 60 znaków, a pola w BBCode — [wspólne limity](../content-format.md).

Kartę składa i wycofuje jej postać (`character.edit.basic.own`).

Mechaniki karta nie wymaga: do zatwierdzenia postać ma wszystkie statystyki na E, żadnych zdolności i żadnych PD. Kupować może dopiero po zatwierdzeniu.

## Decyzja

Karty oczekujące są na jednej liście, od najdłużej czekającej. Ich liczbę pokazuje menu konta. Lista nie podaje loginów, bo Moderator nie może poznać loginu konta, którym [nie zarządza](../permissions/model.md#ograniczenia-poza-macierzą).

- Zatwierdza i odrzuca postać z `character.approve`. Przy odrzuceniu powód jest wymagany; widzi go właściciel oraz Moderator i Administrator.
- Powód zostaje po ponownym złożeniu karty, żeby sprawdzający wiedział, co było do poprawy. Znika po zatwierdzeniu.
- Kartą z własnego konta zajmuje się ktoś inny z obsługi, chyba że decyduje Administrator. Dotyczy to zatwierdzenia i odrzucenia.
- Decyzja dotyczy tego złożenia, które sprawdzający przeczytał (`submitted_at`). Jeśli gracz w tym czasie wycofał kartę i złożył ją ponownie, API odrzuca decyzję (`CARD_CHANGED`).

## Edycja karty

Pola karty dzielą się na dwie grupy, którym odpowiadają klucze w [macierzy uprawnień](../permissions/matrix.md):

| Grupa           | Klucze                     | Pola                                                                         |
| --------------- | -------------------------- | ---------------------------------------------------------------------------- |
| Dane podstawowe | `character.edit.basic.*`   | `first_name`, `last_name`, `birth_date`, `origin`, `guild_id`, `guild_title` |
| Opis (historia) | `character.edit.history.*` | `appearance`, `personality`, `backstory`, `trivia`, `avatar`, `signature`    |

Status `pending` dotyczy tylko wejścia do gry — edycja zatwierdzonej karty go nie przywraca, karta pozostaje `approved`.

- **Gracz sam zmienia** opis zawsze poza `pending`, a dane podstawowe tylko przed zatwierdzeniem karty (w `draft` i `rejected`). Po zatwierdzeniu sam rozwija postać, [wydając PD](pd.md#zakup).
- **Po zatwierdzeniu dane podstawowe zmienia tylko Moderator lub Administrator.**
- Moderator może edytować w cudzej karcie dane podstawowe (w tym gildię) i opis, Administrator — wszystko, także statystyki i posiadane rzeczy ([korekty](pd.md#cofanie-i-korekty)). Dotyczy to także postaci z własnego konta i z kont innych Moderatorów i Administratorów, bo [hierarchia](../permissions/model.md#ograniczenia-poza-macierzą) obejmuje konta, nie karty.
- „Własna” jest tylko karta aktywnej postaci. Cudzego szkicu nie otworzy nikt, nawet Administrator.
- Avatar i sygnaturę [profilu służbowego](#profil-służbowy) zmienia ten, kto go używa, oraz Administrator. Nazwę zmienia tylko Administrator, także własną.

## Usuwanie postaci

Postać usuwa tylko Administrator (`character.delete`), ale nie tę, której właśnie [używa](../permissions/model.md#ograniczenia-poza-macierzą). Robi to na [profilu konta](user.md#zarządzanie-cudzym-kontem) albo na stronie karty; stamtąd da się też usunąć zatwierdzoną postać z usuniętego konta. Usunięcie jest miękkie — wypełnia `deleted_at` — i nie da się go cofnąć w interfejsie:

- postać znika z list i wyszukiwarki, nie można jej wybrać jako aktywnej ani użyć do posta,
- jej posty i wątki zostają; przy nich nazwa postaci ma dopisek „(Gracz)”, np. „Natsu (Gracz)”. Dopisek wynika z `deleted_at` przy wyświetlaniu — `first_name` w bazie się nie zmienia,
- ten sam dopisek ma w ramkach [`[dla=…]`](../content-format.md#ukryta-treść), bo jej imię może już należeć do kogoś innego,
- avatar zostaje, także wgrany plik, bo pokazują go jej posty,
- imię się zwalnia i może je przyjąć inna postać,
- jeśli była aktywną postacią konta, konto przechodzi na najstarszą ze swoich pozostałych; gdy żadnej nie ma, `active_character_id` = `null` i interfejs prosi o utworzenie nowej ([co wolno takiemu kontu](../permissions/model.md#rozstrzyganie)).

**Powiązane:** [User](user.md) · [Guild](guild.md) · [Title](title.md) · [Statystyki](stats.md) · [PD](pd.md) · [Posiadane rzeczy](character-content.md) · [Macierz uprawnień](../permissions/matrix.md)
