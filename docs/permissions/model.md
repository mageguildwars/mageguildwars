# Model uprawnień — zasady projektowe

System uprawnień oparty jest o **Permission-based RBAC** z dwiema warstwami: rolą systemową oraz wyjątkami indywidualnymi. Tytuły i przynależność do gildii **nie nadają uprawnień** (patrz niżej).

Definicje encji (`Role`, `Permission`, `RolePermission`, `UserPermission`): [permission.md](../data-model/permission.md).

---

## Klucze uprawnień opisują akcję i zakres, nie rolę

Klucz uprawnienia mówi **co** można zrobić i **na czym** — nigdy **kto** to robi. Role to osobna warstwa przypisująca zestawy uprawnień.

```
✅ character.edit.basic.other   → edytujesz cudze dane podstawowe
❌ character.edit.basic.mod     → (anty-wzorzec: rola w nazwie uprawnienia)
```

Konwencja zakresu:

- `.own` — akcja na własnym zasobie
- `.other` — akcja na cudzym zasobie
- `.other.draft` — akcja na cudzym zasobie w stanie roboczym (przed zatwierdzeniem). Dla karty postaci oznacza to stany `pending` i `rejected` — karta w stanie `draft` pozostaje widoczna wyłącznie dla właściciela.

---

## Konto jest nadrzędne wobec postaci

Uprawnienia należą do **konta**; postacie są przypisane do konta. To, co wynika z konta, ma pierwszeństwo przed tym, co wynika z postaci: ban konta blokuje wszystkie jego postacie, a uprawnienie konta może otworzyć dostęp, którego sama postać by nie dała.

---

## Warstwa 1 — Rola systemowa

Fundament systemu. Każdy użytkownik ma dokładnie jedną rolę (spośród 6 zdefiniowanych). Rola przypisuje bazowy zestaw uprawnień.

---

## Warstwa 2 — Wyjątki indywidualne (user overrides)

Każdemu użytkownikowi można nadać lub odebrać konkretne uprawnienie niezależnie od roli, przez tabelę `user_permissions`:

```
user_permissions
─────────────────────────────────────
user_id        → który użytkownik
permission_id  → które uprawnienie
granted        → true = dodane / false = odebrane
```

Przykłady zastosowania: zaufany gracz z dostępem do jednej funkcji GM bez zmiany roli; gracz z odebranym prawem do tworzenia wątków bez banowania.

**Ban ma pierwszeństwo przed nadanymi wyjątkami:** na zbanowanym koncie `granted = true` nie działa. Rekordy zostają w bazie i obowiązują ponownie po zmianie roli.

---

## Priorytet decyzji (pełny)

```
1. user_permissions.granted = false  → ❌ zawsze nie  (blokada nie do ominięcia)
2. rola Zbanowany                    → decyduje wyłącznie rola
3. user_permissions.granted = true   → ✅ tak
4. brak override → sprawdź rolę systemową
5. brak w roli   → ❌ odmowa
```

---

## Gildie i tytuły nie nadają uprawnień

- **Tytuł** to wyłącznie napis przypisany do postaci ([Title](../data-model/title.md)) — nie odblokowuje żadnych funkcji.
- **Gildia** to przynależność fabularna postaci (`character.guild_id`, [Guild](../data-model/guild.md)) — nie jest rolą ani zestawem uprawnień. Nie ma panelu zarządzania gildią ani rang z uprawnieniami.
- Jedyne miejsce, gdzie gildia wpływa na dostęp: lokacja gildii oznaczona jako „tylko dla członków" (patrz niżej).

---

## Lokacje „tylko dla członków"

Dostęp rozstrzygany od góry:

1. Konto zbanowane → tylko treści publiczne, niezależnie od postaci.
2. Konto z uprawnieniem `location.view.guild_restricted` → widzi wszystkie takie lokacje.
3. W pozostałych przypadkach decyduje **aktywna (wybrana) postać** konta: musi mieć status `approved` i spełniać `character.guild_id === location.guild_id`. Inne postacie tego konta się nie liczą.

**Powiązane:** [roles.md](roles.md) · [matrix.md](matrix.md) · [Permission / Role](../data-model/permission.md) · [User](../data-model/user.md)
