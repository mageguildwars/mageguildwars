# Guild

Gildia (np. Fairy Tail, Grimoire Heart, Raven Tail) to **byt czysto fabularny**, do którego należy **postać** (nie konto użytkownika).

| Pole           | Typ              | Opis                                                                                          |
| -------------- | ---------------- | --------------------------------------------------------------------------------------------- |
| `id`           | `uuid`           | Klucz główny                                                                                  |
| `name`         | `string`         | Nazwa gildii, 2–60 znaków, unikalna bez rozróżniania wielkości liter                          |
| `description`  | `text`           | Opis gildii w [BBCode](../content-format.md)                                                  |
| `crest`        | `string`         | Adres herbu — [link lub wgrany plik](README.md#obrazki)                                       |
| `headquarters` | `string \| null` | Siedziba, np. „Magnolia” — wyłącznie napis do 60 znaków, bez powiązania z działem lub lokacją |
| `created_at`   | `timestamp`      | Data utworzenia                                                                               |
| `updated_at`   | `timestamp`      | Data ostatniej modyfikacji                                                                    |

**Relacje:**

- `characters` → `Character[]` (1:N)
- `threads` → `Thread[]` (1:N) — lokacje gildii

## Zasady

- Gildie zakłada i edytuje wyłącznie Administrator (`guild.manage`).
- Nazwa, herb i opis są wymagane.
- Lista gildii pokazuje herb, nazwę, siedzibę i początek opisu (do 200 znaków zwykłego tekstu, bez ukrytych fragmentów i spoilerów).
- Stronę gildii (nazwa, herb, siedziba, opis, członkowie) widzą wszyscy, także goście — ma zachęcać do gry.
- Członkowie to zatwierdzone, nieusunięte postacie gildii. Strona gildii pokazuje ich alfabetycznie: avatar, imię i nazwisko, ranga i link do karty.
- Przynależność: `character.guild_id`. Jedna gildia na postać. Gracz wybiera ją przy [zakładaniu postaci](character.md#pierwsza-postać), a potem zmienia ją tylko Moderator lub Administrator. Bez gildii jest profil służbowy. Dopóki w grze nie ma żadnej gildii, nie da się założyć postaci gracza.
- `character.guild_title` — ranga postaci w gildii (np. "Zastępca Mistrza") jest **wyłącznie napisem**.
- Gildia **nie nadaje uprawnień** systemowych i nie ma rang z uprawnieniami. **Członkowie gildii nie mają i nie będą mieli panelu zarządzania gildią.**
- Gildia ma własne wątki jako **lokacje**. Lokacje są domyślnie otwarte dla wszystkich.
- Pojedyncza lokacja może być oznaczona jako **„tylko dla członków"** — dla postaci spoza gildii jest ukryta/zamknięta. Pełna reguła: [Model uprawnień](../permissions/model.md#lokacje-tylko-dla-członków).
- Fragment tekstu można skierować do całej gildii znacznikiem [`[gildia=…]`](../content-format.md#ukryta-treść).

**Powiązane:** [Character](character.md) · [Forum](forum.md) · [Model uprawnień](../permissions/model.md) · [Macierz uprawnień](../permissions/matrix.md)
