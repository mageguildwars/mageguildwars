# Model uprawnień — zasady projektowe

System uprawnień oparty jest o **Permission-based RBAC**: uprawnienia daje rola **postaci**, a **konto** może je tylko odbierać (blokady, ban). Tytuły i przynależność do gildii **nie nadają uprawnień** (patrz niżej).

Definicje encji (`Role`, `Permission`, `RolePermission`, `UserRestriction`): [permission.md](../data-model/permission.md).

---

## Klucze uprawnień opisują akcję i zakres, nie rolę

Klucz uprawnienia mówi **co** można zrobić i **na czym** — nigdy **kto** to robi. Role to osobna warstwa przypisująca zestawy uprawnień.

```
✅ character.edit.basic.other   → edytujesz cudze dane podstawowe
❌ character.edit.basic.mod     → (anty-wzorzec: rola w nazwie uprawnienia)
```

Konwencja zakresu:

- `.own` — akcja na zasobie **aktywnej postaci** (jej karcie, jej postach)
- `.other` — akcja na zasobie każdej innej postaci, **także z tego samego konta**
- `.other.draft` — akcja na cudzym zasobie w stanie roboczym (przed zatwierdzeniem). Dla karty postaci oznacza to wszystkie stany między `draft` a `approved` — karta w stanie `draft` pozostaje widoczna wyłącznie dla samej postaci.

Wyjątek: `profile.*` dotyczy konta, więc tam `.own` i `.other` oznaczają własne i cudze konto.

---

## Rola postaci

