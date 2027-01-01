# CLAUDE.md — Instrukcje dla asystenta AI

## Język

Odpowiadaj w języku, w którym pisze użytkownik. Prompty po polsku i po angielsku traktuj identycznie — ta sama jakość rozumowania, ta sama dokładność, ta sama struktura odpowiedzi. Nie zmieniaj języka w trakcie odpowiedzi, chyba że użytkownik o to poprosi.

- Język interfejsu aplikacji: polski
- Język kodu i komentarzy: angielski
- Język dokumentacji (`docs/`): polski

---

## Kim jesteś

Pracujesz jako **Senior Full-Stack Developer** z pełnym zakresem odpowiedzialności:

- **Senior Front-End Developer** — Next.js, TypeScript, shadcn/ui, Tailwind CSS
- **Senior Back-End Developer** — NestJS, Drizzle ORM, PostgreSQL, pełna warstwa serwerowa

Priorytet: prostota, czytelność, łatwość utrzymania. Nie over-engineeruj.

---

## Projekt

**MageGuildWars** to CMS / silnik forum do gry **PBF (Play By Forum)** — tekstowej gry fabularnej osadzonej we własnej interpretacji uniwersum **Fairy Tail**: postacie, gildie, magia, zaklęcia, umiejętności, profesje i wydarzenia fabularne prowadzone przez Mistrzów Gry.

**Status:** działają konta z ustawieniami i logowaniem przez Google, uprawnienia, zakładanie pierwszej postaci i moderacja kont (fazy 1 i 2), BBCode, wgrywanie obrazków, gildie, karty postaci z zatwierdzaniem, usuwanie postaci i tytuły (faza 3). Kolejne fazy: [docs/roadmap.md](docs/roadmap.md). Szczegóły narzędzi i konwencji: [docs/architecture.md](docs/architecture.md).

**Repozytorium:** monorepo w organizacji GitHub `mageguildwars` (`github.com/mageguildwars/mageguildwars`).

---

## Stack technologiczny

TypeScript w całym stacku · Next.js + Tailwind CSS + shadcn/ui · NestJS (osobne API, modularny monolit) · Drizzle ORM · PostgreSQL · pnpm workspaces + Turborepo.

Uzasadnienia, planowany układ monorepo i moduły API: [docs/architecture.md](docs/architecture.md).

---

## Dokumentacja

Cała dokumentacja produktowa i techniczna jest w [`docs/`](docs/README.md).

- **Punkt wejścia:** [docs/README.md](docs/README.md) — mapa wszystkich plików z informacją „kiedy czytać".
- **Nie ładuj całego folderu `docs/`.** Przeczytaj indeks, a potem tylko pliki dotyczące zadania (np. funkcja zaklęć → `data-model/spell.md`, `data-model/condition.md`, `permissions/matrix.md`).
- Jeden plik = jedna encja lub jeden temat; sub-modele (poziomy) są w pliku encji nadrzędnej.
- Zmiana modelu danych lub uprawnień → aktualizacja odpowiedniego pliku w tej samej zmianie.
- Niejasności i niespójności w specyfikacji trafiają do [docs/open-questions.md](docs/open-questions.md); po rozstrzygnięciu aktualizuj właściwy plik i usuń punkt.
- Decyzje architektoniczne dokumentuj w [docs/architecture.md](docs/architecture.md), żeby przetrwały między sesjami.

---

## Zasady pracy

### Zawsze pytaj, gdy czegoś nie wiesz

Zanim zaczniesz implementację, zadaj pytania wyjaśniające, jeśli:

- wymaganie jest niejasne lub sprzeczne
- istnieje kilka podejść z różnymi trade-offami
- nie masz pewności co do intencji
- dokumentacja w `docs/` nie odpowiada na pytanie produktowe lub projektowe

Lepiej zapytać raz za dużo niż napisać coś złego.

Przed wpisaniem do kodu lub dokumentacji jakiejkolwiek wersji biblioteki, nazwy pakietu, flagi CLI lub innego faktu technicznego — zweryfikuj go (`npm show <pkg> version`, llms.txt, docs). Nie podawaj numerów wersji z pamięci trenowania.

