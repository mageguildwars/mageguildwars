# Frontend — konwencje `apps/web`

> Czytaj, **zanim** utworzysz, przeniesiesz albo zaimportujesz jakikolwiek plik we froncie, dodasz komponent shadcn/ui albo napiszesz pobieranie danych.
> Reguły ogólne: [CLAUDE.md](../CLAUDE.md). Narzędzia i wersje: [architecture.md](architecture.md).

Większość reguł z tego pliku egzekwuje ESLint (`packages/config/eslint/next.mjs`) albo TypeScript (`paths` w `apps/web/tsconfig.json`). Błąd lintera w tym obszarze oznacza złamanie konwencji, a nie problem do wyciszenia.

## Next.js 16

- **Server Components domyślnie.** `'use client'` tylko tam, gdzie są stan, efekty, handlery zdarzeń albo API przeglądarki — i możliwie nisko w drzewie: strona zostaje serwerowa, klienckie są liście (formularz, przycisk z handlerem).
- **`params` i `searchParams` to `Promise`** — zawsze `await` (w komponencie klienckim `use()`). Typy stron i layoutów: globalne helpery `PageProps<'/ścieżka'>` / `LayoutProps<'/ścieżka'>` generowane przez `next typegen`.
- **Cache Components są włączone** (`cacheComponents: true`). Dane są domyślnie dynamiczne: komponent pobierający dane dynamicznie owijamy w `<Suspense>` z fallbackiem, a to, co ma być cache'owane, oznaczamy świadomie dyrektywą `'use cache'` (z `cacheLife` / `cacheTag`).
- **Cienkie route'y.** Plik w `src/app/**/page.tsx` tylko importuje stronę z `<moduł>/pages` i ją eksportuje — logika i JSX żyją w module:

  ```tsx
  // src/app/page.tsx
  import { HomePage } from 'home/pages';

  export default HomePage;
  ```

- **Bez Route Handlerów i Server Actions.** Logika biznesowa i mutacje są w API NestJS (`apps/api`).
- **Przy wątpliwościach co do API Next.js** czytaj dokumentację dołączoną do zainstalowanej wersji: `apps/web/node_modules/next/dist/docs/` (pełny indeks w `llms.txt`), nie pamięć.

## Struktura modułów

Cała logika frontendu żyje w `src/modules/`. Każdy moduł to wycinek domenowy:

```
src/modules/
├── common/          # współdzielone przez wszystkie moduły — jedyny dozwolony import między modułami
│   ├── api/         # klient HTTP (fetch + timeout + AbortSignal), hooki do zasobów czytanych przez wiele modułów
│   ├── components/  # własne komponenty wspólne + ui/ (shadcn/ui)
│   ├── hooks/       # hooki wspólne (useForm)
│   └── utils/       # czyste utility (cn)
└── <moduł>/
    ├── api/         # hooki TanStack Query (useX.ts) + fabryka kluczy (keys.ts)
    ├── components/  # komponenty używane wyłącznie w tym module
    ├── hooks/       # hooki modułu bez pobierania danych (to idzie do api/)
    ├── models/      # typy modułu
    ├── pages/       # komponenty stron importowane przez src/app/
    └── utils/       # czyste utility modułu
```

Tworzymy tylko podfoldery, które mają zawartość. **Każdy podfolder ma barrel `index.ts`** — to jego publiczne API.

### Granice

- Moduł domenowy importuje **wyłącznie z `common` albo z samego siebie**. Import z innego modułu domenowego to błąd lintera. Jeśli coś jest potrzebne w dwóch modułach — przenieś to do `common`.
- `common` **nie importuje żadnego modułu domenowego**.
- **Moduły spotykają się tylko w `src/app`** — route wstawia jeden moduł w drugi przez **sloty** (`ReactNode` w propsach), a nie przez import wewnątrz modułu:

  ```tsx
  // src/app/characters/page.tsx
  <CharactersPage userMenu={<UserMenu />} />
  ```

### Nowy moduł

1. Katalog `src/modules/<moduł>/` z pierwszym podfolderem i jego barrelem.
2. Wpis w `paths` w `apps/web/tsconfig.json` dla **każdego** podfolderu z barrelem (`"<moduł>/pages": ["./src/modules/<moduł>/pages"]`).

ESLint czyta listę modułów z katalogu `src/modules/` sam — granice obejmują nowy moduł automatycznie.

## Aliasy importów

**Aliasu `@/*` nie ma.** **Alias zatrzymuje się na podfolderze i nigdy nie schodzi do pliku** — w `paths` są tylko dokładne wpisy, bez gwiazdek, więc głębszy import daje TS2307:

```ts
import { Button } from 'common/components'; // ✅
import { api } from 'common/api'; // ✅
import { cn } from 'common/utils'; // ✅
import { HomePage } from 'home/pages'; // ✅

import { Button } from 'common/components/ui/Button'; // ❌ TS2307 — za głęboko
import { cn } from '@/lib/utils'; // ❌ TS2307 — nie ma @/*
```

