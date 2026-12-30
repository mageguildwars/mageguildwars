# Rangi, statystyki i Energia Magiczna

Rangi, statystyki i tabele kosztów są **zdefiniowane w kodzie** — nie ma ich w panelu Administratora. W bazie jest tylko to, co ma postać ([CharacterStat](#characterstat)).

## Rangi

```
E → D → C → B → A → S → S+   (X)
```

Tej samej skali używają statystyki, [zaklęcia](spell.md) i [umiejętności](skill.md). **X** nie da się kupić: osiąga ją tylko zaklęcie [wzmocnione Arkaną](#arkana). [Profesje](profession.md) i [style walki](combat-style.md) mają zamiast rang poziomy I–V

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

Bonusy stałe mogą podnieść statystykę najwyżej do S+, a ujemne obniżyć ją najniżej do E. Koszt awansu liczymy od rangi kupionej, nie podniesionej bonusem.

## Ograniczenia rozwoju

Przy zakupie rangi statystyki sprawdzamy, czy **podnoszona** statystyka:

1. **Limit różnicy** — nie wyprzedzi najniższej statystyki o więcej niż 3 rangi. Przykład: przy innej statystyce na E najwyższa możliwa ranga to B.
2. **Ciało albo magia** — nie złamie podziału:
   - Siła i Wytrzymałość rosną najwyżej do A, gdy Ethernano jest na S lub S+,
   - Ethernano rośnie najwyżej do A, gdy Siła lub Wytrzymałość jest na S lub S+.

   Szybkości, Reakcji i Arkany ten podział nie dotyczy.

Liczą się rangi **kupione**. Bonusy niczego nie blokują i mogą podnieść statystykę ponad te limity (najwyżej do S+). [Cofnięcie zakupu i korekta](pd.md#cofanie-i-korekty) nie sprawdzają ograniczeń; najniższą statystykę zawsze można potem podnieść.

## Energia Magiczna

Suma wartości wszystkich sześciu statystyk. Ethernano daje najwięcej, a jego przewaga rośnie z rangą:

| Ranga                |  E  |  D  |  C  |  B  |  A  |  S  | S+  |
| -------------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Pozostałe statystyki | 10  | 20  | 30  | 40  | 50  | 60  | 70  |
| Ethernano            | 20  | 40  | 80  | 130 | 190 | 280 | 390 |

- Nowa postać, wszystko na E: 5 × 10 + 20 = **70**.
- Najwięcej bez bonusów, przy [ograniczeniach rozwoju](#ograniczenia-rozwoju): Ethernano na S+ → 2 × 50 + 3 × 70 + 390 = **700**; Siła i Wytrzymałość na S+ → 5 × 70 + 190 = **540**.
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

Koszt PD to cena **jednego awansu** na daną rangę lub poziom, nie suma od początku.

| Koszt rangi                                       |  E  |  D  |  C  |  B  |  A  |  S  | S+  |
| ------------------------------------------------- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| PD: Siła, Wytrzymałość, Szybkość, Reakcje, Arkana |  —  | 15  | 30  | 45  | 60  | 75  | 90  |
| PD: Ethernano                                     |  —  | 20  | 40  | 60  | 80  | 100 | 120 |
| PD: zaklęcie, umiejętność                         |  5  | 10  | 15  | 20  | 25  | 30  | 35  |
| Energia: użycie zaklęcia                          |  5  | 10  | 20  | 35  | 50  | 70  | 95  |

| Koszt poziomu                                                |  I  | II  | III | IV  |  V  |
| ------------------------------------------------------------ | :-: | :-: | :-: | :-: | :-: |
| PD: [profesja](profession.md), [styl walki](combat-style.md) | 10  | 20  | 30  | 40  | 50  |

- Statystyki na E są za darmo, od początku.
- Koszt energii jest domyślny — można go zmienić dla konkretnego zaklęcia ([`SpellRank.energy_cost`](spell.md#spellrank)). Kosztów PD z tabel się nie zmienia.
- Magie i przedmioty mają własny `pd_cost`.

**Powiązane:** [Character](character.md) · [PD](pd.md) · [Spell](spell.md) · [Skill](skill.md) · [Effect](effect.md) · [Condition](condition.md)