Każda postać ma dokładnie jedną [rolę](roles.md). Uprawnienia sprawdzamy dla **postaci wykonującej akcję**: aktywnej, a przy pisaniu posta — [wybranej do posta](../data-model/forum.md#wybór-postaci). Interfejs dostosowuje się do aktywnej postaci.

---

## Blokady konta

Pojedyncze uprawnienie można odebrać całemu kontu przez `UserRestriction`, np. prawo do tworzenia wątków bez banowania. Blokada działa na wszystkie postacie konta. Uprawnień nie da się w ten sposób dodać — od tego są profile służbowe.

Zablokować można tylko uprawnienia, które ma rola Gracz. Uprawnienia obsługi odbiera się zmianą roli profilu służbowego. Powód blokady jest wymagany, a właściciel widzi go w ustawieniach konta.

---

## Goście

Gość (niezalogowany) nie ma konta, postaci ani roli — może wyłącznie czytać:

- te [działy](#dostęp-do-działów), które może czytać rola Gracz, z wyjątkiem [lokacji „tylko dla członków”](#lokacje-tylko-dla-członków) i ukrytych postów,
- [część publiczną](../data-model/character.md#część-publiczna-i-prywatna) zatwierdzonych kart postaci,
- strony [gildii](../data-model/guild.md),
- listę i opisy [misji i eventów](../data-model/quest.md#kto-co-może),
- [datę świata](../data-model/world.md).

Gość nie widzi [profili kont](../data-model/user.md#profil), [ukrytej treści](../content-format.md#ukryta-treść), [bestiariusza](../data-model/creature.md) ani katalogu treści gry (magie, zaklęcia, umiejętności, przedmioty, profesje, style walki).

---

## Rozstrzyganie

Dla zalogowanych:

```
1. konto zbanowane (user.banned_at)  → ❌ nic, tylko ekran z informacją o banie i powodem
2. blokada konta na to uprawnienie   → ❌
3. konto bez aktywnej postaci        → ✅ tylko character.create i profile.*.own
4. rola postaci ma uprawnienie       → ✅
5. w pozostałych przypadkach         → ❌
```

Konto nie ma aktywnej postaci od rejestracji do założenia [pierwszej postaci](../data-model/character.md#pierwsza-postać) oraz gdy [usunięto jego ostatnią](../data-model/character.md#usuwanie-postaci). Do utworzenia nowej czyta to samo, co [gość](#goście).

---

## Ograniczenia poza macierzą

- **Hierarchia kont:** Gracz < Mistrz Gry < Moderator < Administrator. O randze konta decyduje najwyższa rola wśród jego nieusuniętych postaci, nie tylko aktywnej; konto bez postaci liczy się jak Gracz. Moderator edytuje, banuje i blokuje tylko konta o randze niższej niż Moderator. Administratora hierarchia nie ogranicza. Po stronie wykonującego liczy się rola aktywnej postaci. Hierarchia dotyczy kont, nie [kart postaci](../data-model/character.md#edycja-karty).
- **Własne konto:** nikt nie może sam siebie zbanować, zablokować ani usunąć, a login, adres i hasło zmienia w ustawieniach konta. Nie można też zmienić roli profilu ani usunąć postaci, której się właśnie używa. Dzięki temu zawsze zostaje co najmniej jeden Administrator.
- Cudze profile służbowe edytuje tylko Administrator (`character.role.assign`).
- `character.edit.basic.own` działa tylko przed zatwierdzeniem historii (`draft`, `rejected`) i nie obejmuje imienia, nazwiska, gildii ani rangi w niej; te pola zmienia zawsze Moderator lub Administrator, a po zatwierdzeniu historii dotyczy to wszystkich danych podstawowych ([Edycja karty](../data-model/character.md#edycja-karty)).
- Tylko Administrator może [zatwierdzić lub odrzucić](../data-model/character.md#decyzja) kartę postaci z własnego konta (w obu etapach), zatwierdzić [zgłoszoną przez nią treść](../data-model/README.md#zgłaszanie-i-zatwierdzanie-treści) i przyznać jej PD — Mistrz Gry i Moderator nie nagradzają sami siebie.
- Postać z konta prowadzącego nie może brać udziału w jego [misji lub evencie](../data-model/quest.md#kto-co-może), chyba że prowadzi Administrator. Tak samo tylko Administrator może przejąć lub zakończyć misję, w której uczestniczy postać z jego konta.
- Zakupy za PD (`character.edit.*.own` dla statystyk i posiadanych rzeczy) działają od zatwierdzenia historii, z przerwą na `final_pending` ([PD](../data-model/pd.md#zakup)).
- Karty w stanie `draft` nie edytuje nikt poza jej postacią.
- Karty w stanie `pending` i `final_pending` nie edytuje jej właściciel — może ją tylko wycofać.

---

## Dostęp do działów

Każdy dział może zawęzić dla poszczególnych ról czytanie, pisanie postów i zakładanie wątków ([SectionRolePermission](../data-model/forum.md#sectionrolepermission)).

- Ustawienia działu **tylko zawężają** macierz — nigdy nie dają uprawnienia, którego rola nie ma.
- Dział bez własnych ustawień dziedziczy je po dziale nadrzędnym; dział główny bez ustawień niczego nie ogranicza.
- Poddział może nadpisać ustawienia rodzica, ale nie da czytania roli, która nie widzi rodzica.
- Kto nie może czytać działu, nie może w nim pisać ani zakładać wątków.
- Administrator ma dostęp zawsze.
- Gość czyta to, co rola Gracz.
- O widoczności decyduje aktywna postać, a o pisaniu postać wybrana do posta.
- Kategoria bez widocznych działów się nie wyświetla.

W lokacji „tylko dla członków” muszą być spełnione obie reguły — działu i [lokacji](#lokacje-tylko-dla-członków).

---

## Gildie i tytuły nie nadają uprawnień

- **Tytuł** to wyłącznie napis przypisany do postaci ([Title](../data-model/title.md)) — nie nadaje uprawnień ani funkcji systemowych.
- **Gildia** to przynależność fabularna postaci (`character.guild_id`, [Guild](../data-model/guild.md)) — nie jest rolą ani zestawem uprawnień. Gildie zakłada i edytuje Administrator (`guild.manage`); członkowie nie mają panelu zarządzania gildią ani rang z uprawnieniami.
- Gildia wpływa na dostęp tylko w dwóch miejscach: lokacja gildii oznaczona jako „tylko dla członków" (patrz niżej) i fragment [`[gildia=…]`](../content-format.md#ukryta-treść).

---

## Lokacje „tylko dla członków"

Lokacja to wątek forum ([Thread](../data-model/forum.md#thread)). Dostęp rozstrzygany od góry:

1. Gość lub konto zbanowane → brak dostępu.
2. Postać z uprawnieniem `location.view.guild_restricted` → ma dostęp do wszystkich takich lokacji.
3. W pozostałych przypadkach postać musi mieć status `approved` i spełniać `character.guild_id === thread.guild_id`. Inne postacie tego konta się nie liczą.

O **widoczności** decyduje aktywna postać, a o **pisaniu** postać wybrana do posta.

**Powiązane:** [roles.md](roles.md) · [matrix.md](matrix.md) · [Permission / Role](../data-model/permission.md) · [User](../data-model/user.md)
