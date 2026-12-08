# Guild

> **Status:** szkic — zebrane ustalenia. Pola encji do opracowania.

Gildia (np. Fairy Tail, Grimoire Heart, Raven Tail) to **byt czysto fabularny**, do którego należy **postać** (nie konto użytkownika).

## Ustalenia

- Przynależność: `character.guild_id` (nullable — postać może być bezgildyjna). Jedna gildia na postać.
- `character.guild_title` — ranga postaci w gildii (np. "Zastępca Mistrza") jest **wyłącznie napisem**.
- Gildia **nie nadaje uprawnień** systemowych i nie ma rang z uprawnieniami. **Nie ma i nie będzie panelu zarządzania gildią.**
- Gildia ma własne wątki jako **lokacje**. Lokacje są domyślnie otwarte dla wszystkich.
- Pojedyncza lokacja może być oznaczona jako **„tylko dla członków"** — dla postaci spoza gildii jest ukryta/zamknięta. Pełna reguła: [Model uprawnień](../permissions/model.md#lokacje-tylko-dla-członków).

- Fragment tekstu można skierować do całej gildii znacznikiem [`[gildia=…]`](../content-format.md#ukryta-treść).

## Do opracowania

- Pola encji `Guild` (nazwa, opis, herb itp.).

**Powiązane:** [Character](character.md) · [Forum](forum.md) · [Model uprawnień](../permissions/model.md)
