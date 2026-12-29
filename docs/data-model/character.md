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
| `rejection_reason` | `string \| null`                                 | Powód odrzucenia KP przez Moderatora/Admina                                                  |
| `first_name`       | `string`                                         | Imię postaci, [unikalne](#imię-postaci)                                                      |
| `last_name`        | `string \| null`                                 | Nazwisko postaci (opcjonalne)                                                                |
| `birth_date`       | `string`                                         | Data urodzenia w dowolnym formacie (elastyczność dla świata fantasy)                         |
| `avatar`           | `string`                                         | Adres avatara — [link lub wgrany plik](README.md#obrazki)                                    |
| `signature`        | `string`                                         | Sygnatura wyświetlana pod postami tej postaci                                                |
| `backstory`        | `text`                                           | Prolog / historia postaci                                                                    |
| `appearance`       | `text`                                           | Opis wyglądu postaci                                                                         |
| `personality`      | `text`                                           | Opis osobowości i charakteru                                                                 |
| `trivia`           | `text`                                           | Dodatkowe fakty i ciekawostki o postaci                                                      |
| `origin`           | `string`                                         | Miejsce lub kraina pochodzenia                                                               |
| `pd_total`         | `integer`                                        | Łączne [PD](pd.md) przyznane postaci (maleje tylko przy korekcie)                            |
| `pd_available`     | `integer`                                        | PD do wydania — suma [historii PD](pd.md#pdtransaction)                                      |
| `deleted_at`       | `timestamp \| null`                              | Data [usunięcia postaci](#usuwanie-postaci); `null` = postać istnieje                        |
| `created_at`       | `timestamp`                                      | Data utworzenia karty                                                                        |
| `updated_at`       | `timestamp`                                      | Data ostatniej modyfikacji                                                                   |

`signature` i pola typu `text` są pisane w [BBCode](../content-format.md), także z [ukrytą treścią](../content-format.md#ukryta-treść).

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

| Część         | Zawartość                                                                                                              | Kto widzi                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Publiczna** | Imię i nazwisko, gildia i ranga, tytuły, avatar, data urodzenia, pochodzenie, wygląd, charakter, historia, ciekawostki | Wszyscy, także goście                                                              |
| **Prywatna**  | [Statystyki i energia](stats.md), [PD z historią](pd.md), [posiadane rzeczy](character-content.md) z bonusami          | Właściciel (gdy ta postać jest aktywna) i obsługa z `character.view.private.other` |

API nie wysyła części prywatnej nikomu innemu — samo schowanie jej w interfejsie nie wystarcza.

## Pierwsza postać

Przy rejestracji podaje się nazwę pierwszej postaci (`first_name`) — [unikalność](#imię-postaci) sprawdzamy już w formularzu rejestracji. Powstaje postać gracza w stanie `draft` i staje się aktywna — po [potwierdzeniu adresu](user.md#potwierdzenie-adresu-i-hasło) i zalogowaniu można nią od razu pisać poza fabułą.

## Imię postaci

`first_name` jest unikalne bez rozróżniania wielkości liter („Natsu” i „natsu” to to samo imię) wśród wszystkich postaci nieusuniętych, także profili służbowych. Imię [usuniętej postaci](#usuwanie-postaci) się zwalnia.

## Profil służbowy

Postać z rolą `game_master`, `moderator` lub `admin`:

- ma tylko nazwę, avatar i sygnaturę — bez karty, statystyk, PD i zatwierdzania (od razu `approved`),
- zakłada ją i nadaje jej rolę Administrator (`character.role.assign`),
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
- `rejected` — odrzucona z powodem, gracz może ją poprawić i ponownie złożyć

Przy postach niezatwierdzonej postaci widać jej nazwę, avatar i sygnaturę; sama karta pozostaje ukryta.

Gracz sam wybiera gildię i pozostałe elementy karty, ale **obowiązują one dopiero po zatwierdzeniu** przez Moderatora lub Administratora. Przykład: gildia wpisana w niezatwierdzonej karcie nie daje dostępu do jej ukrytych lokacji.

## Składanie karty

W `draft` wymagane jest tylko `first_name` — pozostałe pola karty mogą być puste. Przy złożeniu karty (`draft` lub `rejected` → `pending`) API sprawdza komplet:

- **wymagane:** `first_name`, `avatar`, `birth_date`, `origin`, `appearance`, `personality`, `backstory`, `guild_id`,
- **opcjonalne:** `last_name`, `trivia`, `signature`, `guild_title`.

Mechaniki karta nie wymaga: do zatwierdzenia postać ma wszystkie statystyki na E, żadnych zdolności i żadnych PD. Kupować może dopiero po zatwierdzeniu.

## Edycja karty

Pola karty dzielą się na dwie grupy, którym odpowiadają klucze w [macierzy uprawnień](../permissions/matrix.md):

| Grupa           | Klucze                     | Pola                                                                         |
| --------------- | -------------------------- | ---------------------------------------------------------------------------- |
| Dane podstawowe | `character.edit.basic.*`   | `first_name`, `last_name`, `birth_date`, `origin`, `guild_id`, `guild_title` |
| Opis (historia) | `character.edit.history.*` | `appearance`, `personality`, `backstory`, `trivia`, `avatar`, `signature`    |

Status `pending` dotyczy tylko wejścia do gry — edycja zatwierdzonej karty go nie przywraca, karta pozostaje `approved`.

- **Gracz sam zmienia** opis zawsze, a dane podstawowe tylko przed zatwierdzeniem karty (w `draft` i `rejected`). Po zatwierdzeniu sam rozwija postać, [wydając PD](pd.md#zakup).
- **Po zatwierdzeniu dane podstawowe zmienia tylko obsługa.**
- Moderator może edytować w cudzej karcie dane podstawowe (w tym gildię) i opis, Administrator — wszystko, także statystyki i posiadane rzeczy ([korekty](pd.md#cofanie-i-korekty)). Dotyczy to także postaci z własnego konta.

## Usuwanie postaci

Postać usuwa tylko Administrator (`character.delete`). Usunięcie jest miękkie — wypełnia `deleted_at`:

- postać znika z list i wyszukiwarki, nie można jej wybrać jako aktywnej ani użyć do posta,
- jej posty i wątki zostają; przy nich nazwa postaci ma dopisek „(Gracz)”, np. „Natsu (Gracz)”. Dopisek wynika z `deleted_at` przy wyświetlaniu — `first_name` w bazie się nie zmienia,
- imię się zwalnia i może je przyjąć inna postać,
- jeśli była aktywną postacią konta, konto przechodzi na inną swoją postać; gdy żadnej nie ma, `active_character_id` = `null` i interfejs prosi o utworzenie nowej.

**Powiązane:** [User](user.md) · [Guild](guild.md) · [Title](title.md) · [Statystyki](stats.md) · [PD](pd.md) · [Posiadane rzeczy](character-content.md) · [Macierz uprawnień](../permissions/matrix.md)
