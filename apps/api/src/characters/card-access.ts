import {
  type CardStage,
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterCardField,
  type CharacterStatus,
  type CurrentUser,
  isCardWaiting,
  isStoryOpen,
  type PermissionKey,
  type RoleKey,
  STAFF_ONLY_CARD_FIELDS,
  STAFF_PROFILE_FIELDS,
} from '@mageguildwars/contracts';

type CardState = {
  /** True only for the active character, not for others of the same account */
  isOwn: boolean;
  role: RoleKey;
  status: CharacterStatus;
};

/** What a waiting card waits for; `null` when it does not wait */
export const getCardStage = (status: CharacterStatus): CardStage | null => {
  if (!isCardWaiting(status)) {
    return null;
  }

  return status === 'pending' ? 'story' : 'final';
};

/** Who changes what on a card: docs/data-model/character.md, "Edycja karty" */
export const listEditableFields = (
  { hasGuild, isOwn, role, status }: CardState & { hasGuild: boolean },
  permissions: readonly PermissionKey[],
): CharacterCardField[] => {
  if (isOwn ? isCardWaiting(status) : status === 'draft') {
    return [];
  }

  const isStaffProfile = role !== 'player';
  const canEditAsStaff = (permission: PermissionKey) =>
    permissions.includes(permission) &&
    (!isStaffProfile || permissions.includes('character.role.assign'));

  // An old draft may lack a guild; nobody else opens it, and it cannot be submitted without one
  const isOpenToOwner = (field: CharacterCardField) =>
    !STAFF_ONLY_CARD_FIELDS.includes(field) || (field === 'guildId' && !hasGuild);

  // Once the story is approved, the basic data is no longer up to the owner
  const listBasicFields = (): CharacterCardField[] => {
    if (isOwn && isStoryOpen(status)) {
      return permissions.includes('character.edit.basic.own')
        ? CHARACTER_BASIC_FIELDS.filter(isOpenToOwner)
        : [];
    }

    return canEditAsStaff('character.edit.basic.other') ? CHARACTER_BASIC_FIELDS : [];
  };
  const canEditDescription = isOwn
    ? permissions.includes('character.edit.history.own')
    : canEditAsStaff('character.edit.history.other');

  const fields: CharacterCardField[] = [
    ...listBasicFields(),
    ...(canEditDescription ? CHARACTER_DESCRIPTION_FIELDS : []),
  ];

  return isStaffProfile ? fields.filter((field) => STAFF_PROFILE_FIELDS.includes(field)) : fields;
};

/** Who sees a card: docs/data-model/character.md, "Kto widzi kartę"; `null` stands for a guest */
export const canViewCard = (
  { isOwn, role, status }: CardState,
  reader: null | Pick<CurrentUser, 'activeCharacter' | 'permissions'>,
): boolean => {
  const can = (permission: PermissionKey) => reader?.permissions.includes(permission) ?? false;

  // A staff profile has no card
  if (role !== 'player') {
    return false;
  }

  if (isOwn) {
    return can('character.view.own');
  }

  if (status === 'approved') {
    // An account without a character reads as much as a guest
    return !reader?.activeCharacter || can('character.view.other');
  }

  return status !== 'draft' && can('character.view.other.draft');
};

/** Only an Administrator decides on a card from the own account, at both stages */
export const canDecideOnCard = (
  { userId }: { userId: string },
  { activeCharacter, id, permissions }: Pick<CurrentUser, 'activeCharacter' | 'id' | 'permissions'>,
): boolean =>
  permissions.includes('character.approve') && (userId !== id || activeCharacter?.role === 'admin');
