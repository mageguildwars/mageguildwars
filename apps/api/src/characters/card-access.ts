import {
  CHARACTER_BASIC_FIELDS,
  CHARACTER_DESCRIPTION_FIELDS,
  type CharacterCardField,
  type CharacterStatus,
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
