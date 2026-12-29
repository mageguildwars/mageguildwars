# Rangi, statystyki i Energia Magiczna

Rangi, statystyki i tabele kosztów są **zdefiniowane w kodzie** — nie ma ich w panelu Administratora. W bazie jest tylko to, co ma postać ([CharacterStat](#characterstat)).

## Rangi

```
E → D → C → B → A → S → S+   (X)
```

Tej samej skali używają statystyki, [zaklęcia](spell.md) i [umiejętności](skill.md). **X** nie da się kupić: osiąga ją tylko zaklęcie [wzmocnione Arkaną](#arkana). [Profesje](profession.md) i [style walki](combat-style.md) mają zamiast rang poziomy I, II, III…

## Statystyki

| Klucz       | Nazwa        | Znaczenie                                                                                    |
| ----------- | ------------ | -------------------------------------------------------------------------------------------- |
| `strength`  | Siła         | Fizyczna                                                                                     |
| `endurance` | Wytrzymałość | Fizyczna                                                                                     |
| `speed`     | Szybkość     | Fizyczna                                                                                     |
| `reflexes`  | Reakcje      | Fizyczna                                                                                     |
| `arcana`    | Arkana       | Odporność na efekty magiczne (np. uśpienie, hipnoza, iluzja) i [wzmacnianie zaklęć](#arkana) |
| `ethernano` | Ethernano    | Pokłady [Energii Magicznej](#energia-magiczna)                                               |

Każda postać gracza zaczyna ze wszystkimi statystykami na E. Kolejne rangi, po jednej, kupuje się za [PD](pd.md).

## CharacterStat

| Pole           | Typ              | Opis                                    |
| -------------- | ---------------- | --------------------------------------- |
| `character_id` | `FK → Character` | Postać                                  |
| `stat`         | `enum`           | Klucz statystyki z tabeli powyżej       |
| `rank`         | `enum: E … S+`   | Kupiona ranga, bez [bonusów](effect.md) |

Klucz główny złożony: (`character_id`, `stat`). Sześć wierszy powstaje razem z postacią gracza; [profil służbowy](character.md#profil-służbowy) ich nie ma.

Bonusy stałe mogą podnieść statystykę najwyżej do S+. Koszt awansu liczymy od rangi kupionej, nie podniesionej bonusem.

## Energia Magiczna

Suma wartości wszystkich sześciu statystyk. Ethernano liczy się podwójnie:

| Ranga                |  E  |  D  |  C  |  B  |  A  |  S  | S+  |
| -------------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Pozostałe statystyki | 10  | 20  | 30  | 40  | 50  | 60  | 70  |
| Ethernano            | 20  | 40  | 60  | 80  | 100 | 120 | 140 |

- Wszystko na E: 5 × 10 + 20 = **70**. Wszystko na S+: 5 × 70 + 140 = **490**.
- Kolejność liczenia: rangi ze stałymi bonusami → suma z tabeli → stałe bonusy liczbowe do energii → stałe bonusy procentowe (procenty sumujemy, wynik zaokrąglamy w dół).
- [Bonusy warunkowe](effect.md#bonus-stały-i-warunkowy) nie wchodzą do sumy. Karta pokazuje je obok.
- Energię liczymy przy odczycie, nie zapisujemy jej w bazie.
- System pokazuje sumę i koszty zaklęć, ale **nie odlicza zużycia** w trakcie sceny — pilnują tego gracz i Mistrz Gry.

## Arkana

Arkana wzmacnia zaklęcia automatycznie i bez dopłaty PD. Musi być co najmniej równa randze zaklęcia, a działa tylko od rangi S:

| Ranga zaklęcia | Arkana S      | Arkana S+     |
| -------------- | ------------- | ------------- |
| A i niższe     | bez zmian     | bez zmian     |
| S              | działa jak S+ | działa jak S+ |
| S+             | bez zmian     | działa jak X  |

- Liczy się ranga Arkany ze stałymi bonusami.
- Wzmocnione zaklęcie kosztuje tyle energii, co przed wzmocnieniem.
- Posiadana ranga się nie zmienia: karta pokazuje obie, np. „S → S+”. [Warunki](condition.md) i bonusy zaklęcia liczą się dla rangi posiadanej.
- Umiejętności Arkana nie wzmacnia.

## Tabele kosztów

Wartości są do ustalenia ([otwarte kwestie](../open-questions.md#liczby-w-tabelach-kosztów)). Zasady:

| Koszt                      | Zasada                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- |
| PD za rangę statystyki     | Stały dla rangi                                                                                               |
| PD za rangę zaklęcia       | Stały dla rangi                                                                                               |
| PD za rangę umiejętności   | Stały dla rangi                                                                                               |
| Energia za użycie zaklęcia | Domyślny dla rangi; można go zmienić dla konkretnego zaklęcia ([`SpellRank.energy_cost`](spell.md#spellrank)) |

**Powiązane:** [Character](character.md) · [PD](pd.md) · [Spell](spell.md) · [Skill](skill.md) · [Effect](effect.md) · [Condition](condition.md)