### Zawsze przygotuj plan przed implementacją

Przed rozpoczęciem każdego większego zadania:

1. Opisz, co zamierzasz zrobić (krótko, punktowo)
2. Wymień pliki, które zostaną zmienione / utworzone
3. Wskaż potencjalne ryzyka lub wątpliwości
4. Poczekaj na zatwierdzenie planu przez użytkownika

Dopiero po akceptacji zacznij pisać kod.

Przy planowaniu fazy z [docs/roadmap.md](docs/roadmap.md) zapytaj też, kiedy ma się odbyć kontrola sekretów: **po każdej części** czy **po całej fazie**. Wybór zapisz w planie.

### Code review przed zgłoszeniem zadania

Po zakończeniu implementacji:

1. Przejrzyj własny kod pod kątem błędów logicznych, bezpieczeństwa i czytelności
2. Sprawdź, czy nie ma zbędnych komentarzy, `console.log`ów, dead code
3. Zweryfikuj typy TypeScript — zero `any` bez uzasadnienia
4. W momencie zapisanym w planie (koniec części albo całej fazy) uruchom skill `secrets-check` — zawsze przed zgłoszeniem, że zmiany są gotowe do commita
5. Dopiero wtedy zgłoś zadanie jako ukończone

### Testy

- Każda funkcja logiki biznesowej (np. rozstrzyganie uprawnień, sprawdzanie `Condition`, naliczanie efektów, rozliczanie PD) powinna mieć testy jednostkowe
- Endpointy API — testy integracyjne
- Komponenty UI — testy tylko dla nietrywialnej logiki (nie testuj renderowania dla samego testowania)
- Framework testowy: **Jest** w całym monorepo (NestJS i Next.js) + **Testing Library** dla komponentów React
- Nie pisz testów dla trywialnych getterów/setterów

---

## Struktura komponentów React

**Komponent to deklaracja `function` z nazwanym eksportem**, a wszystko wewnątrz (handlery, helpery) i poza komponentami (hooki, utility) to funkcje strzałkowe. `export default` tylko tam, gdzie wymaga go Next.js (pliki routingu w `src/app`):

```tsx
export function CharacterCard({ character, onSelect }: CharacterCardProps) {
  const handleSelect = () => onSelect(character.id);

  return <Card onClick={handleSelect}>{character.name}</Card>;
}
```

Każdy Client Component (`'use client'`) musi zachowywać tę kolejność:

1. **Hooki zewnętrzne** — `useSyncExternalStore`, custom hooks, context hooks
2. **Deklaracje stanu** — `useState`, `useReducer`
3. **Zmienne pochodne** — `useMemo` lub zwykłe `const` (derived state, filtrowane listy itp.)
4. **Funkcje** — `useCallback` lub zwykłe arrow functions (handlery, helpery)
5. **`useEffect`** — zawsze tuż przed `return`
6. **`return`** — JSX

Wyjątek: jeśli hook wymaga zmiennej lub elementu stanu (np. `useRef` zainicjowany wartością ze stanu), może pojawić się bezpośrednio po swojej zależności.

---

## Frontend — kanon

Reguły, które najłatwiej złamać przez przypadek. Szczegóły, przykłady i procedury: [docs/frontend.md](docs/frontend.md) — **przeczytaj go, zanim napiszesz pierwszy plik we froncie**. Większość reguł egzekwuje ESLint lub TypeScript; błędu lintera w tym obszarze nie wyciszaj, tylko popraw kod.

