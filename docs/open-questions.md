# Otwarte kwestie

Rzeczy do rozstrzygnięcia lub rozbudowania. Po podjęciu decyzji: zaktualizuj właściwy plik w `docs/` i usuń punkt stąd.

## Obrazki jako `string[]` — do weryfikacji przy projektowaniu bazy

Pola `images: string[]` (na `Spell`, `SpellLevel`, `Skill`, `SkillLevel`, `Magic`, `MagicLevel`, `Profession`, `Item`) są obecnie przechowywane jako tablice tekstowe (PostgreSQL `text[]`). Do rozważenia przy projektowaniu bazy: czy warto wydzielić osobną tabelę `Image` z relacją, np. dla lepszego zarządzania plikami, metadanymi lub integracją z CDN/storage.

## Menedżer sekretów — odłożone

Na start sekrety są w plikach `.env` (lokalnie) i zmiennych platformy deploymentu (serwer). Przejście na zewnętrzny menedżer sekretów z wstrzykiwaniem w runtime rozważone i odłożone (limity planów darmowych przy kilku projektach). Wrócić do tematu przed pierwszym wdrożeniem prod albo przy kolejnym projekcie.

## Warunek `character.title` w Condition

[Condition](data-model/condition.md) ma typ `character.title` („posiada tytuł"). Tytuły są wyłącznie napisem i nie odblokowują funkcji — czy ten warunek zostaje (np. zaklęcie dostępne tylko dla „Maga S-Klasy"), czy go usuwamy?

## Encja `Location`

Lokacje / wątki forum nie są jeszcze opisane. Ustalone: gildia ma własne lokacje, domyślnie otwarte; lokacja może być oznaczona „tylko dla członków gildii" (dla innych ukryta/zamknięta) — patrz [guild.md](data-model/guild.md). Do opracowania: pola, hierarchia lokacji, wątki, posty.
