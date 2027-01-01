import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterCardField,
  type CharacterStatus,
  type CurrentUser,
  type PermissionKey,
  type RoleKey,
  STAFF_PROFILE_FIELDS,
} from '@mageguildwars/contracts';

type CardState = {
  /** True only for the active character, not for others of the same account */
  isOwn: boolean;
  role: RoleKey;
  status: CharacterStatus;
};

/** Who changes what on a card: docs/data-model/character.md, "Edycja karty" */
export const listEditableFields = (
  { isOwn, role, status }: CardState,
  permissions: readonly PermissionKey[],
): CharacterCardField[] => {
  if (status === (isOwn ? 'pending' : 'draft')) {
    return [];
  }

  const isStaffProfile = role !== 'player';
  const canEditAsStaff = (permission: PermissionKey) =>
    permissions.includes(permission) &&
    (!isStaffProfile || permissions.includes('character.role.assign'));

  // Once the card is approved, its basic data is no longer up to the owner
  const canEditBasics =
    isOwn && status !== 'approved'
      ? permissions.includes('character.edit.basic.own')
      : canEditAsStaff('character.edit.basic.other');
  const canEditDescription = isOwn
    ? permissions.includes('character.edit.history.own')
    : canEditAsStaff('character.edit.history.other');

  const fields: CharacterCardField[] = [
    ...(canEditBasics ? CHARACTER_BASIC_FIELDS : []),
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

/** Only an Administrator decides on a card from the own account */
export const canDecideOnCard = (
  { userId }: { userId: string },
  { activeCharacter, id, permissions }: Pick<CurrentUser, 'activeCharacter' | 'id' | 'permissions'>,
): boolean =>
  permissions.includes('character.approve') && (userId !== id || activeCharacter?.role === 'admin');
