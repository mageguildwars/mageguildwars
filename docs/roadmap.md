# Plan prac

Kolejność faz wynika z zależności: każda korzysta z tego, co powstało wcześniej. Zakres encji i zasad opisują pliki z [indeksu](README.md).

**Jak używać tej listy:**

- Zacznij od pierwszego niezaznaczonego punktu. Zaznaczonych nie planuj od nowa.
- Punkt zaznaczamy w tej samej zmianie co kod, gdy działa i ma testy. Zrobiony częściowo zostaje pusty, z dopiskiem „Jest już: …”.
- Fazy od 3 są rozpisane ogólnie. Podziel je na mniejsze punkty przy planowaniu danej fazy.
- Przed fazą sprawdź [otwarte kwestie](open-questions.md), które jej dotyczą.

## Faza 1: konta i uprawnienia

- [x] Schemat bazy i pierwsza migracja: konta, [sesje i linki](data-model/auth.md), [uprawnienia](data-model/permission.md), postać (na razie bez pól karty)
- [x] Rejestracja, potwierdzenie adresu, logowanie i wylogowanie
- [x] Reset zapomnianego hasła linkiem z e-maila
- [x] Usuwanie niepotwierdzonych kont oraz wygasłych sesji i linków
- [x] [Macierz uprawnień](permissions/matrix.md) w kodzie, `db:seed`, [rozstrzyganie](permissions/model.md#rozstrzyganie) i ochrona endpointów
- [x] Ochrona przed CSRF, CORS i limity zapytań
- [x] [Pierwsza postać](data-model/character.md#pierwsza-postać) (samo imię) i przełączanie aktywnej postaci
- [x] Pierwszy Administrator (`admin:create`)
- [x] Ekrany: logowanie, rejestracja, reset hasła, potwierdzenie adresu, pierwsza postać, ban, menu konta
- [x] Sprawdzenie ekranów na szerokości telefonu

## Faza 2: ustawienia konta i moderacja

### A. Własne konto

- [x] Zmiana hasła — kończy wszystkie sesje poza bieżącą
- [x] Zmiana loginu
- [x] [Zmiana adresu e-mail](data-model/user.md#zmiana-adresu-e-mail)

### B. Moderacja

- [ ] [Hierarchia kont](permissions/model.md#ograniczenia-poza-macierzą) — potrzebna przed banami, blokadami i edycją cudzych kont
- [ ] [Profil konta](data-model/user.md#profil). Jest już: lista zatwierdzonych postaci; brakuje loginu i adresu dla Moderatora i Administratora
- [ ] Banowanie i zdejmowanie bana. Jest już: egzekwowanie bana i ekran z powodem
- [ ] [Blokady konta](permissions/model.md#blokady-konta). Jest już: tabela i egzekwowanie
- [ ] Zmiana cudzych danych podstawowych i reset cudzego hasła
- [ ] [Usuwanie konta](data-model/user.md#usuwanie-konta) (anonimizacja)
- [ ] Zakładanie [profili służbowych](data-model/character.md#profil-służbowy). Jest już: tylko pierwszy Administrator

### C. Logowanie przez Google

- [ ] Logowanie przez Google. Jest już: kolumny `google_id` i `auth_provider`

## Faza 3: gildie i karta postaci

- [ ] [Gildie](data-model/guild.md)
- [ ] [Obrazki](data-model/README.md#obrazki): link lub wgrany plik
- [ ] [BBCode](content-format.md): parser, wyświetlanie, edytor
- [ ] Pola [karty postaci](data-model/character.md) i ich edycja
- [ ] [Składanie](data-model/character.md#składanie-karty) i [zatwierdzanie](data-model/character.md#cykl-życia-karty-postaci) karty. Jest już: kolumna `status`
- [ ] [Część publiczna i prywatna](data-model/character.md#część-publiczna-i-prywatna) karty
- [ ] [Usuwanie postaci](data-model/character.md#usuwanie-postaci). Jest już: kolumna `deleted_at` i zwalnianie imienia; zmiany aktywnej postaci po usunięciu jeszcze nie ma
- [ ] [Tytuły](data-model/title.md)

## Faza 4: forum

- [ ] [Kategorie, działy, wątki i posty](data-model/forum.md)
- [ ] [Dostęp do działów](permissions/model.md#dostęp-do-działów) i [lokacje „tylko dla członków”](permissions/model.md#lokacje-tylko-dla-członków)
- [ ] Moderacja wątków i postów
- [ ] Nieprzeczytane, szkice i wyszukiwarka
- [ ] [Obserwowanie wątków i powiadomienia](data-model/notification.md) z ustawieniami. Jest już: kolumny ustawień na koncie

## Faza 5: treści gry i rozwój postaci

- [ ] [Magie](data-model/magic.md), [zaklęcia](data-model/spell.md), [umiejętności](data-model/skill.md), [przedmioty](data-model/item.md), [profesje](data-model/profession.md) i [style walki](data-model/combat-style.md)
- [ ] [Wymagania](data-model/condition.md) i [bonusy](data-model/effect.md)
- [ ] [Zgłaszanie i zatwierdzanie treści](data-model/README.md#zgłaszanie-i-zatwierdzanie-treści)
- [ ] [Statystyki](data-model/stats.md)
- [ ] [PD](data-model/pd.md): przyznawanie, zakupy, cofanie, historia

## Faza 6: świat

- [ ] [Misje i eventy](data-model/quest.md)
- [ ] [Bestiariusz](data-model/creature.md)
- [ ] [Data świata](data-model/world.md)

**Powiązane:** [Opis projektu](overview.md) · [Architektura](architecture.md) · [Otwarte kwestie](open-questions.md)
