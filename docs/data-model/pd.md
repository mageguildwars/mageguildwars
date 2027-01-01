# PD — przyznawanie, zakupy, historia

**PD** to jedyna waluta rozwoju postaci; poziomu postaci nie ma. Kupuje się za nie statystyki, magie, zaklęcia, umiejętności, przedmioty, profesje i style walki.

Każda zmiana ma wpis w [historii](#pdtransaction). `character.pd_total` i `character.pd_available` to zapisany wynik tej historii, aktualizowany w tej samej transakcji bazy.

## Przyznawanie

- PD przyznaje postać z `character.pd.grant` (Mistrz Gry, Moderator, Administrator) za aktywność fabularną: misję, event lub posty. Powód jest wymagany.
- **Misje i eventy:** przy zakończeniu prowadzący przyznaje PD wszystkim uczestnikom naraz ([Quest](quest.md#przyznanie-pd)).
- **PD na start:** kto zatwierdza [historię postaci](character.md#decyzja), podaje przy tym od 0 do 60 PD. Przyznaje się je raz; 0 też ma wpis w historii PD. Gracz wydaje je na cokolwiek.
- Poza PD na start dostają je tylko postacie graczy w stanie `approved`.
- Postaci z własnego konta PD może przyznać tylko Administrator ([ograniczenia](../permissions/model.md#ograniczenia-poza-macierzą)).

## Zakup

Kupuje gracz aktywną postacią w stanie `story_approved` lub `approved`. Pojedynczego zakupu nikt nie potwierdza, ale zakupy sprzed wejścia do gry obsługa ocenia razem z [całą kartą](character.md#cykl-życia-karty-postaci). Gdy karta na to czeka (`final_pending`), kupować nie można. W jednej transakcji bazy API:

1. sprawdza, czy treść jest [zatwierdzona i dostępna](README.md#zgłaszanie-i-zatwierdzanie-treści) dla tej postaci,
2. sprawdza [warunki](condition.md) i wymagania wynikające z rodzaju treści (tabela),
3. sprawdza `pd_available` i odejmuje koszt,
4. zapisuje [posiadanie](character-content.md) i wpis w historii.

| Co                                                                  | Koszt                             | Dodatkowe wymaganie                                                     |
| ------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------------- |
| Ranga statystyki                                                    | [Tabela](stats.md#tabele-kosztów) | Poprzednia ranga; [ograniczenia rozwoju](stats.md#ograniczenia-rozwoju) |
| Ranga zaklęcia                                                      | [Tabela](stats.md#tabele-kosztów) | Posiadana magia zaklęcia; poprzednia ranga                              |
| Ranga umiejętności                                                  | [Tabela](stats.md#tabele-kosztów) | Poprzednia ranga; poziom profesji, jeśli jest przypisana                |
| Magia                                                               | `pd_cost`                         | —                                                                       |
| Przedmiot (każda sztuka)                                            | `pd_cost`                         | —                                                                       |
| Poziom [profesji](profession.md) lub [stylu walki](combat-style.md) | [Tabela](stats.md#tabele-kosztów) | Poprzedni poziom                                                        |

Pierwszy zakup zaklęcia lub umiejętności daje ich **rangę startową** i kosztuje tyle, ile ta jedna ranga w tabeli — bez sumowania niższych. Dalej kupuje się po jednej randze. Zdolność z jedną rangą kosztuje więc tylko tyle, co ta ranga.

## Cofanie i korekty

**Przed zatwierdzeniem całej karty** (`story_approved`) gracz sam cofa swoje zakupy, bez podawania powodu. Kolejność cofania jest ta sama, co niżej.

**Po zatwierdzeniu** robi to tylko Administrator (`character.pd.revert`), zawsze z powodem:

- **Cofnięcie zakupu** (`refund`) oddaje zapłacone PD i odbiera to, co kupiono. Rangi i poziomy cofa się od najnowszej, przedmioty po jednej sztuce; magii nie można cofnąć, dopóki postać ma jej zaklęcia.
- **Korekta** (`correction`) zmienia liczbę przyznanych PD, np. po pomyłce, albo zapisuje ręczną zmianę posiadanych rzeczy (`character.edit.*.other`) — wtedy kwota to 0.
- `pd_available` nie może spaść poniżej zera.

## PdTransaction

Wpisów się nie edytuje ani nie usuwa — pomyłkę naprawia nowy wpis.

| Pole                 | Typ                                                                                   | Opis                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `id`                 | `uuid`                                                                                | Klucz główny                                                                           |
| `character_id`       | `FK → Character`                                                                      | Czyje PD                                                                               |
| `type`               | `enum: starting \| grant \| purchase \| refund \| correction`                         | Rodzaj wpisu                                                                           |
| `amount`             | `integer`                                                                             | Zmiana `pd_available`: dodatnia, ujemna lub 0                                          |
| `activity`           | `enum: mission \| event \| post \| other \| null`                                     | Za co przyznano (tylko `grant`)                                                        |
| `reason`             | `string \| null`                                                                      | Powód; wymagany dla `grant`, `correction` i `refund`, chyba że gracz cofa własny zakup |
| `thread_id`          | `FK → Thread \| null`                                                                 | Wątek misji, eventu lub posta (opcjonalny)                                             |
| `quest_id`           | `FK → Quest \| null`                                                                  | Misja lub event, za które przyznano PD przy zakończeniu                                |
| `subject_type`       | `enum: stat \| magic \| spell \| skill \| item \| profession \| combat_style \| null` | Co kupiono, cofnięto lub zmieniono                                                     |
| `subject_id`         | `uuid \| null`                                                                        | Identyfikator tej rzeczy; `null` dla statystyki                                        |
| `subject_name`       | `string \| null`                                                                      | Nazwa z chwili wpisu — historia jest czytelna po zmianie nazwy                         |
| `from_value`         | `string \| null`                                                                      | Ranga, poziom lub liczba sztuk przed zmianą; `null` = nie było                         |
| `to_value`           | `string \| null`                                                                      | To samo po zmianie; `null` = odebrano                                                  |
| `reverted_id`        | `FK → PdTransaction \| null`                                                          | Cofany zakup (tylko `refund`); zakup można cofnąć raz                                  |
| `actor_user_id`      | `FK → User`                                                                           | Konto, które wykonało akcję                                                            |
| `actor_character_id` | `FK → Character`                                                                      | Postać, którą ją wykonano                                                              |
| `created_at`         | `timestamp`                                                                           | Data                                                                                   |

- `pd_available` = suma wszystkich `amount`.
- `pd_total` = suma `amount` z `starting`, `grant` i `correction` — maleje więc tylko przy korekcie.
- Usunięcie wątku czyści `thread_id`, wpis zostaje.
- Historię widzi właściciel postaci i obsługa z `character.view.private.other`.

**Powiązane:** [Character](character.md) · [Posiadane rzeczy](character-content.md) · [Statystyki](stats.md) · [Condition](condition.md) · [Macierz uprawnień](../permissions/matrix.md)
