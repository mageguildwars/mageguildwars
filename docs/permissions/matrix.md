# Macierz uprawnień

> Legenda: ✅ — dozwolone &nbsp;|&nbsp; ❌ — niedozwolone

| Nazwa uprawnienia                               | Klucz uprawnienia                  | Nowy użytkownik | Gracz | Mistrz Gry | Moderator | Administrator | Zbanowany |
| ----------------------------------------------- | ---------------------------------- | :-------------: | :---: | :--------: | :-------: | :-----------: | :-------: |
| **PROFIL**                                      |                                    |                 |       |            |           |               |           |
| Podgląd profilu                                 | `profile.view`                     |       ✅        |  ✅   |     ✅     |    ✅     |      ✅       |    ✅     |
| Edycja danych podstawowych (własnych)           | `profile.edit.basic.own`           |       ✅        |  ✅   |     ✅     |    ✅     |      ✅       |    ❌     |
| Edycja powiadomień (własnych)                   | `profile.edit.notifications.own`   |       ✅        |  ✅   |     ✅     |    ✅     |      ✅       |    ❌     |
| Zmiana hasła (własnego)                         | `profile.password.change.own`      |       ✅        |  ✅   |     ✅     |    ✅     |      ✅       |    ❌     |
| Edycja danych podstawowych (cudzych)            | `profile.edit.basic.other`         |       ❌        |  ❌   |     ❌     |    ✅     |      ✅       |    ❌     |
| Edycja powiadomień (cudzych)                    | `profile.edit.notifications.other` |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Reset hasła (cudzego)                           | `profile.password.reset.other`     |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| **KARTA POSTACI**                               |                                    |                 |       |            |           |               |           |
| Podgląd zatwierdzonej karty postaci (cudzej)    | `character.view.other`             |       ✅        |  ✅   |     ✅     |    ✅     |      ✅       |    ✅     |
| Podgląd własnej karty postaci (w tym draft)     | `character.view.own`               |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ✅     |
| Podgląd niezatwierdzonej karty postaci (cudzej) | `character.view.other.draft`       |       ❌        |  ❌   |     ❌     |    ✅     |      ✅       |    ❌     |
| Utworzenie karty postaci                        | `character.create`                 |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Edycja danych podstawowych (własnych)           | `character.edit.basic.own`         |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Edycja historii postaci (własnej)               | `character.edit.history.own`       |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Zarządzanie magią (własną)                      | `character.edit.magic.own`         |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Zarządzanie zaklęciami (własnymi)               | `character.edit.spells.own`        |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Zarządzanie umiejętnościami (własnymi)          | `character.edit.skills.own`        |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Przydział statystyk (własnych)                  | `character.edit.stats.own`         |       ✅        |  ✅   |     ✅     |    ❌     |      ❌       |    ❌     |
| Zatwierdzenie / odrzucenie karty postaci        | `character.approve`                |       ❌        |  ❌   |     ❌     |    ✅     |      ✅       |    ❌     |
| Edycja danych podstawowych (cudzych)            | `character.edit.basic.other`       |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Edycja historii postaci (cudzej)                | `character.edit.history.other`     |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Zarządzanie magią (cudzą)                       | `character.edit.magic.other`       |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Zarządzanie zaklęciami (cudzymi)                | `character.edit.spells.other`      |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Zarządzanie umiejętnościami (cudzymi)           | `character.edit.skills.other`      |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| Edycja statystyk (cudzych)                      | `character.edit.stats.other`       |       ❌        |  ❌   |     ❌     |    ❌     |      ✅       |    ❌     |
| **LOKACJE**                                     |                                    |                 |       |            |           |               |           |
| Podgląd wszystkich lokacji „tylko dla członków" | `location.view.guild_restricted`   |       ❌        |  ❌   |     ✅     |    ✅     |      ✅       |    ❌     |

**Powiązane:** [roles.md](roles.md) · [model.md](model.md) · [Character](../data-model/character.md)
