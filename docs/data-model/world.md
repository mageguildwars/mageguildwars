# WorldState

Bieżąca data w świecie gry. Tabela ma dokładnie jeden wiersz.

| Pole           | Typ         | Opis                                             |
| -------------- | ----------- | ------------------------------------------------ |
| `current_date` | `string`    | Data świata w dowolnym zapisie, np. „02.04 X792” |
| `updated_by`   | `FK → User` | Kto ostatnio ją zmienił                          |
| `updated_at`   | `timestamp` | Kiedy                                            |

- Datę przesuwa ręcznie Administrator (`world.manage`), gdy wymaga tego fabuła. Sama nie płynie.
- Widzą ją wszyscy, także goście, na stronie głównej.
- To zwykły tekst — system niczego z niej nie wylicza. Posty i [misje](quest.md) jej nie zapisują, a historii dat nie ma.

**Powiązane:** [Misje i eventy](quest.md) · [Macierz uprawnień](../permissions/matrix.md)
