export const ROLE_KEYS = ['player', 'game_master', 'moderator', 'admin'] as const;

export type RoleKey = (typeof ROLE_KEYS)[number];

export const STAFF_ROLE_KEYS = ['game_master', 'moderator', 'admin'] as const;

export type StaffRoleKey = (typeof STAFF_ROLE_KEYS)[number];

export const ROLE_NAMES: Record<RoleKey, string> = {
  admin: 'Administrator',
  game_master: 'Mistrz Gry',
  moderator: 'Moderator',
  player: 'Gracz',
};

type PermissionDefinition = { description: string; roles: readonly RoleKey[] };

const EVERYONE = ROLE_KEYS;
const STAFF: readonly RoleKey[] = STAFF_ROLE_KEYS;
const MODERATORS: readonly RoleKey[] = ['moderator', 'admin'];
const ADMIN_ONLY: readonly RoleKey[] = ['admin'];
const PLAYER_ONLY: readonly RoleKey[] = ['player'];

// Mirrors docs/permissions/matrix.md (kept in sync by a test in apps/api)
export const PERMISSIONS = {
  'profile.view': { description: 'Podgląd profilu konta (lista postaci)', roles: EVERYONE },
  'profile.edit.basic.own': {
    description: 'Edycja danych podstawowych (własnych)',
    roles: EVERYONE,
  },
  'profile.edit.notifications.own': {
    description: 'Edycja powiadomień (własnych)',
    roles: EVERYONE,
  },
  'profile.password.change.own': { description: 'Zmiana hasła (własnego)', roles: EVERYONE },
  'profile.edit.basic.other': { description: 'Zmiana loginu (cudzego)', roles: MODERATORS },
  'profile.edit.email.other': {
    description: 'Zmiana adresu e-mail (cudzego)',
    roles: ADMIN_ONLY,
  },
  'profile.edit.notifications.other': {
    description: 'Edycja powiadomień (cudzych)',
    roles: ADMIN_ONLY,
  },
  'profile.password.reset.other': { description: 'Reset hasła (cudzego)', roles: ADMIN_ONLY },
  'user.ban': { description: 'Banowanie konta', roles: MODERATORS },
  'user.restrict': { description: 'Nakładanie blokad na konto', roles: MODERATORS },
  'user.delete': { description: 'Usuwanie konta (anonimizacja)', roles: ADMIN_ONLY },
  'character.view.other': {
    description: 'Podgląd części publicznej zatwierdzonej karty (cudzej)',
    roles: EVERYONE,
  },
  'character.view.own': {
    description: 'Podgląd własnej karty postaci (w tym draft)',
    roles: EVERYONE,
  },
  'character.view.other.draft': {
    description: 'Podgląd niezatwierdzonej karty postaci (cudzej)',
    roles: MODERATORS,
  },
  'character.view.private.other': {
    description: 'Podgląd części prywatnej karty (cudzej)',
    roles: STAFF,
  },
  'character.create': { description: 'Utworzenie karty postaci', roles: EVERYONE },
  'character.edit.basic.own': {
    description: 'Edycja danych podstawowych (własnych)',
    roles: EVERYONE,
  },
  'character.edit.history.own': {
    description: 'Edycja historii postaci (własnej)',
    roles: EVERYONE,
  },
  'character.edit.magic.own': { description: 'Zarządzanie magią (własną)', roles: PLAYER_ONLY },
  'character.edit.spells.own': {
    description: 'Zarządzanie zaklęciami (własnymi)',
    roles: PLAYER_ONLY,
  },
  'character.edit.skills.own': {
    description: 'Zarządzanie umiejętnościami (własnymi)',
    roles: PLAYER_ONLY,
  },
  'character.edit.stats.own': {
    description: 'Rozwijanie statystyk (własnych)',
    roles: PLAYER_ONLY,
  },
  'character.edit.items.own': {
    description: 'Zarządzanie przedmiotami (własnymi)',
    roles: PLAYER_ONLY,
  },
  'character.edit.professions.own': {
    description: 'Zarządzanie profesjami (własnymi)',
    roles: PLAYER_ONLY,
  },
  'character.edit.combat_styles.own': {
    description: 'Zarządzanie stylami walki (własnymi)',
    roles: PLAYER_ONLY,
  },
  'character.approve': {
    description: 'Zatwierdzenie / odrzucenie karty postaci',
    roles: MODERATORS,
  },
  'character.edit.basic.other': {
    description: 'Edycja danych podstawowych (cudzych)',
    roles: MODERATORS,
  },
  'character.edit.history.other': {
    description: 'Edycja historii postaci (cudzej)',
    roles: MODERATORS,
  },
  'character.edit.magic.other': { description: 'Zarządzanie magią (cudzą)', roles: ADMIN_ONLY },
  'character.edit.spells.other': {
    description: 'Zarządzanie zaklęciami (cudzymi)',
    roles: ADMIN_ONLY,
  },
  'character.edit.skills.other': {
    description: 'Zarządzanie umiejętnościami (cudzymi)',
    roles: ADMIN_ONLY,
  },
  'character.edit.stats.other': { description: 'Edycja statystyk (cudzych)', roles: ADMIN_ONLY },
  'character.edit.items.other': {
    description: 'Zarządzanie przedmiotami (cudzymi)',
    roles: ADMIN_ONLY,
  },
  'character.edit.professions.other': {
    description: 'Zarządzanie profesjami (cudzymi)',
    roles: ADMIN_ONLY,
  },
  'character.edit.combat_styles.other': {
    description: 'Zarządzanie stylami walki (cudzymi)',
    roles: ADMIN_ONLY,
  },
  'character.pd.grant': { description: 'Przyznawanie PD', roles: STAFF },
  'character.pd.revert': { description: 'Cofanie zakupów i korekty PD', roles: ADMIN_ONLY },
  'character.role.assign': {
    description: 'Zakładanie profili służbowych i nadawanie ról',
    roles: ADMIN_ONLY,
  },
  'character.delete': { description: 'Usuwanie postaci', roles: ADMIN_ONLY },
  'game.view': { description: 'Przeglądanie katalogu treści gry', roles: EVERYONE },
  'game.propose': {
    description: 'Zgłaszanie własnych treści (magie, zaklęcia, umiejętności, przedmioty)',
    roles: PLAYER_ONLY,
  },
  'game.review': { description: 'Zatwierdzanie i odrzucanie zgłoszeń', roles: MODERATORS },
  'game.manage': {
    description: 'Tworzenie treści systemowych i edycja zatwierdzonych',
    roles: ADMIN_ONLY,
  },
  'title.manage': {
    description: 'Tworzenie, przyznawanie i odbieranie tytułów',
    roles: ADMIN_ONLY,
  },
  'quest.join': { description: 'Zgłaszanie własnej postaci', roles: PLAYER_ONLY },
  'quest.manage.own': { description: 'Tworzenie i prowadzenie (własnych)', roles: STAFF },
  'quest.manage.other': { description: 'Zmiana i prowadzenie (cudzych)', roles: MODERATORS },
  'creature.view': { description: 'Bestiariusz: część opisowa', roles: EVERYONE },
  'creature.view.private': { description: 'Bestiariusz: dane dla obsługi', roles: STAFF },
  'creature.manage': {
    description: 'Dodawanie, edycja i usuwanie wpisów w bestiariuszu',
    roles: STAFF,
  },
  'world.manage': { description: 'Zmiana daty świata', roles: ADMIN_ONLY },
  'guild.manage': { description: 'Zakładanie i edycja gildii', roles: ADMIN_ONLY },
  'location.view.guild_restricted': {
    description: 'Dostęp do wszystkich lokacji „tylko dla członków”',
    roles: STAFF,
  },
  'category.manage': { description: 'Zarządzanie kategoriami', roles: ADMIN_ONLY },
  'section.manage': { description: 'Zarządzanie działami', roles: ADMIN_ONLY },
  'thread.create': { description: 'Tworzenie wątków poza fabułą', roles: EVERYONE },
  'thread.create.roleplay': { description: 'Tworzenie wątków fabularnych (lokacji)', roles: STAFF },
  'thread.edit.title.own': { description: 'Zmiana tytułu własnego wątku', roles: EVERYONE },
  'thread.manage': { description: 'Edycja, przenoszenie i usuwanie wątków', roles: MODERATORS },
  'thread.close': { description: 'Zamykanie wątków', roles: MODERATORS },
  'thread.pin': { description: 'Przyklejanie wątków', roles: MODERATORS },
  'post.create': { description: 'Pisanie postów', roles: EVERYONE },
  'post.edit.own': { description: 'Edycja własnych postów', roles: EVERYONE },
  'post.edit.other': { description: 'Edycja cudzych postów', roles: MODERATORS },
  'post.delete': { description: 'Usuwanie postów', roles: MODERATORS },
  'post.move': { description: 'Przenoszenie postów', roles: MODERATORS },
  'post.hide': { description: 'Ukrywanie postów', roles: MODERATORS },
  'content.view.hidden': {
    description: 'Podgląd wszystkich cudzych ukrytych fragmentów',
    roles: MODERATORS,
  },
  'content.view.gm': {
    description: 'Podgląd cudzych [mg], [misja], [dla], [gildia]',
    roles: STAFF,
  },
  'content.use.mission': { description: 'Wstawianie [misja]', roles: STAFF },
  'content.search.hidden': {
    description: 'Wyszukiwanie w ukrytych fragmentach',
    roles: MODERATORS,
  },
} as const satisfies Record<string, PermissionDefinition>;

