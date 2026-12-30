# Role

Rola należy do **postaci**, nie do konta. Konto służy do logowania; to, co wolno zrobić i jak wygląda interfejs, wynika z aktywnej postaci.

## Definicje ról

| #   | Rola                | Klucz         | Opis                                                                                                                                              |
| --- | ------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Gracz**           | `player`      | Zwykła postać z kartą. W fabule gra po zatwierdzeniu karty.                                                                                       |
| 2   | **Mistrz Gry (GM)** | `game_master` | Prowadzenie sesji: misje i eventy, NPC opisywane w postach, tworzenie lokacji, bestiariusz, przyznawanie PD.                                      |
| 3   | **Moderator**       | `moderator`   | Moderacja kont, wątków i postów, zatwierdzanie kart postaci i zgłoszonych treści gry, misje i eventy (także cudze), bestiariusz, przyznawanie PD. |
| 4   | **Administrator**   | `admin`       | Pełna władza nad systemem, w tym nadawanie profili służbowych, treści systemowe i cofanie zakupów.                                                |

## Uwagi do ról

- **Obsługa** w tej dokumentacji to razem Mistrz Gry, Moderator i Administrator. Gdy coś wolno tylko części z nich, wymieniamy role z nazwy.
- **Mistrz Gry**, **Moderator** i **Administrator** to [profile służbowe](../data-model/character.md#profil-służbowy) — nie służą do grania. Kto prowadzi sesje i gra, ma na koncie dwie postacie.
- Jedno konto może mieć postacie z różnymi rolami. Aktywna postać gracza nie ma żadnych uprawnień służbowych.
- **Ban** nie jest rolą — dotyczy konta (`user.banned_at`). Zbanowany po zalogowaniu widzi tylko informację o banie z powodem i nie może używać żadnej postaci.
- „Owner" to potoczne określenie Administratora — nie jest osobną rolą.
- **Pierwszego Administratora** zakłada skrypt seed: jednorazowa komenda ([`admin:create`](../architecture.md#komendy-api)) tworzy profil Administratora na wskazanym, już zarejestrowanym koncie z potwierdzonym adresem. Działa tak samo lokalnie i na serwerze.
- Macierz będzie rozbudowywana wraz z kolejnymi sekcjami specyfikacji.

**Powiązane:** [matrix.md](matrix.md) · [model.md](model.md) · [Role / Permission](../data-model/permission.md) · [Character](../data-model/character.md)
