# Dokumentacja MageGuildWars

Punkt wejścia do dokumentacji. **Nie czytaj wszystkiego** — wybierz pliki dotyczące zadania z tabeli poniżej.

| Plik                                                     | Zawartość                                                                                                         | Kiedy czytać                                                             |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [overview.md](overview.md)                               | Opis projektu, cel biznesowy, charakter aplikacji                                                                 | Pierwsze zapoznanie z projektem, decyzje produktowe                      |
| [architecture.md](architecture.md)                       | Stack, wersje, układ monorepo, ESLint/Prettier, lokalna baza, sekrety                                             | Setup, nowy moduł/pakiet, decyzje techniczne, lint, konfiguracja env     |
| [frontend.md](frontend.md)                               | Konwencje `apps/web`: Next.js, moduły i aliasy, nazewnictwo, shadcn/ui, pobieranie danych (TanStack Query, abort) | Przed pierwszym plikiem we froncie, `shadcn add`, pobieraniem danych     |
| [content-format.md](content-format.md)                   | BBCode: znaczniki, rodzaje ukrytej treści, zasady bezpieczeństwa                                                  | Edytor, wyświetlanie i zwracanie przez API dłuższych tekstów             |
| [design/index.html](design/index.html)                   | Makiety HTML ekranów — inspiracja wizualna, nie wzorzec 1:1 (zasady w `CLAUDE.md`, „Design”)                      | Przed projektowaniem nowego widoku                                       |
| [open-questions.md](open-questions.md)                   | Rzeczy do rozbudowania i niespójności w specyfikacji                                                              | Przed pracą nad obszarem, którego dotyczą; po wykryciu nowej niejasności |
| [permissions/roles.md](permissions/roles.md)             | 4 role postaci, profile służbowe, ban konta                                                                       | Rejestracja, zarządzanie użytkownikami                                   |
| [permissions/matrix.md](permissions/matrix.md)           | Macierz: klucz uprawnienia × rola                                                                                 | Implementacja endpointu / widoku chronionego uprawnieniem                |
| [permissions/model.md](permissions/model.md)             | Permission-based RBAC: klucze, rola postaci + blokady konta, goście, rozstrzyganie                                | Implementacja resolvera uprawnień, guardów                               |
| [data-model/README.md](data-model/README.md)             | Indeks encji, wzorzec `owner_*`, wspólne konwencje                                                                | Projektowanie schematu bazy, nawigacja po encjach                        |
| [data-model/user.md](data-model/user.md)                 | Konto systemowe                                                                                                   | Auth, profil                                                             |
| [data-model/character.md](data-model/character.md)       | Postać + cykl życia karty postaci                                                                                 | Karty postaci, zatwierdzanie, PD                                         |
| [data-model/permission.md](data-model/permission.md)     | Role, Permission, RolePermission, UserRestriction                                                                 | Schemat tabel uprawnień, seed ról                                        |
| [data-model/title.md](data-model/title.md)               | Tytuły (tylko napis) + CharacterTitle                                                                             | Tytuły postaci                                                           |
| [data-model/guild.md](data-model/guild.md)               | Gildia — ustalenia (szkic)                                                                                        | Gildie, lokacje gildyjne                                                 |
| [data-model/forum.md](data-model/forum.md)               | Kategorie, działy, wątki (lokacje), posty, nieprzeczytane, szkice, wyszukiwarka                                   | Forum, lokacje, pisanie postów                                           |
| [data-model/notification.md](data-model/notification.md) | Obserwowanie wątków i powiadomienia                                                                               | Powiadomienia                                                            |
| [data-model/magic.md](data-model/magic.md)               | Magia + MagicLevel                                                                                                | Magie                                                                    |
| [data-model/spell.md](data-model/spell.md)               | Zaklęcie + SpellLevel                                                                                             | Zaklęcia                                                                 |
| [data-model/skill.md](data-model/skill.md)               | Umiejętność + SkillLevel                                                                                          | Umiejętności                                                             |
| [data-model/item.md](data-model/item.md)                 | Przedmiot                                                                                                         | Przedmioty, broń                                                         |
| [data-model/profession.md](data-model/profession.md)     | Profesja + ProfessionLevel                                                                                        | Profesje                                                                 |
| [data-model/condition.md](data-model/condition.md)       | Wymagania (Rule Builder)                                                                                          | Warunki odblokowania czegokolwiek                                        |
| [data-model/effect.md](data-model/effect.md)             | Bonusy i efekty                                                                                                   | Bonusy z profesji, zaklęć, przedmiotów                                   |

## Konwencje

- Dokumentacja po polsku; jeden plik = jedna encja / jeden temat. Sub-modele (poziomy) w pliku encji nadrzędnej.
- Każdy plik kończy się linią **Powiązane:** z linkami do powiązanych plików.
- Zmiana modelu lub uprawnień → aktualizacja właściwego pliku w tym samym commicie co kod.
- Nowa niejasność → punkt w [open-questions.md](open-questions.md); rozstrzygnięcie → aktualizacja pliku i usunięcie punktu.
