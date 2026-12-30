# Quest, QuestParticipant

**Misja** lub **event** — wpis z zapisami, prowadzony przez obsługę. Sama gra toczy się w zwykłym [wątku](forum.md#thread).

## Quest

| Pole                  | Typ                                                         | Opis                                                         |
| --------------------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| `id`                  | `uuid`                                                      | Klucz główny                                                 |
| `type`                | `enum: mission \| event`                                    | Misja albo event                                             |
| `title`               | `string`                                                    | Tytuł                                                        |
| `description`         | `text`                                                      | Opis                                                         |
| `requirements`        | `text \| null`                                              | Wymagania — zwykły opis, ocenia je prowadzący                |
| `image`               | `string \| null`                                            | Obrazek — [link lub wgrany plik](README.md#obrazki)          |
| `max_participants`    | `integer \| null`                                           | Limit przyjętych postaci; `null` = bez limitu                |
| `leader_character_id` | `FK → Character`                                            | Prowadzący — [profil służbowy](character.md#profil-służbowy) |
| `leader_user_id`      | `FK → User`                                                 | Konto prowadzącego                                           |
| `thread_id`           | `FK → Thread \| null`                                       | Wątek, w którym się odbywa; wymagany od startu               |
| `status`              | `enum: recruiting \| in_progress \| completed \| cancelled` | [Etap](#przebieg)                                            |
| `started_at`          | `timestamp \| null`                                         | Data startu                                                  |
| `finished_at`         | `timestamp \| null`                                         | Data zakończenia lub anulowania                              |
| `created_at`          | `timestamp`                                                 | Data utworzenia                                              |
| `updated_at`          | `timestamp`                                                 | Data ostatniej modyfikacji                                   |

`description` i `requirements` są pisane w [BBCode](../content-format.md).

**Wątek:** nowy albo już istniejący. W jednym wątku może się odbyć kilka misji i eventów. Wpis niczego w wątku nie zmienia — ani dostępu, ani tego, kto może pisać. Usunięcie wątku czyści `thread_id`, wpis zostaje.

## QuestParticipant

Zgłoszenie postaci i zarazem jej udział.

| Pole           | Typ                                     | Opis                           |
| -------------- | --------------------------------------- | ------------------------------ |
| `quest_id`     | `FK → Quest`                            | Misja lub event                |
| `character_id` | `FK → Character`                        | Zgłoszona postać               |
| `status`       | `enum: pending \| accepted \| rejected` | Czeka, przyjęta albo odrzucona |
| `created_at`   | `timestamp`                             | Data zgłoszenia                |
| `decided_at`   | `timestamp \| null`                     | Data decyzji prowadzącego      |

Klucz główny złożony: (`quest_id`, `character_id`).

## Przebieg

```
recruiting → in_progress → completed
     └────────────┴──────→ cancelled
```

- **Nabór** (`recruiting`) — gracz zgłasza aktywną, zatwierdzoną postać (`quest.join`). Prowadzący przyjmuje ją lub odrzuca; przyjętych nie może być więcej niż `max_participants`. Do startu gracz może wycofać zgłoszenie, także przyjęte — wiersz wtedy znika.
- **W trakcie** (`in_progress`) — zapisy są zamknięte, wątek musi być wskazany.
- **Zakończona** (`completed`) — prowadzący [przyznaje PD](#przyznanie-pd).
- **Anulowana** (`cancelled`) — bez PD.

Zakończonej i anulowanej nie można wznowić. Jedna postać może brać udział w kilku misjach i eventach naraz.

## Przyznanie PD

Zakończenie i przyznanie PD to jeden krok i jedna transakcja bazy. Prowadzący:

1. podaje kwotę wspólną dla wszystkich przyjętych postaci,
2. może ją zmienić każdej z osobna, także na 0.

Każda przyjęta postać dostaje własny wpis `grant` w [historii PD](pd.md#pdtransaction), z `quest_id` i wątkiem. Powodem jest tytuł misji lub eventu. PD przyznaje się tak tylko raz — późniejsze zmiany to zwykłe [przyznanie albo korekta](pd.md).

## Kto co może

- **Tworzy i prowadzi:** Mistrz Gry, Moderator, Administrator (`quest.manage.own`). „Własna” misja to ta, którą prowadzi aktywna postać.
- **Zmienia cudze i wskazuje nowego prowadzącego:** Moderator i Administrator (`quest.manage.other`).
- **Postać z konta prowadzącego** nie może brać udziału. Tak samo nie może przejąć prowadzenia ani zakończyć misji ktoś, czyja postać w niej uczestniczy. Wyjątkiem jest Administrator ([ograniczenia](../permissions/model.md#ograniczenia-poza-macierzą)).
- **Listę, opisy i przyjęte postacie widzą wszyscy**, także goście. Zgłoszenia czekające i odrzucone widzą tylko ich autorzy i prowadzący oraz osoby z `quest.manage.other`. Link do wątku widzi tylko ten, kto ma do niego [dostęp](../permissions/model.md#dostęp-do-działów).

**Powiązane:** [Forum](forum.md) · [PD](pd.md) · [Character](character.md) · [Bestiariusz](creature.md) · [Macierz uprawnień](../permissions/matrix.md)