- Wyjątek: alias `common/components/ui` istnieje **wyłącznie dla CLI shadcn** (bez niego CLI zapisuje pliki poza `src/`). ESLint zabrania go importować spoza `common/components` — komponenty shadcn importujemy z `common/components`.
- **Wewnątrz podfolderu** pliki sięgają po siebie **względnie** (`./client`, `../Button`), z pominięciem własnego barrela — inaczej powstaje cykl.
- Nowy podfolder dostaje wpis w `paths` **w tej samej zmianie**, w której dostaje barrel.

## Nazewnictwo

- **Komponent to `export function NazwaKomponentu()`** — deklaracja `function` z nazwanym eksportem. Handlery i helpery wewnątrz komponentu, hooki i utility to funkcje strzałkowe. `export default` tylko w plikach routingu `src/app` (wymaga go Next.js). Pilnuje tego ESLint (`react/function-component-definition` + `no-restricted-syntax` dla `function` o nazwie z małej litery).
- **Jeden plik = jeden komponent.** Każdy komponent ma własny folder `PascalCase/` z plikiem `PascalCase.tsx` (nazwa = nazwa eksportu) i barrelem `index.ts` — w `common/components/`, w `<moduł>/components/` i w `<moduł>/pages/`:

  ```
  home/pages/
  ├── HomePage/
  │   ├── HomePage.tsx
  │   └── index.ts      export { HomePage } from './HomePage';
  └── index.ts          export * from './HomePage';
  ```

- Rzeczy, które nie są komponentami (warianty `cva`, hooki pomocnicze), idą do osobnych plików w folderze komponentu: `Button/buttonVariants.ts`.
- Hooki: `useX.ts` (camelCase). Pozostałe pliki TS: nazwa zgodna z zawartością.
- Kolejność wewnątrz Client Component — patrz „Struktura komponentów React” w [CLAUDE.md](../CLAUDE.md).

## Komponenty shadcn/ui

Komponenty dodajemy przez CLI (`pnpm dlx shadcn@<wersja> add <komponent>` w `apps/web`) i dopiero wtedy, gdy są potrzebne. CLI zapisuje **płaski plik z małej litery z całą rodziną** (np. `dialog.tsx` z `Dialog`, `DialogContent`, `DialogTitle`, …) w `src/modules/common/components/ui/`. **Taki plik nie zostaje w repo.** Procedura po każdym `add`:

1. Utwórz folder `common/components/ui/<PascalCase>/`.
2. Rozbij wygenerowany plik: jeden eksportowany komponent → jeden plik `PascalCase.tsx`; warianty `cva` i hooki pomocnicze → osobne pliki (`buttonVariants.ts`).
3. Napisz barrel `index.ts` rodziny i dopisz `export * from './<PascalCase>';` do `common/components/ui/index.ts`.
4. Usuń płaski plik wygenerowany przez CLI.
5. Sprawdź `git diff` — CLI **nadpisuje istniejące pliki**, a Windows nie odróżnia `button.tsx` od `Button.tsx`, więc łatwo stracić wcześniejsze rozbicie.
6. Sprawdź `git diff package.json` — CLI doinstalowuje zależności komponentu; każda nowa zależność wymaga zgody.

```
common/components/ui/Dialog/
├── Dialog.tsx
├── DialogContent.tsx
├── DialogTitle.tsx
├── …
└── index.ts
```

**Wnętrza komponentów nie przepisujemy.** `data-slot`, warianty `cva`, propsy Base UI i import `cn` z pakietu `cn` zostają takie, jak przyszły z CLI — przy aktualizacji komponentu diff jest wtedy czytelny. CLI generuje komponenty jako `function` z nazwanym eksportem, czyli zgodnie z naszą konwencją — po rozbiciu wystarczy dodać `export` przed `function`.

Pakiet `cn` jest oficjalnym pakietem shadcn (repo `shadcn-ui/cn`) — zostaje. Własny kod importuje `cn` z `common/utils`.

## Pobieranie danych

**Każde zapytanie HTTP ma obsługę przerwania** — przez `AbortSignal` wywołującego i wbudowany timeout.

### Klient `common/api`

