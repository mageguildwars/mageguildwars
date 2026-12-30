# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

Kolejność sekcji: najpierw to, co blokuje pierwsze moduły, potem mechaniki gry, tematy na później i kwestie techniczne.

## Usuwanie treści gry i gildii

`game.manage` i `guild.manage` to tylko tworzenie i edycja. Do ustalenia: czy można usunąć lub wycofać zatwierdzoną treść i co wtedy z jej posiadaczami, czy autor może skasować swój szkic, co z członkami i lokacjami usuwanej [gildii](data-model/guild.md). Propozycja: treść wycofuje się z katalogu, a posiadacze ją zachowują; gildię można usunąć dopiero bez członków i lokacji.

## Zaklęcie a dostępność jego magii

Zakup zaklęcia wymaga posiadania [magii](data-model/magic.md), ale nic nie wiąże ich `status` i `is_public`. Publicznego zaklęcia z prywatnej magii nie kupi nikt poza autorem magii. Propozycja: zaklęcie można zatwierdzić dopiero po jego magii, a publiczne może być tylko w publicznej.

## Cofanie zakupów

Do uzupełnienia w [zasadach cofania](data-model/pd.md#cofanie-i-korekty):

- co cofa `refund`, gdy Administrator wcześniej ręcznie zmienił tę samą rangę lub liczbę sztuk,
- czy można cofnąć poziom profesji, gdy postać ma umiejętności, które on odblokował (magii z kupionymi zaklęciami cofnąć nie można),
- czy ta blokada działa też przy ręcznym odebraniu (`character.edit.*.other`).

## Misje: ponowne zgłoszenie

Czy odrzucona postać może zgłosić się jeszcze raz. Klucz [QuestParticipant](data-model/quest.md#questparticipant) dopuszcza jeden wiersz na postać. Propozycja: nie może, ale prowadzący może zmienić decyzję do startu.

## Fiore: kontynent czy królestwo

[Opis projektu](overview.md) mówi o „kontynencie Fiore”, a [forum](data-model/forum.md) o „Królestwie Fiore”.

## BBCode i wyszukiwarka: przy implementacji

- Parser [BBCode](content-format.md) własny czy z biblioteki.
- Które kolory wchodzą do palety i jakie są stopnie rozmiaru (nowe tokeny w `globals.css`).
- Jak wyszukiwać polskie słowa z odmianą w PostgreSQL.

## Przedmioty

- W jakiej skali jest siła broni (`weapon_strength`, dziś 1–10). Nie może zależeć od Siły ani Wytrzymałości postaci.

## Chowańce

`Familiar` nie jest opisany. Wiadomo tylko, że chowańca kupuje się za PD, a na karcie należy do części prywatnej.

## Powiadomienia

W pierwszej wersji są tylko [powiadomienia o odpowiedziach w obserwowanych wątkach](data-model/notification.md). Do ustalenia na później: inne zdarzenia (np. zatwierdzenie karty, zgłoszenie do [misji](data-model/quest.md) i decyzja o przyjęciu) i Discord — [User](data-model/user.md) nie ma jego identyfikatora.

## Edytor ramek ukrytej treści — później

W pierwszej wersji [ramki](content-format.md#ukryta-treść) są stałe. Później panel Administratora: napis, kolor z palety, ikona i widoczność ramki dla każdego znacznika — bez własnego HTML i CSS.

## Menedżer sekretów — odłożone

Na start sekrety są w plikach `.env` (lokalnie) i zmiennych platformy deploymentu (serwer). Przejście na zewnętrzny menedżer sekretów z wstrzykiwaniem w runtime rozważone i odłożone (limity planów darmowych przy kilku projektach). Wrócić do tematu przed pierwszym wdrożeniem prod albo przy kolejnym projekcie.

## CORS w API

`apps/api` nie ma jeszcze włączonego CORS. Pierwsze zapytanie z przeglądarki (hooki TanStack Query w `apps/web`) wymaga `app.enableCors()` z listą dozwolonych originów z konfiguracji (zmienna w `env.schema.ts`, osobna wartość dev/prod). [Sesje w ciasteczku](architecture.md#uwierzytelnianie) wymagają też `credentials` po obu stronach, ochrony przed CSRF i przekazywania ciasteczka w zapytaniach z Server Components. Do zrobienia razem z modułem `auth`.

## Adres API dla Server Components

`common/api` używa `NEXT_PUBLIC_API_URL` po obu stronach. Po wdrożeniu w kontenerach Server Components mogą potrzebować adresu wewnętrznego (sieć Dockera) innego niż publiczny adres dla przeglądarki. Do rozstrzygnięcia przy pierwszym Dockerfile dla `apps/web`.

**Powiązane:** [Architektura](architecture.md) · [Model danych](data-model/README.md) · [Model uprawnień](permissions/model.md)
