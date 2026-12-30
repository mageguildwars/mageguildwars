# Mage Guild Wars — Przegląd projektu

## Opis projektu

**MageGuildWars** to aplikacja fullstackowa będąca systemem CMS (Content Management System) działającym jako platforma CRUD, przeznaczona do prowadzenia rozgrywki **PBF (Play By Forum)** — tekstowej gry fabularnej osadzonej w świecie mangi i anime **Fairy Tail**.

Aplikacja odzwierciedla działanie typowych silników forów internetowych, rozszerzonych o mechaniki RPG charakterystyczne dla świata Fairy Tail. Świat fabularny jest własną interpretacją tego uniwersum — gracze eksplorują kontynent Fiore, wstępują do gildii magów, rozwijają unikalne zdolności magiczne i uczestniczą w fabularnych wydarzeniach tworzonych przez Mistrzów Gry. Każda akcja, walka i decyzja rozgrywana jest w formie pisanej narracji, gdzie liczy się kreatywność, spójność z lore'em i jakość odgrywania postaci.

Projekt łączy tradycję forów PBF z nowoczesnymi mechanikami CMS — dając administratorom pełną kontrolę nad treścią, a graczom intuicyjne narzędzia do budowania historii.

## Cel biznesowy

MageGuildWars ma za zadanie dostarczyć społeczności PBF wyspecjalizowane środowisko, którego nie oferują generyczne platformy forowe. Kluczowe cele to:

- **Retencja graczy** — angażująca przestrzeń fabularna, system progresji postaci i aktywne gildie tworzą powody do regularnych powrotów.
- **Jakość narracji** — dedykowane narzędzia do pisania postów, zarządzania wątkami i śledzenia fabuły podnoszą poziom rozgrywki.
- **Skalowalność społeczności** — panel moderacyjny i administracyjny pozwala ekipie prowadzącej serwer zarządzać rosnącą liczbą graczy bez utraty kontroli nad światem gry.
- **Spójność świata** — centralnie zarządzane dane (gildie, magie, bestiariusz, lokacje) zapewniają jednolity kanon lore'u dla wszystkich uczestników.
- **Dostępność** — responsywny interfejs umożliwia grę zarówno na desktopie, jak i na urządzeniach mobilnych, obniżając próg wejścia dla nowych graczy.

## Stos technologiczny

TypeScript w całym stacku · Next.js + Tailwind CSS + shadcn/ui · NestJS (osobne API) · Drizzle ORM · PostgreSQL · monorepo pnpm + Turborepo.

Szczegóły, uzasadnienia i planowany układ repozytorium: [architecture.md](architecture.md).

## Charakter aplikacji

- **Typ:** CMS + forum RPG
- **Model danych:** Relacyjny (Drizzle + PostgreSQL)
- **Interakcja:** CRUD — tworzenie, odczytywanie, edytowanie i usuwanie postów, postaci, wątków, gildii i innych encji
- **Użytkownicy:** Gracze, Mistrzowie Gry (GM), Moderatorzy, Administratorzy

**Powiązane:** [Architektura](architecture.md) · [Model danych](data-model/README.md) · [Role](permissions/roles.md)