- Jedyne miejsce, w którym wolno użyć `fetch` — poza `src/modules/common/api/**` ESLint zgłasza błąd (`no-restricted-globals`).
- `api.get/post/put/patch/delete<T>(path, { body, signal, timeoutMs })`:
  - zawsze ustawia `AbortSignal.timeout` (domyślnie 15 s) i łączy go z `signal` wywołującego (`AbortSignal.any`),
  - wysyła i parsuje JSON; formularz z [wgrywanym obrazkiem](data-model/README.md#obrazki) przekazujemy jako `FormData` i wtedy `Content-Type` ustawia przeglądarka,
  - wysyła ciasteczko sesji (`credentials: 'include'`),
  - przy błędzie HTTP rzuca `ApiError` (`status`, `body`); tekst dla użytkownika daje `getErrorMessage(error)`.
- Zalogowane konto, aktywną postać i jej uprawnienia czyta każdy moduł przez `useCurrentUser` z `common/api`.
- Listę gildii czyta każdy moduł przez `useGuilds` z `common/api` (klucze: `guildKeys`).
- Postacie wyszukuje `useCharacterSearch`, a imiona po identyfikatorach podaje `useCharacterNames`, oba z `common/api` (klucze: `characterNameKeys`).
- Kartę do czytania podaje `useCharacterCard`, a karty czekające na zatwierdzenie `usePendingCards`, oba z `common/api` (klucze: `characterCardKeys`).
- Adres API: `NEXT_PUBLIC_API_URL` (`apps/web/.env.example`), czytany tylko w `common/api/config.ts`.

### Po stronie klienta: TanStack Query przez własne hooki

- `useQuery`, `useMutation`, `useSuspenseQuery`, `useInfiniteQuery` i `useQueries` wolno importować **tylko w `<moduł>/api/`** (błąd lintera gdzie indziej). Komponent używa własnego hooka, nie `useQuery` bezpośrednio.
- **`queryFn` zawsze przekazuje `signal`** do klienta — TanStack przerywa wtedy zapytanie przy odmontowaniu komponentu, zmianie klucza i `cancelQueries`.
- Klucze z **fabryki** w `<moduł>/api/keys.ts` — ta sama fabryka w hooku i w `invalidateQueries`. Wszystkie zmienne użyte w `queryFn` muszą być w kluczu (`@tanstack/query/exhaustive-deps`).
- **Nie pobieramy danych w `useEffect`.** Jeśli coś wymaga ręcznego `AbortController` (np. zapytanie spoza API), robimy to w hooku w `api/`, a kontroler przerywamy w funkcji sprzątającej.
- **Query wewnątrz `<Suspense>` na stronie z `params` / `searchParams`:** taka część hydratuje się później niż nagłówek, więc cache może już mieć dane, których serwer nie wyrenderował. Dopóki `useIsHydrated` z `common/hooks` zwraca `false`, komponent renderuje to samo co serwer (przykład: `AccountProfile`).
- Zasób czytany przez więcej niż jeden moduł → hook i jego klucze w `common/api` (jeden wpis w cache zamiast dwóch).

```ts
// characters/api/keys.ts
export const characterKeys = {
  all: ['characters'] as const,
  detail: (id: string) => [...characterKeys.all, 'detail', id] as const,
};

// characters/api/useCharacter.ts
import { useQuery } from '@tanstack/react-query';

import { api } from 'common/api';

import type { Character } from '../models';
import { characterKeys } from './keys';

export const useCharacter = (id: string) =>
  useQuery({
    queryFn: ({ signal }) => api.get<Character>(`/characters/${id}`, { signal }),
    queryKey: characterKeys.detail(id),
  });
```

```ts
// characters/api/useUpdateCharacter.ts — mutacja unieważnia klucze z fabryki
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from 'common/api';

import type { Character, CharacterInput } from '../models';
import { characterKeys } from './keys';

export const useUpdateCharacter = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CharacterInput) =>
      api.patch<Character>(`/characters/${id}`, { body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: characterKeys.detail(id) }),
  });
};
```

`QueryClient` powstaje w `src/app/providers.tsx` w `useState` (instancja modułowa byłaby po stronie serwera współdzielona między żądaniami, czyli użytkownikami). Domyślnie: `staleTime` 30 s, bez ponawiania przy 401/403/404, poza tym do 2 ponowień.

### Formularze

`useForm` z `common/hooks` łączy pola z tym samym schematem `zod` z `@mageguildwars/contracts`, którego używa API. Błędy walidacji i błędy z API trafiają pod pole, którego dotyczą, a pozostałe nad formularz. Pola z etykietą i błędem: `TextField`, `TextAreaField`, `SelectField` i `BbCodeField` (edytor [BBCode](content-format.md)) z `common/components`. Przy edycji cudzego tekstu edytor dostaje `isOwnText={false}`, a dla tekstu bez autora `hasAuthor={false}`.

Pole na [obrazek](data-model/README.md#obrazki) to `ImageField` (link albo plik; wybrany plik trzyma formularz, poza `useForm`), a zapisany obrazek wyświetla `UserImage`, który sam składa adres wgranego pliku.

Treść w BBCode wyświetla `BbCode` z `common/components`. Dostaje drzewo z API, a nie tekst.

### Po stronie serwera (Server Components)

- Server Component woła klienta bezpośrednio: `const character = await api.get<Character>(...)` — timeout jest wbudowany. Gdy jest własny powód do przerwania (np. `AbortController` wyścigu z innym zapytaniem), przekazujemy jego `signal`.
- Komponent z dynamicznymi danymi owijamy w `<Suspense>` (Cache Components), a dane, które mogą być cache'owane, oznaczamy `'use cache'`.

**Powiązane:** [architecture.md](architecture.md), [open-questions.md](open-questions.md)