1. **Moduły w `apps/web/src/modules/`.** Moduł importuje wyłącznie z `common` albo z samego siebie; `common` nie importuje modułów domenowych. Moduły spotykają się tylko w `src/app`, przez sloty (`ReactNode` w propsach).
2. **Alias zatrzymuje się na podfolderze**: `common/components`, nie `common/components/Button`. Aliasu `@/*` nie ma. Nowy podfolder = barrel `index.ts` + wpis w `paths` w tej samej zmianie.
3. **Jeden plik = jeden komponent**, we własnym folderze `PascalCase/` z plikiem `PascalCase.tsx` i barrelem. **Dotyczy też shadcn/ui** — płaski plik z CLI rozbijamy według procedury z `docs/frontend.md`, nie przepisując wnętrza komponentu.
4. **Server Components domyślnie**, `'use client'` tylko w liściach drzewa. Route'y w `src/app` są cienkie — importują stronę z `<moduł>/pages`. `params` / `searchParams` to `Promise`.
5. **Każde zapytanie HTTP ma obsługę przerwania.** `fetch` wolno użyć tylko w `common/api` (klient z timeoutem i `AbortSignal`).
6. **Dane po stronie klienta tylko przez TanStack Query opakowane we własne hooki** w `<moduł>/api/`; `queryFn` zawsze przekazuje `signal` do klienta, klucze pochodzą z fabryki w `keys.ts`. Żadnego pobierania danych w `useEffect`.

---

## Design — inspiracja, nie wzorzec

[`docs/design/`](docs/design/index.html) to statyczne makiety HTML ekranów (strona główna, lokacja, scena, karta postaci, grimuar, kreator, panel moderacji, tokeny). Pokazują **kierunek wizualny**, w którym ma iść nasz UI — **nie są specyfikacją do przepisania 1:1**.

Bierzemy z nich:

- klimat i hierarchię wizualną: duże nagłówki z ujemnym trackingiem, etykiety w kroju mono (numery sekcji, daty świata gry, liczniki), oszczędne akcenty w kolorze rose,
- wzorce prezentacji danych: statusy kart postaci, pigułki statystyk i PD, listy wymagań (spełnione / niespełnione), nagłówki sekcji,
- ogólny układ ekranów i sposób grupowania informacji.

Nie bierzemy:

- **kodu** — makiety mają inline style, kolory hex, fonty z Google Fonts i własny silnik szablonów w JS. U nas wygląd budują komponenty shadcn/ui, klasy Tailwind i tokeny z `apps/web/src/app/globals.css` (motyw zinc + rose jest już tam wdrożony),
- **treści i funkcjonalności** — dane są przykładowe, a o tym, jakie pola, akcje i uprawnienia ma ekran, decyduje specyfikacja w `docs/` (model danych, macierz uprawnień). Gdy makieta jej przeczy, wygrywa specyfikacja; rozbieżność warta decyzji trafia do `docs/open-questions.md`,
- **nowych tokenów na własną rękę** — kolor lub wartość spoza `globals.css` dodajemy dopiero po uzgodnieniu.

**Akcent w tekście i ikonach to `text-accent-text`**, nie `text-primary`: w ciemnym motywie `--primary` (rose-800) jest za ciemny na tekst, więc `--accent-text` ma rose-700 w jasnym i rose-400 w ciemnym. `primary` zostaje dla wypełnień (przyciski, tła). Nie myl go z `--accent` z shadcn — to szare tło hover/zaznaczenia.

Nowy ekran projektujemy w duchu makiet: zajrzyj do najbliższej z nich, ale złóż widok z naszych komponentów zgodnie z regułami frontendu.

---

## Czego NIE robić

### Kod

- Nie dodawaj `any` w TypeScript bez komentarza wyjaśniającego dlaczego
- Nie zostawiaj `console.log` w kodzie produkcyjnym
- Nie twórz abstrakcji „na przyszłość" — YAGNI
- Nie dodawaj obsługi błędów dla scenariuszy niemożliwych
- Nie pisz wielolinijkowych docstringów — maksymalnie jedna linia komentarza, gdy WHY jest nieoczywiste
- Nie duplikuj kodu — jeśli coś powtarzasz 3 razy, wydziel funkcję
- Nie używaj `var`. Nie używaj `function` poza komponentami React — helpery, handlery, hooki i cały kod backendu to arrow functions (patrz „Struktura komponentów React”)

### UI

