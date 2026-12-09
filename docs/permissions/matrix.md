# Macierz uprawnień

> Legenda: ✅ — dozwolone &nbsp;|&nbsp; ❌ — niedozwolone
>
> Kolumny to role postaci. Ban i blokady dotyczą konta, a dodatkowe ograniczenia opisuje [model uprawnień](model.md#ograniczenia-poza-macierzą). Niezalogowanych macierz nie obejmuje — patrz [Goście](model.md#goście).

| Nazwa uprawnienia                                      | Klucz uprawnienia                  | Gracz | Mistrz Gry | Moderator | Administrator |
| ------------------------------------------------------ | ---------------------------------- | :---: | :--------: | :-------: | :-----------: |
| **PROFIL**                                             |                                    |       |            |           |               |
| Podgląd profilu                                        | `profile.view`                     |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja danych podstawowych (własnych)                  | `profile.edit.basic.own`           |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja powiadomień (własnych)                          | `profile.edit.notifications.own`   |  ✅   |     ✅     |    ✅     |      ✅       |
| Zmiana hasła (własnego)                                | `profile.password.change.own`      |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja danych podstawowych (cudzych)                   | `profile.edit.basic.other`         |  ❌   |     ❌     |    ✅     |      ✅       |
| Edycja powiadomień (cudzych)                           | `profile.edit.notifications.other` |  ❌   |     ❌     |    ❌     |      ✅       |
| Reset hasła (cudzego)                                  | `profile.password.reset.other`     |  ❌   |     ❌     |    ❌     |      ✅       |
| **KONTA**                                              |                                    |       |            |           |               |
| Banowanie konta                                        | `user.ban`                         |  ❌   |     ❌     |    ✅     |      ✅       |
| Nakładanie blokad na konto                             | `user.restrict`                    |  ❌   |     ❌     |    ✅     |      ✅       |
| Usuwanie konta (anonimizacja)                          | `user.delete`                      |  ❌   |     ❌     |    ❌     |      ✅       |
| **KARTA POSTACI**                                      |                                    |       |            |           |               |
| Podgląd zatwierdzonej karty postaci (cudzej)           | `character.view.other`             |  ✅   |     ✅     |    ✅     |      ✅       |
| Podgląd własnej karty postaci (w tym draft)            | `character.view.own`               |  ✅   |     ✅     |    ✅     |      ✅       |
| Podgląd niezatwierdzonej karty postaci (cudzej)        | `character.view.other.draft`       |  ❌   |     ❌     |    ✅     |      ✅       |
| Utworzenie karty postaci                               | `character.create`                 |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja danych podstawowych (własnych)                  | `character.edit.basic.own`         |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja historii postaci (własnej)                      | `character.edit.history.own`       |  ✅   |     ✅     |    ✅     |      ✅       |
| Zarządzanie magią (własną)                             | `character.edit.magic.own`         |  ✅   |     ✅     |    ✅     |      ✅       |
| Zarządzanie zaklęciami (własnymi)                      | `character.edit.spells.own`        |  ✅   |     ✅     |    ✅     |      ✅       |
| Zarządzanie umiejętnościami (własnymi)                 | `character.edit.skills.own`        |  ✅   |     ✅     |    ✅     |      ✅       |
| Przydział statystyk (własnych)                         | `character.edit.stats.own`         |  ✅   |     ✅     |    ✅     |      ✅       |
| Zatwierdzenie / odrzucenie karty postaci               | `character.approve`                |  ❌   |     ❌     |    ✅     |      ✅       |
| Edycja danych podstawowych (cudzych)                   | `character.edit.basic.other`       |  ❌   |     ❌     |    ✅     |      ✅       |
| Edycja historii postaci (cudzej)                       | `character.edit.history.other`     |  ❌   |     ❌     |    ✅     |      ✅       |
| Zarządzanie magią (cudzą)                              | `character.edit.magic.other`       |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie zaklęciami (cudzymi)                       | `character.edit.spells.other`      |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie umiejętnościami (cudzymi)                  | `character.edit.skills.other`      |  ❌   |     ❌     |    ❌     |      ✅       |
| Edycja statystyk (cudzych)                             | `character.edit.stats.other`       |  ❌   |     ❌     |    ❌     |      ✅       |
| Zakładanie profili służbowych i nadawanie ról          | `character.role.assign`            |  ❌   |     ❌     |    ❌     |      ✅       |
| Usuwanie postaci                                       | `character.delete`                 |  ❌   |     ❌     |    ❌     |      ✅       |
| **GILDIE**                                             |                                    |       |            |           |               |
| Zakładanie i edycja gildii                             | `guild.manage`                     |  ❌   |     ❌     |    ❌     |      ✅       |
| **LOKACJE**                                            |                                    |       |            |           |               |
| Dostęp do wszystkich lokacji „tylko dla członków"      | `location.view.guild_restricted`   |  ❌   |     ✅     |    ✅     |      ✅       |
| **FORUM**                                              |                                    |       |            |           |               |
| Zarządzanie kategoriami                                | `category.manage`                  |  ❌   |     ❌     |    ❌     |      ✅       |
| Zarządzanie działami                                   | `section.manage`                   |  ❌   |     ❌     |    ❌     |      ✅       |
| Tworzenie wątków poza fabułą                           | `thread.create`                    |  ✅   |     ✅     |    ✅     |      ✅       |
| Tworzenie wątków fabularnych (lokacji)                 | `thread.create.roleplay`           |  ❌   |     ✅     |    ✅     |      ✅       |
| Zmiana tytułu własnego wątku                           | `thread.edit.title.own`            |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja, przenoszenie i usuwanie wątków                 | `thread.manage`                    |  ❌   |     ❌     |    ✅     |      ✅       |
| Zamykanie wątków                                       | `thread.close`                     |  ❌   |     ❌     |    ✅     |      ✅       |
| Przyklejanie wątków                                    | `thread.pin`                       |  ❌   |     ❌     |    ✅     |      ✅       |
| Pisanie postów                                         | `post.create`                      |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja własnych postów                                 | `post.edit.own`                    |  ✅   |     ✅     |    ✅     |      ✅       |
| Edycja cudzych postów                                  | `post.edit.other`                  |  ❌   |     ❌     |    ✅     |      ✅       |
| Usuwanie postów                                        | `post.delete`                      |  ❌   |     ❌     |    ✅     |      ✅       |
| Przenoszenie postów                                    | `post.move`                        |  ❌   |     ❌     |    ✅     |      ✅       |
| Ukrywanie postów                                       | `post.hide`                        |  ❌   |     ❌     |    ✅     |      ✅       |
| **TREŚĆ**                                              |                                    |       |            |           |               |
| Podgląd wszystkich cudzych ukrytych fragmentów         | `content.view.hidden`              |  ❌   |     ❌     |    ✅     |      ✅       |
| Podgląd cudzych `[mg]`, `[misja]`, `[dla]`, `[gildia]` | `content.view.gm`                  |  ❌   |     ✅     |    ✅     |      ✅       |
| Wstawianie `[misja]`                                   | `content.use.mission`              |  ❌   |     ✅     |    ✅     |      ✅       |
| Wyszukiwanie w ukrytych fragmentach                    | `content.search.hidden`            |  ❌   |     ❌     |    ✅     |      ✅       |

**Powiązane:** [roles.md](roles.md) · [model.md](model.md) · [Character](../data-model/character.md)