export type PermissionKey = keyof typeof PERMISSIONS;

export const PERMISSION_KEYS = Object.keys(PERMISSIONS) as PermissionKey[];

// An account without an active character may only create one and manage its own profile
export const PERMISSIONS_WITHOUT_CHARACTER: readonly PermissionKey[] = [
  'character.create',
  'profile.edit.basic.own',
  'profile.edit.notifications.own',
  'profile.password.change.own',
];

/** Only what every player may do can be taken away from an account; staff rights go with the staff profile */
export const RESTRICTABLE_PERMISSIONS: readonly PermissionKey[] = PERMISSION_KEYS.filter((key) =>
  PERMISSIONS[key].roles.some((role) => role === 'player'),
);

type GroupOf<Key> = Key extends `${infer Group}.${string}` ? Group : never;

const PERMISSION_GROUP_NAMES: Record<GroupOf<PermissionKey>, string> = {
  category: 'Forum',
  character: 'Karta postaci',
  content: 'Treść',
  creature: 'Bestiariusz',
  game: 'Treści gry',
  guild: 'Gildie',
  location: 'Lokacje',
  post: 'Posty',
  profile: 'Profil',
  quest: 'Misje i eventy',
  section: 'Forum',
  thread: 'Wątki',
  title: 'Tytuły',
  user: 'Konta',
  world: 'Świat',
};

/** Some descriptions repeat between groups, so on its own a description may be ambiguous */
export const getPermissionLabel = (key: PermissionKey): string => {
  const group = key.split('.')[0] as GroupOf<PermissionKey>;

  return `${PERMISSION_GROUP_NAMES[group]}: ${PERMISSIONS[key].description}`;
};
