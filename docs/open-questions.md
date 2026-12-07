# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

## Obrazki jako `string[]` — do weryfikacji przy projektowaniu bazy

Pola `images: string[]` (na `Spell`, `SpellLevel`, `Skill`, `SkillLevel`, `Magic`, `MagicLevel`, `Profession`, `Item`) są obecnie przechowywane jako tablice tekstowe (PostgreSQL `text[]`). Do rozważenia przy projektowaniu bazy: czy warto wydzielić osobną tabelę `Image` z relacją, np. dla lepszego zarządzania plikami, metadanymi lub integracją z CDN/storage.

## Menedżer sekretów — odłożone

Na start sekrety są w plikach `.env` (lokalnie) i zmiennych platformy deploymentu (serwer). Przejście na zewnętrzny menedżer sekretów z wstrzykiwaniem w runtime rozważone i odłożone (limity planów darmowych przy kilku projektach). Wrócić do tematu przed pierwszym wdrożeniem prod albo przy kolejnym projekcie.

## Warunek `character.title` w Condition

[Condition](data-model/condition.md) ma typ `character.title` („posiada tytuł"). Tytuły są wyłącznie napisem i nie odblokowują funkcji — czy ten warunek zostaje (np. zaklęcie dostępne tylko dla „Maga S-Klasy"), czy go usuwamy?

## Encja `Location`

Lokacje / wątki forum nie są jeszcze opisane. Ustalone: gildia ma własne lokacje, domyślnie otwarte; lokacja może być oznaczona „tylko dla członków gildii" (dla innych ukryta/zamknięta) — patrz [guild.md](data-model/guild.md). Do opracowania: pola, hierarchia lokacji, wątki, posty. Także: jak gracz wybiera aktywną postać i gdzie ją zapamiętujemy oraz jak w lokacjach piszą Mistrz Gry bez postaci w gildii i konta bez postaci (Moderator, Administrator).

## Zmiany w zatwierdzonej karcie postaci

Wybory gracza obowiązują dopiero po [zatwierdzeniu](data-model/character.md#cykl-życia-karty-postaci), ale cykl życia nie opisuje zmian w karcie już zatwierdzonej (np. gildii): czy karta wraca do `pending`, czy zatwierdzana jest sama zmiana, a postać gra dalej na starych danych.

## CORS w API

`apps/api` nie ma jeszcze włączonego CORS. Pierwsze zapytanie z przeglądarki (hooki TanStack Query w `apps/web`) wymaga `app.enableCors()` z listą dozwolonych originów z konfiguracji (zmienna w `env.schema.ts`, osobna wartość dev/prod) oraz decyzji o ciasteczkach sesji (`credentials`). Do rozstrzygnięcia razem z modułem `auth`.

## Adres API dla Server Components

`common/api` używa `NEXT_PUBLIC_API_URL` po obu stronach. Po wdrożeniu w kontenerach Server Components mogą potrzebować adresu wewnętrznego (sieć Dockera) innego niż publiczny adres dla przeglądarki. Do rozstrzygnięcia przy pierwszym Dockerfile dla `apps/web`.
