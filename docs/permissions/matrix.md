# Macierz uprawnień

> Legenda: ✅ — dozwolone &nbsp;|&nbsp; ❌ — niedozwolone
>
> Kolumny to role postaci. Ban i blokady dotyczą konta, a dodatkowe ograniczenia opisuje [model uprawnień](model.md#ograniczenia-poza-macierzą). Niezalogowanych macierz nie obejmuje — patrz [Goście](model.md#goście).

| Nazwa uprawnienia                                                      | Klucz uprawnienia                    | Gracz | Mistrz Gry | Moderator | Administrator |
| ---------------------------------------------------------------------- | ------------------------------------ | :---: | :--------: | :-------: | :-----------: |
| **PROFIL**                                                             |                                      |       |            |           |               |
| Podgląd profilu konta (lista postaci)                                  | `profile.view`                       |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja danych podstawowych (własnych)                                  | `profile.edit.basic.own`             |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja powiadomień (własnych)                                          | `profile.edit.notifications.own`     |  ✅   |     ✅     |    ✅     |      ✅       |
| Zmiana hasła (własnego)                                                | `profile.password.change.own`        |  ✅   |     ✅     |    ✅     |      ✅       |
| Zmiana loginu (cudzego)                                                | `profile.edit.basic.other`           |  ❌   |     ❌     |    ✅     |      ✅       |
| Zmiana adresu e-mail (cudzego)                                         | `profile.edit.email.other`           |  ❌   |     ❌     |    ❌     |      ✅       |
| Edycja powiadomień (cudzych)                                           | `profile.edit.notifications.other`   |  ❌   |     ❌     |    ❌     |      ✅       |
| Reset hasła (cudzego)                                                  | `profile.password.reset.other`       |  ❌   |     ❌     |    ❌     |      ✅       |
| **KONTA**                                                              |                                      |       |            |           |               |
| Banowanie konta                                                        | `user.ban`                           |  ❌   |     ❌     |    ✅     |      ✅       |
| Nakładanie blokad na konto                                             | `user.restrict`                      |  ❌   |     ❌     |    ✅     |      ✅       |
| Usuwanie konta (anonimizacja)                                          | `user.delete`                        |  ❌   |     ❌     |    ❌     |      ✅       |
| **KARTA POSTACI**                                                      |                                      |       |            |           |               |
| Podgląd części publicznej zatwierdzonej karty (cudzej)                 | `character.view.other`               |  ✅   |     ✅     |    ✅     |      ✅       |
| Podgląd własnej karty postaci (w tym draft)                            | `character.view.own`                 |  ✅   |     ✅     |    ✅     |      ✅       |
| Podgląd niezatwierdzonej karty postaci (cudzej)                        | `character.view.other.draft`         |  ❌   |     ❌     |    ✅     |      ✅       |
| Podgląd części prywatnej karty (cudzej)                                | `character.view.private.other`       |  ❌   |     ✅     |    ✅     |      ✅       |
| Utworzenie karty postaci                                               | `character.create`                   |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja danych podstawowych (własnych)                                  | `character.edit.basic.own`           |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja historii postaci (własnej)                                      | `character.edit.history.own`         |  ✅   |     ✅     |    ✅     |      ✅       |
| Zarządzanie magią (własną)                                             | `character.edit.magic.own`           |  ✅   |     ❌     |    ❌     |      ❌       |
| Zarządzanie zaklęciami (własnymi)                                      | `character.edit.spells.own`          |  ✅   |     ❌     |    ❌     |      ❌       |
| Zarządzanie umiejętnościami (własnymi)                                 | `character.edit.skills.own`          |  ✅   |     ❌     |    ❌     |      ❌       |
| Rozwijanie statystyk (własnych)                                        | `character.edit.stats.own`           |  ✅   |     ❌     |    ❌     |      ❌       |
| Zarządzanie przedmiotami (własnymi)                                    | `character.edit.items.own`           |  ✅   |     ❌     |    ❌     |      ❌       |
| Zarządzanie profesjami (własnymi)                                      | `character.edit.professions.own`     |  ✅   |     ❌     |    ❌     |      ❌       |
| Zarządzanie stylami walki (własnymi)                                   | `character.edit.combat_styles.own`   |  ✅   |     ❌     |    ❌     |      ❌       |
| Zatwierdzenie / odrzucenie karty postaci                               | `character.approve`                  |  ❌   |     ❌     |    ✅     |      ✅       |
| Edycja danych podstawowych (cudzych)                                   | `character.edit.basic.other`         |  ❌   |     ❌     |    ✅     |      ✅       |
| Edycja historii postaci (cudzej)                                       | `character.edit.history.other`       |  ❌   |     ❌     |    ✅     |      ✅       |
| Zarządzanie magią (cudzą)                                              | `character.edit.magic.other`         |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie zaklęciami (cudzymi)                                       | `character.edit.spells.other`        |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie umiejętnościami (cudzymi)                                  | `character.edit.skills.other`        |  ❌   |     ❌     |    ❌     |      ✅       |
| Edycja statystyk (cudzych)                                             | `character.edit.stats.other`         |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie przedmiotami (cudzymi)                                     | `character.edit.items.other`         |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie profesjami (cudzymi)                                       | `character.edit.professions.other`   |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie stylami walki (cudzymi)                                    | `character.edit.combat_styles.other` |  ❌   |     ❌     |    ❌     |      ✅       |
| Przyznawanie PD                                                        | `character.pd.grant`                 |  ❌   |     ✅     |    ✅     |      ✅       |
| Cofanie zakupów i korekty PD                                           | `character.pd.revert`                |  ❌   |     ❌     |    ❌     |      ✅       |
| Zakładanie profili służbowych i nadawanie ról                          | `character.role.assign`              |  ❌   |     ❌     |    ❌     |      ✅       |
| Usuwanie postaci                                                       | `character.delete`                   |  ❌   |     ❌     |    ❌     |      ✅       |
| **TREŚCI GRY**                                                         |                                      |       |            |           |               |
| Przeglądanie katalogu treści gry                                       | `game.view`                          |  ✅   |     ✅     |    ✅     |      ✅       |
| Zgłaszanie własnych treści (magie, zaklęcia, umiejętności, przedmioty) | `game.propose`                       |  ✅   |     ❌     |    ❌     |      ❌       |
| Zatwierdzanie i odrzucanie zgłoszeń                                    | `game.review`                        |  ❌   |     ❌     |    ✅     |      ✅       |
| Tworzenie treści systemowych i edycja zatwierdzonych                   | `game.manage`                        |  ❌   |     ❌     |    ❌     |      ✅       |
| **TYTUŁY**                                                             |                                      |       |            |           |               |
| Tworzenie, przyznawanie i odbieranie tytułów                           | `title.manage`                       |  ❌   |     ❌     |    ❌     |      ✅       |
| **MISJE I EVENTY**                                                     |                                      |       |            |           |               |
| Zgłaszanie własnej postaci                                             | `quest.join`                         |  ✅   |     ❌     |    ❌     |      ❌       |
| Tworzenie i prowadzenie (własnych)                                     | `quest.manage.own`                   |  ❌   |     ✅     |    ✅     |      ✅       |
| Zmiana i prowadzenie (cudzych)                                         | `quest.manage.other`                 |  ❌   |     ❌     |    ✅     |      ✅       |
| **ŚWIAT**                                                              |                                      |       |            |           |               |
| Bestiariusz: część opisowa                                             | `creature.view`                      |  ✅   |     ✅     |    ✅     |      ✅       |
| Bestiariusz: dane dla obsługi                                          | `creature.view.private`              |  ❌   |     ✅     |    ✅     |      ✅       |
| Dodawanie, edycja i usuwanie wpisów w bestiariuszu                     | `creature.manage`                    |  ❌   |     ✅     |    ✅     |      ✅       |
| Zmiana daty świata                                                     | `world.manage`                       |  ❌   |     ❌     |    ❌     |      ✅       |
| **GILDIE**                                                             |                                      |       |            |           |               |
| Zakładanie i edycja gildii                                             | `guild.manage`                       |  ❌   |     ❌     |    ❌     |      ✅       |
| **LOKACJE**                                                            |                                      |       |            |           |               |
| Dostęp do wszystkich lokacji „tylko dla członków"                      | `location.view.guild_restricted`     |  ❌   |     ✅     |    ✅     |      ✅       |
| **FORUM**                                                              |                                      |       |            |           |               |
| Zarządzanie kategoriami                                                | `category.manage`                    |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie działami                                                   | `section.manage`                     |  ❌   |     ❌     |    ❌     |      ✅       |
| Tworzenie wątków poza fabułą                                           | `thread.create`                      |  ✅   |     ✅     |    ✅     |      ✅       |
| Tworzenie wątków fabularnych (lokacji)                                 | `thread.create.roleplay`             |  ❌   |     ✅     |    ✅     |      ✅       |
| Zmiana tytułu własnego wątku                                           | `thread.edit.title.own`              |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja, przenoszenie i usuwanie wątków                                 | `thread.manage`                      |  ❌   |     ❌     |    ✅     |      ✅       |
| Zamykanie wątków                                                       | `thread.close`                       |  ❌   |     ❌     |    ✅     |      ✅       |
| Przyklejanie wątków                                                    | `thread.pin`                         |  ❌   |     ❌     |    ✅     |      ✅       |
| Pisanie postów                                                         | `post.create`                        |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja własnych postów                                                 | `post.edit.own`                      |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja cudzych postów                                                  | `post.edit.other`                    |  ❌   |     ❌     |    ✅     |      ✅       |
| Usuwanie postów                                                        | `post.delete`                        |  ❌   |     ❌     |    ✅     |      ✅       |
| Przenoszenie postów                                                    | `post.move`                          |  ❌   |     ❌     |    ✅     |      ✅       |
| Ukrywanie postów                                                       | `post.hide`                          |  ❌   |     ❌     |    ✅     |      ✅       |
| **TREŚĆ**                                                              |                                      |       |            |           |               |
| Podgląd wszystkich cudzych ukrytych fragmentów                         | `content.view.hidden`                |  ❌   |     ❌     |    ✅     |      ✅       |
| Podgląd cudzych `[mg]`, `[misja]`, `[dla]`, `[gildia]`                 | `content.view.gm`                    |  ❌   |     ✅     |    ✅     |      ✅       |
| Wstawianie `[misja]`                                                   | `content.use.mission`                |  ❌   |     ✅     |    ✅     |      ✅       |
| Wyszukiwanie w ukrytych fragmentach                                    | `content.search.hidden`              |  ❌   |     ❌     |    ✅     |      ✅       |

Klucze `character.edit.*.own` dla statystyk i posiadanych rzeczy oznaczają [zakup za PD](../data-model/pd.md#zakup), a `.other` — [ręczną zmianę](../data-model/pd.md#cofanie-i-korekty) bez kosztu.

[Profile służbowe](../data-model/character.md#profil-służbowy) nie są postaciami graczy, dlatego nie kupują za PD, nie zgłaszają treści i nie biorą udziału w misjach.

**Powiązane:** [roles.md](roles.md) · [model.md](model.md) · [Character](../data-model/character.md) · [PD](../data-model/pd.md) · [Zgłaszanie treści](../data-model/README.md#zgłaszanie-i-zatwierdzanie-treści)
