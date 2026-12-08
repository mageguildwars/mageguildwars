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
- `.other.draft` — akcja na cudzym zasobie w stanie roboczym (przed zatwierdzeniem). Dla karty postaci oznacza to stany `pending` i `rejected` — karta w stanie `draft` pozostaje widoczna wyłącznie dla samej postaci.

Wyjątek: `profile.*` dotyczy konta, więc tam `.own` i `.other` oznaczają własne i cudze konto.

---

## Rola postaci

Każda postać ma dokładnie jedną [rolę](roles.md). Uprawnienia sprawdzamy dla **postaci wykonującej akcję**: aktywnej, a przy pisaniu posta — [wybranej do posta](../data-model/forum.md#wybór-postaci). Interfejs dostosowuje się do aktywnej postaci.

---

## Blokady konta

Pojedyncze uprawnienie można odebrać całemu kontu przez `UserRestriction`, np. prawo do tworzenia wątków bez banowania. Blokada działa na wszystkie postacie konta. Uprawnień nie da się w ten sposób dodać — od tego są profile służbowe.

---

## Goście

Gość (niezalogowany) nie ma konta, postaci ani roli — może wyłącznie czytać:

- całe forum, z wyjątkiem [lokacji „tylko dla członków”](#lokacje-tylko-dla-członków) i ukrytych postów,
- zatwierdzone karty postaci.

---

## Rozstrzyganie

Dla zalogowanych:

```
1. konto zbanowane (user.banned_at)  → ❌ nic, tylko ekran z informacją o banie
2. blokada konta na to uprawnienie   → ❌
3. rola postaci ma uprawnienie       → ✅
4. w pozostałych przypadkach         → ❌
```

---

## Ograniczenia poza macierzą

- Konto z profilem Administratora może zbanować, zablokować lub usunąć tylko Administrator.
- Cudze profile służbowe edytuje tylko Administrator.

---

## Gildie i tytuły nie nadają uprawnień

- **Tytuł** to wyłącznie napis przypisany do postaci ([Title](../data-model/title.md)) — nie nadaje uprawnień ani funkcji systemowych. Może być wymaganiem w grze ([Condition](../data-model/condition.md), `character.title`).
- **Gildia** to przynależność fabularna postaci (`character.guild_id`, [Guild](../data-model/guild.md)) — nie jest rolą ani zestawem uprawnień. Nie ma panelu zarządzania gildią ani rang z uprawnieniami.
- Jedyne miejsce, gdzie gildia wpływa na dostęp: lokacja gildii oznaczona jako „tylko dla członków" (patrz niżej).

---

## Lokacje „tylko dla członków"

Lokacja to wątek forum ([Thread](../data-model/forum.md#thread)). Dostęp rozstrzygany od góry:

1. Gość lub konto zbanowane → brak dostępu.
2. Postać z uprawnieniem `location.view.guild_restricted` → ma dostęp do wszystkich takich lokacji.
3. W pozostałych przypadkach postać musi mieć status `approved` i spełniać `character.guild_id === thread.guild_id`. Inne postacie tego konta się nie liczą.

O **widoczności** decyduje aktywna postać, a o **pisaniu** postać wybrana do posta.

**Powiązane:** [roles.md](roles.md) · [matrix.md](matrix.md) · [Permission / Role](../data-model/permission.md) · [User](../data-model/user.md)
