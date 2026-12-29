# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

Kolejność sekcji: najpierw to, co blokuje pierwsze moduły, potem mechaniki gry, tematy na później i kwestie techniczne.

## BBCode i wyszukiwarka: przy implementacji

- Parser [BBCode](content-format.md) własny czy z biblioteki.
- Które kolory wchodzą do palety i jakie są stopnie rozmiaru (nowe tokeny w `globals.css`).
- Jak wyszukiwać polskie słowa z odmianą w PostgreSQL.

## Liczby w tabelach kosztów

Zasady są ustalone ([tabele kosztów](data-model/stats.md#tabele-kosztów)), brakuje wartości dla rang E–S+:

- PD za rangę statystyki — i czy Ethernano kosztuje więcej, skoro daje dwa razy więcej energii,
- PD za rangę zaklęcia i za rangę umiejętności,
- domyślny koszt użycia zaklęcia w Energii Magicznej.

## Przedmioty

- Czy postać może mieć kilka sztuk tego samego przedmiotu — [CharacterItem](data-model/character-content.md) nie ma liczby sztuk.
- Czy `weapon_strength` zostaje w skali 1–10, czy przechodzi na [rangi](data-model/stats.md#rangi).

## Treści gry i tytuły

- Czy [gość](permissions/model.md#goście) widzi katalog treści gry i strony gildii.
- Kto tworzy i przyznaje [tytuły](data-model/title.md) — macierz nie ma na to klucza.
- Czy Moderator może zatwierdzić treść zgłoszoną przez postać z własnego konta. Przy kartach i PD [nie może](permissions/model.md#ograniczenia-poza-macierzą).

## Chowańce

`Familiar` nie jest opisany. Wiadomo tylko, że chowańca kupuje się za PD, a na karcie należy do części prywatnej.

## Wydarzenia, NPC, bestiariusz, kalendarz świata

Pojawiają się w opisie projektu lub makietach, ale nie mają modelu. Najpierw: czy wchodzą do pierwszej wersji.

## Powiadomienia

W pierwszej wersji są tylko [powiadomienia o odpowiedziach w obserwowanych wątkach](data-model/notification.md). Do ustalenia na później: inne zdarzenia (np. zatwierdzenie karty) i Discord — [User](data-model/user.md) nie ma jego identyfikatora.

## Edytor ramek ukrytej treści — później

W pierwszej wersji [ramki](content-format.md#ukryta-treść) są stałe. Później panel Administratora: napis, kolor z palety, ikona i widoczność ramki dla każdego znacznika — bez własnego HTML i CSS.

## Menedżer sekretów — odłożone

Na start sekrety są w plikach `.env` (lokalnie) i zmiennych platformy deploymentu (serwer). Przejście na zewnętrzny menedżer sekretów z wstrzykiwaniem w runtime rozważone i odłożone (limity planów darmowych przy kilku projektach). Wrócić do tematu przed pierwszym wdrożeniem prod albo przy kolejnym projekcie.

## CORS w API

`apps/api` nie ma jeszcze włączonego CORS. Pierwsze zapytanie z przeglądarki (hooki TanStack Query w `apps/web`) wymaga `app.enableCors()` z listą dozwolonych originów z konfiguracji (zmienna w `env.schema.ts`, osobna wartość dev/prod). [Sesje w ciasteczku](architecture.md#uwierzytelnianie) wymagają też `credentials` po obu stronach, ochrony przed CSRF i przekazywania ciasteczka w zapytaniach z Server Components. Do zrobienia razem z modułem `auth`.

## Adres API dla Server Components

`common/api` używa `NEXT_PUBLIC_API_URL` po obu stronach. Po wdrożeniu w kontenerach Server Components mogą potrzebować adresu wewnętrznego (sieć Dockera) innego niż publiczny adres dla przeglądarki. Do rozstrzygnięcia przy pierwszym Dockerfile dla `apps/web`.
