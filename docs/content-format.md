# Format treści — BBCode

Posty, sygnatury i wszystkie pola typu `text` (opisy w karcie postaci i treściach gry) są pisane w **BBCode**. Pola typu `string` (nazwy, tytuły, opisy kategorii i działów) to zwykły tekst.

- Edytor to pole tekstowe z paskiem przycisków i podglądem.
- W bazie zapisujemy surowy BBCode.
- API zwraca do wyświetlenia **drzewo treści**, z którego usunięto już [ukryte fragmenty](#ukryta-treść). Surowy BBCode dostaje tylko ktoś, kto może edytować tekst i widzi go w całości.
- Limity długości, razem ze znacznikami: 50 000 znaków, a w sygnaturze 1000.

## Znaczniki

| Znacznik                               | Działanie                                                   |
| -------------------------------------- | ----------------------------------------------------------- |
| `[b]`, `[i]`, `[u]`, `[s]`             | Pogrubienie, kursywa, podkreślenie, przekreślenie           |
| `[color=#ff2056]`, `[color=red]`       | [Kolor](#kolory-i-rozmiary)                                 |
| `[size=1]` – `[size=5]`                | [Rozmiar](#kolory-i-rozmiary)                               |
| `[align=left\|center\|right\|justify]` | Wyrównanie i justowanie                                     |
| `[quote]`, `[quote=autor]`             | Cytat                                                       |
| `[list]`, `[list=1]`, `[*]`            | Lista punktowana i numerowana                               |
| `[url=adres]`                          | Link                                                        |
| `[img]adres[/img]`                     | Obrazek z linku                                             |
| `[table]`, `[tr]`, `[th]`, `[td]`      | Tabela                                                      |
| `[hr]`                                 | Linia pozioma                                               |
| `[spoiler]`, `[spoiler=tytuł]`         | Zwijany fragment — każdy, kto widzi tekst, może go rozwinąć |
| `[hide]`, `[mg]`, `[misja]`            | [Ukryta treść](#ukryta-treść)                               |
| `[dla=…]`, `[gildia=…]`                | [Ukryta treść](#ukryta-treść)                               |

- `[url]` i `[img]` przyjmują tylko adresy `http(s)`. W treści nie ma wgrywania plików.
- Nigdy nie wstawiamy HTML z treści użytkownika. Nieznany znacznik wyświetla się jako zwykły tekst.

### Kolory i rozmiary

- Kolor to dowolny HEX (`#rgb` lub `#rrggbb`) albo nazwa: `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`, `gray`. Edytor podsuwa siatkę 60 kolorów i pole na własny HEX.
- Jasność koloru dopasowuje się sama do jasnego i ciemnego motywu, żeby tekst był czytelny na tle. Wyświetlany odcień może się więc różnić od wpisanego; próbki w edytorze pokazują już ten dopasowany.
- Rozmiary liczymy od zwykłego tekstu: `1` — 50%, `2` — 75%, `3` — 100%, `4` — 125%, `5` — 150%. Zagnieżdżone rozmiary się nie mnożą.

## Walidacja

API odrzuca zapis tekstu z błędnie domkniętymi znacznikami i wskazuje, który to znacznik. Dotyczy każdego pola w BBCode.

- Każdy znacznik otwierający musi mieć zamykający, a zamykający — otwierający.
- Zagnieżdżone znaczniki zamykamy w odwrotnej kolejności: `[b][i]tekst[/i][/b]` jest poprawne, `[b][i]tekst[/b][/i]` — nie.
- `[*]` i `[hr]` nie mają domknięcia.
- Nieznane znaczniki to zwykły tekst i walidacja ich nie dotyczy.
- Znany znacznik ze złą wartością (np. `[color=foo]`) albo w złym miejscu (np. `[td]` poza `[tr]`) to błąd.
- Znaczniki można zagnieżdżać najwyżej na 20 poziomów.
- `[dla=…]` i `[gildia=…]` muszą wskazywać istniejące postacie lub gildię. Postacie w `[dla=…]` muszą być zatwierdzone, najwyżej 20 w jednym znaczniku. Postać usunięta później nie blokuje zapisu starego tekstu.
- `[misja]` wymaga `content.use.mission` i można ją dodać tylko we własnym tekście. Kto poprawia cudzy tekst, może takie fragmenty zostawić albo usunąć, ale nie dopisać nowych.
- `[hide]` nie można dodać w tekście bez [autora](#ukryta-treść), np. w bestiariuszu — piszący sam by go nie zobaczył.

Web sprawdza to samo [tym samym parserem](architecture.md#uzasadnienia-decyzji), żeby błąd było widać przed wysłaniem. [Szkice postów](data-model/forum.md) zapisują się bez walidacji, a szkic karty postaci — z walidacją.

## Ukryta treść

Znaczniki ukrywające fragment przed częścią czytających. Działają wszędzie, gdzie działa BBCode. **Moderator i Administrator widzą wszystko.**

| Znacznik     | Kto wstawia                          | Kto widzi (poza Moderatorem i Administratorem) | Zastosowanie              |
| ------------ | ------------------------------------ | ---------------------------------------------- | ------------------------- |
| `[hide]`     | każdy                                | autor                                          | Prywatna treść autora     |
| `[mg]`       | każdy                                | autor, Mistrzowie Gry                          | Gracz do MG, np. na misji |
| `[misja]`    | Mistrz Gry, Moderator, Administrator | wszyscy Mistrzowie Gry                         | Notatki prowadzących      |
| `[dla=…]`    | każdy                                | wskazane postacie, autor, Mistrzowie Gry       | Jedna lub kilka postaci   |
| `[gildia=…]` | każdy                                | członkowie gildii, autor, Mistrzowie Gry       | Cała gildia               |

**Kto jest kim:**

Czytelnikiem jest aktywna postać. Gość i konto zbanowane widzą to samo: żadnych ukrytych fragmentów.

- **Autor** — aktywną postacią jest ta, która napisała post albo której to karta lub sygnatura; w treściach gry ta z `created_by`, a w [misji lub evencie](data-model/quest.md) prowadzący. Wpisy w [bestiariuszu](data-model/creature.md) i opisy [gildii](data-model/guild.md) nie mają autora. Treści systemowe (`created_by = null`) nie mają autora.
- **Moderator i Administrator** — postać z `content.view.hidden`.
- **Mistrzowie Gry** — postać z `content.view.gm`.
- **Wskazane postacie** — aktywna postać jest na liście. Znacznik zapisuje identyfikatory (`[dla=id1,id2]`), [wybierane w edytorze](#wybór-postaci). Adresaci widzą w ramce pełną listę imion. Wybór gildii w `[gildia=id]` działa z menu edytora.
- **Członkowie gildii** — aktywna postać jest `approved` i należy do gildii **w chwili czytania**, jak w [lokacjach „tylko dla członków”](permissions/model.md#lokacje-tylko-dla-członków). Nowy członek zobaczy też starsze fragmenty, były traci dostęp.

Przy zagnieżdżeniu trzeba spełniać warunek każdego znacznika po drodze.

**Ramki:** pozostali, także goście, widzą w miejscu fragmentu ramkę. Każdy znacznik ma własną, stałą ramkę, która nie zdradza adresatów — widzą ich tylko uprawnieni (np. nazwę gildii). Adresaci nie dostają osobnego powiadomienia.

### Wybór postaci

Wewnątrz `[dla=…]` znak `@` zaczyna wyszukiwanie postaci. Wybrana z listy zamienia się w swój identyfikator, więc nietypowe litery i spacje w imieniu nie przeszkadzają, a zmiana imienia niczego nie psuje.

- Kolejne `@` dodaje następną postać; przecinek edytor dopisuje sam.
- Lista podpowiada zatwierdzone, nieusunięte postacie, także profile służbowe. Pomija znaki diakrytyczne: „ryu” znajduje „Ryū”.
- Gdy kursor stoi w znaczniku, pod polem widać imiona wybranych.
- Poza `[dla=…]` znak `@` nic nie robi.

### Zasady bezpieczeństwa

Dotyczą wszystkich pięciu znaczników:

- API usuwa ukryty fragment **przed wysłaniem**. Przeglądarka bez uprawnień nigdy go nie dostaje — samo schowanie w interfejsie nie wystarcza.
- Znacznik niedomknięty, ze złą wartością (np. `[dla=]`) albo zagnieżdżony za głęboko ukrywa wszystko do końca tekstu. [Walidacja](#walidacja) nie przepuszcza takiego zapisu — to drugie zabezpieczenie, np. dla treści zaimportowanej z pominięciem API.
- Cytowanie pomija ukryte fragmenty, także gdy cytuje je ktoś, kto je widzi.
- Kto nie widzi ukrytego fragmentu (np. przez blokadę konta), nie może edytować tekstu, który go zawiera.
- [Wyszukiwarka](data-model/forum.md#wyszukiwarka) przeszukuje ukryte fragmenty tylko dla Moderatora i Administratora (`content.search.hidden`).

**Powiązane:** [Forum](data-model/forum.md) · [Character](data-model/character.md) · [Macierz uprawnień](permissions/matrix.md) · [Architektura](architecture.md)
