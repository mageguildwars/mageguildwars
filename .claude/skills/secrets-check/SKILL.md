---
name: secrets-check
description: Sprawdza, czy zmiany nie zawierają adresów IP, kluczy API, haseł ani innych wrażliwych danych. Użyj po zakończeniu części fazy lub całej fazy (zależnie od wyboru zapisanego w planie), zanim zgłosisz pracę jako gotową do commita, oraz gdy użytkownik poprosi o kontrolę sekretów.
---

# Kontrola sekretów przed commitem

Repozytorium jest publiczne: co raz trafi do historii na GitHubie, uznajemy za ujawnione. Skaner łapie znane formaty, a przegląd to, czego wzorzec nie rozpozna. Wykonaj oba kroki, nawet gdy pierwszy nic nie znajdzie.

## 1. Skaner

Uruchom `pnpm secrets:check`. Sprawdza całe repo poza plikami z `.gitignore` i maskuje znalezione wartości. Kod wyjścia różny od 0 oznacza znalezisko albo błąd skanera: przeczytaj, które z nich. Skan, który się nie wykonał, nie jest wynikiem „czysto”.

## 2. Przegląd zmian

Zakres to wszystko, co może trafić do commita lub na GitHuba:

- `git status --short` — lista zmian; nowe pliki przeczytaj w całości, bo `git diff` ich nie pokazuje,
- `git diff HEAD` — zmiany niezacommitowane,
- `git log -p origin/master..HEAD` — commity z brancha; sekret usunięty w późniejszym commicie nadal jest w historii.

Szukaj:

- haseł, tokenów i kluczy w nietypowej postaci: krótkich, sklejanych, zakodowanych, w komentarzach, testach, migracjach i dokumentacji,
- prawdziwych wartości w `.env.example` (dozwolone tylko bezpieczne wartości lokalne),
- adresów IPv6, domen, portów i ścieżek prawdziwych serwerów,
- nazw narzędzi infrastruktury — listę masz w pamięci asystenta; nie przepisuj jej do repo ani do tego pliku,
- prawdziwych adresów e-mail i danych osób (w przykładach używamy domeny `example.test`),
- sekretów w `NEXT_PUBLIC_*` oraz logowania konfiguracji, haseł, tokenów lub ciasteczek,
- plików, których nie powinno być w repo: zrzutów bazy, logów, kluczy, eksportów.

## 3. Raport

Dla każdego znaleziska podaj plik i linię, rodzaj danych i proponowaną poprawkę. **Nigdy nie cytuj samej wartości.** Zakończ jednym z werdyktów:

- **Czysto** — można commitować,
- **Nie commituj** — lista rzeczy do poprawienia.

Wartości, które sam wpisałeś w tej sesji, popraw od razu i uruchom kontrolę ponownie. Resztę zostaw do decyzji użytkownika.

## Zasady

- Nie otwieraj plików `.env.development`, `.env.production` ani innych `.env*` poza `.env.example`.
- Nie commituj, nie pushuj i nie zmieniaj historii — to robi użytkownik.
- Nie dodawaj wyjątków do `.secretlintrc.json` ani `.secretlintignore` bez zgody użytkownika; pokaż znalezisko i uzasadnij, dlaczego to fałszywy alarm.
- Sekret, który jest już w commicie wypchniętym na GitHuba, trzeba wymienić na nowy. Samo usunięcie z kodu nie wystarcza.
