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
- [x] [Pierwsza postać](data-model/character.md#pierwsza-postać) (imię, gildia i opcjonalne nazwisko) i przełączanie aktywnej postaci
- [x] Pierwszy Administrator (`admin:create`)
- [x] Ekrany: logowanie, rejestracja, reset hasła, potwierdzenie adresu, pierwsza postać, ban, menu konta
- [x] Sprawdzenie ekranów na szerokości telefonu

## Faza 2: ustawienia konta i moderacja

### A. Własne konto

- [x] Zmiana hasła — kończy wszystkie sesje poza bieżącą
- [x] Zmiana loginu
- [x] [Zmiana adresu e-mail](data-model/user.md#zmiana-adresu-e-mail)

### B. Moderacja

- [x] [Hierarchia kont](permissions/model.md#ograniczenia-poza-macierzą)
- [x] [Lista kont](data-model/user.md#zarządzanie-cudzym-kontem) z wyszukiwaniem
- [x] [Profil konta](data-model/user.md#profil) z loginem i adresem dla Moderatora i Administratora
- [x] Banowanie i zdejmowanie bana
- [x] [Blokady konta](permissions/model.md#blokady-konta)
- [x] [Zmiana cudzego loginu i adresu, reset cudzego hasła](data-model/user.md#zarządzanie-cudzym-kontem)
- [x] [Usuwanie konta](data-model/user.md#usuwanie-konta) (anonimizacja)
- [x] Zakładanie [profili służbowych](data-model/character.md#profil-służbowy) i zmiana ich roli

### C. Logowanie przez Google

- [x] [Logowanie przez Google](data-model/user.md#logowanie-przez-google)

## Faza 3: gildie i karta postaci

### A. BBCode

- [x] [BBCode](content-format.md): parser, walidacja, wycinanie ukrytej treści, wyświetlanie i edytor

### B. Obrazki i gildie

- [x] [Obrazki](data-model/README.md#obrazki): link lub wgrany plik
- [x] [Gildie](data-model/guild.md): lista, strona i edycja
- [x] [Kto widzi ukrytą treść](content-format.md#ukryta-treść) i wybór gildii w `[gildia=…]`

### C. Pola karty

- [x] Pola [karty postaci](data-model/character.md) i ich edycja, także avatar i sygnatura profili służbowych
- [x] Wybór postaci w `[dla=…]`, sprawdzanie przy zapisie, czy wskazana postać istnieje i kto może wstawić `[misja]`

### D. Zatwierdzanie

- [x] [Składanie](data-model/character.md#składanie-karty) i [zatwierdzanie](data-model/character.md#decyzja) karty, bez [PD na start](data-model/pd.md#przyznawanie)
- [x] [Część publiczna](data-model/character.md#część-publiczna-i-prywatna) karty i członkowie na stronie gildii

### E. Usuwanie postaci i tytuły

- [x] [Usuwanie postaci](data-model/character.md#usuwanie-postaci), także odbieranie profili służbowych, bez dopisku „(Gracz)” przy postach (faza 4)
- [x] [Tytuły](data-model/title.md)

### F. Dwa etapy zatwierdzania

- [x] [Osobne zatwierdzenie historii i całej karty](data-model/character.md#cykl-życia-karty-postaci)
- [x] [PD na start](data-model/pd.md#przyznawanie) przy zatwierdzaniu historii, saldo na karcie

## Faza 4: forum

- [ ] [Kategorie, działy, wątki i posty](data-model/forum.md), także dopisek „(Gracz)” przy [usuniętych postaciach](data-model/character.md#usuwanie-postaci)
- [ ] [Dostęp do działów](permissions/model.md#dostęp-do-działów) i [lokacje „tylko dla członków”](permissions/model.md#lokacje-tylko-dla-członków)
- [ ] Moderacja wątków i postów
- [ ] Nieprzeczytane, szkice i wyszukiwarka
- [ ] [Obserwowanie wątków i powiadomienia](data-model/notification.md) z ustawieniami. Jest już: kolumny ustawień na koncie

## Faza 5: treści gry i rozwój postaci

- [ ] [Magie](data-model/magic.md), [zaklęcia](data-model/spell.md), [umiejętności](data-model/skill.md), [przedmioty](data-model/item.md), [profesje](data-model/profession.md) i [style walki](data-model/combat-style.md)
- [ ] [Wymagania](data-model/condition.md) i [bonusy](data-model/effect.md)
- [ ] [Zgłaszanie i zatwierdzanie treści](data-model/README.md#zgłaszanie-i-zatwierdzanie-treści)
- [ ] [Statystyki](data-model/stats.md)
- [ ] [PD](data-model/pd.md): przyznawanie, zakupy, cofanie (także przez gracza przed zatwierdzeniem całej karty), historia. Także sposób przyznania PD na start postaciom zatwierdzonym, zanim je wprowadzono. Jest już: PD na start, saldo i tabela historii z kolumnami, których wymagają
- [ ] [Część prywatna](data-model/character.md#część-publiczna-i-prywatna) karty

## Faza 6: świat

- [ ] [Misje i eventy](data-model/quest.md)
- [ ] [Bestiariusz](data-model/creature.md)
- [ ] [Data świata](data-model/world.md)

**Powiązane:** [Opis projektu](overview.md) · [Architektura](architecture.md) · [Otwarte kwestie](open-questions.md)
