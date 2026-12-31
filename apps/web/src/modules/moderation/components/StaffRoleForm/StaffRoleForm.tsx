'use client';

import { useState } from 'react';

import {
  type CharacterSummary,
  ROLE_NAMES,
  STAFF_ROLE_KEYS,
  type StaffRoleKey,
} from '@mageguildwars/contracts';
import { NativeSelect, NativeSelectOption } from 'common/components';

import { useChangeStaffRole } from '../../api';
import { ConfirmDialog } from '../ConfirmDialog';

type StaffRoleFormProps = { accountId: string; character: CharacterSummary };

export function StaffRoleForm({ accountId, character }: StaffRoleFormProps) {
  const changeStaffRole = useChangeStaffRole(accountId, character.id);
  const [role, setRole] = useState(character.role);

  return (
    <div className="flex items-center gap-2">
      <NativeSelect
        aria-label={`Rola profilu ${character.firstName}`}
        onChange={({ target }) => setRole(target.value as StaffRoleKey)}
        value={role}
      >
        {STAFF_ROLE_KEYS.map((key) => (
          <NativeSelectOption key={key} value={key}>
            {ROLE_NAMES[key]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <ConfirmDialog
        confirmLabel="Zmień rolę"
        isDisabled={role === character.role}
        onConfirm={() => changeStaffRole.mutateAsync({ role: role as StaffRoleKey })}
        title="Zmienić rolę profilu?"
        triggerLabel="Zmień…"
      >
        {character.firstName}: {ROLE_NAMES[character.role]} → {ROLE_NAMES[role]}. Nowe uprawnienia
        działają od razu.
      </ConfirmDialog>
    </div>
  );
}
