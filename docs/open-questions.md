# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

Kolejność sekcji: najpierw to, co blokuje pierwsze moduły, potem mechaniki gry, tematy na później i kwestie techniczne.

## Logowanie i konta: szczegóły

Do ustalenia przy module `auth`:

- czas życia sesji oraz linków z e-maili,
- czy zmiana adresu e-mail wymaga ponownego potwierdzenia,
- co z kontami, które nigdy nie potwierdziły adresu (blokują login i e-mail),
- czym wysyłamy e-maile.

## BBCode i wyszukiwarka: przy implementacji

- Parser [BBCode](content-format.md) własny czy z biblioteki.
- Które kolory wchodzą do palety i jakie są stopnie rozmiaru (nowe tokeny w `globals.css`).
- Jak wyszukiwać polskie słowa z odmianą w PostgreSQL.

## Karta postaci: reguły

- Które [pola](data-model/character.md) są wymagane w `draft`, a które przy składaniu karty.
- Czy nazwa postaci jest unikalna.
- Czy kartę w stanie `pending` można edytować.
- Czy i jak usuwa się postać (co z jej postami).
- Które pola obejmują klucze `character.edit.basic.*`, a które `character.edit.history.*`.

## Gildia: pola i zarządzanie

[Guild](data-model/guild.md) nie ma pól encji, a macierz nie ma uprawnienia do zarządzania gildiami.

## Statystyki

Są w macierzy (`character.edit.stats.*`) i w [Effect](data-model/effect.md) (`stat`), ale nie ma ich definicji: jakie, ile na start, skąd nowe punkty.

## PD i poziom postaci

- Kto i za co przyznaje PD — brak uprawnienia i historii przyznań.
- Jak rośnie `level`.
- Ile PD na start.
- Czy wydane PD można odzyskać.

## Posiadanie magii, zaklęć, umiejętności, przedmiotów i profesji

- Relacje M:M z postacią nie mają pól (posiadany poziom, data, zapłacone PD).
- Czy `pd_cost` encji i `pd_cost` poziomu 1 się sumują.
- Brak uprawnień do zarządzania przedmiotami i profesjami postaci.

## Treści gry: zatwierdzanie i uprawnienia

Są pola `created_by` i `is_public`, ale nie ma zatwierdzania treści tworzonych przez graczy. Macierz nie ma uprawnień do magii, zaklęć, umiejętności, przedmiotów, profesji ani tytułów. Nie wiadomo też, czy [gość](permissions/model.md#goście) widzi katalog treści gry i strony gildii.

## Condition i Effect: zasady działania

- Nie da się wymagać konkretnego poziomu umiejętności ([Condition](data-model/condition.md)).
- Kto sprawdza warunek `custom`.
- Czego dotyczy `pd.discount` i w jakiej kolejności łączą się bonusy ([Effect](data-model/effect.md)).
- Jak mają się do siebie umiejętności [poziomu profesji](data-model/profession.md), efekt `skill.free` i warunek `character.profession`.

## Chowańce i style walki

`Familiar` i `CombatStyle` nie są opisane. Najpierw: czy wchodzą do pierwszej wersji.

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
