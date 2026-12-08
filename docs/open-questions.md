# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

## Menedżer sekretów — odłożone

Na start sekrety są w plikach `.env` (lokalnie) i zmiennych platformy deploymentu (serwer). Przejście na zewnętrzny menedżer sekretów z wstrzykiwaniem w runtime rozważone i odłożone (limity planów darmowych przy kilku projektach). Wrócić do tematu przed pierwszym wdrożeniem prod albo przy kolejnym projekcie.

## CORS w API

`apps/api` nie ma jeszcze włączonego CORS. Pierwsze zapytanie z przeglądarki (hooki TanStack Query w `apps/web`) wymaga `app.enableCors()` z listą dozwolonych originów z konfiguracji (zmienna w `env.schema.ts`, osobna wartość dev/prod) oraz decyzji o ciasteczkach sesji (`credentials`). Do rozstrzygnięcia razem z modułem `auth`.

## Adres API dla Server Components

`common/api` używa `NEXT_PUBLIC_API_URL` po obu stronach. Po wdrożeniu w kontenerach Server Components mogą potrzebować adresu wewnętrznego (sieć Dockera) innego niż publiczny adres dla przeglądarki. Do rozstrzygnięcia przy pierwszym Dockerfile dla `apps/web`.