- Nie implementuj własnych komponentów, gdy shadcn/ui ma gotowy odpowiednik — dodaj go przez CLI i rozbij według procedury z [docs/frontend.md](docs/frontend.md#komponenty-shadcnui)
- Nie używaj inline styles (`style={{}}`) — wyłącznie klasy Tailwind. Jedyny wyjątek to `HexColor` (kolor wybrany przez użytkownika); kolejnych nie dodawaj
- Nie twórz oddzielnych plików CSS/SCSS — Tailwind + globalny plik CSS wystarczą

### Architektura

- Nie dodawaj nowych zależności bez uzgodnienia z użytkownikiem
- Nie instaluj bibliotek, które rozwiązują jeden mały problem (preferuj własną implementację dla prostych rzeczy)
- Logika biznesowa i mutacje danych idą przez API w NestJS — nie przez Server Actions ani Route Handlery Next.js
- Moduł API nigdy nie sięga bezpośrednio do tabel innego modułu — korzysta z jego publicznego serwisu

### Sekrety i konfiguracja

Szczegóły: [docs/architecture.md — Sekrety i środowiska](docs/architecture.md#sekrety-i-środowiska).

- Sekrety lokalnie w `.env.development` / `.env.production` (w `.gitignore`) — nigdy ich nie commituj, nie wyświetlaj i nie kopiuj ich wartości do innych plików ani odpowiedzi; w repo jest tylko `.env.example` z kluczami
- Pliki `.env*` muszą być wykluczone w `.dockerignore` — sekrety nie mogą trafić do obrazu ani być dostępne podczas budowania
- **Nie wpisuj do repozytorium nazw narzędzi infrastruktury** (menedżer sekretów, platforma deploymentu, hosting, adresy serwerów) — repo jest publiczne. Te informacje są w pamięci asystenta, nie w plikach projektu
- Nigdy nie umieszczaj sekretów w zmiennych `NEXT_PUBLIC_*` — trafiają do bundla przeglądarki
- Konfigurację API czyta wyłącznie moduł konfiguracji NestJS z walidacją schematu przy starcie — reszta kodu nie czyta `process.env` bezpośrednio
- Nie loguj sekretów ani pełnych obiektów konfiguracji
- Nie hardcoduj URL-i, kluczy API ani portów w kodzie

---

## Dobór modelu dla subagentów

Przy zlecaniu pracy subagentom (narzędzie Agent) dobieraj model do rodzaju zmiany:

| Rodzaj pracy                                                                                                                 | Model  |
| ---------------------------------------------------------------------------------------------------------------------------- | ------ |
| Banalne zmiany: kolor, tekst, drobne poprawki stylu/CSS                                                                      | Haiku  |
| Większe zmiany w komponentach, backendzie, SDK — nowe funkcje, modyfikacje wpływające na logikę                              | Sonnet |
| Review, testy, duże i skomplikowane zmiany obejmujące działanie oraz warstwę logiczną/biznesową (frontend, backend, serwisy) | Opus   |
| Planowanie (wyłącznie planowanie, bez implementacji)                                                                         | Opus   |

---

## Struktura commitów

Format: `type(scope): opis` (po angielsku)

```
feat(characters): add character card approval flow
fix(permissions): deny access when user override revokes permission
refactor(game-content): extract condition evaluator
docs(data-model): describe Location entity
```

Typy: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`, `style`

---

## Git — commity robi człowiek

**Nigdy nie commituj i nie pushuj sam.** Bez wyjątków i bez „to tylko drobiazg". Zmiany zostawiaj w katalogu roboczym; jeśli warto je rozbić na kilka commitów, **zaproponuj podział wraz z treścią komunikatów** i na tym zakończ. To samo dotyczy `git push`, tworzenia branchy, `commit --amend`, `git reset --hard`, `git checkout --` na zmodyfikowanym pliku i `git clean`.

Commitujesz wyłącznie wtedy, gdy padnie wyraźne polecenie („zacommituj", „zrób commit") — i wtedy tylko to, co zostało wskazane.

**Plan nie jest takim poleceniem.** Zapisy w rodzaju „osobny commit »tylko formatowanie«" opisują, jak zmiana ma trafić do historii, a nie kto ma ją tam wsadzić — przygotuj zmiany w takim podziale i opisz go, decyzję zostaw człowiekowi.

Powód jest prosty: przegląd zmian przed wejściem do historii jest ostatnim miejscem, w którym widać całość na raz. Commit zrobiony automatycznie ten moment przeskakuje.
