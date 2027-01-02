'use client';

import { useState } from 'react';

import {
  type CharacterSummary,
  ROLE_NAMES,
  type RoleKey,
  STAFF_ROLE_KEYS,
  type StaffRoleKey,
} from '@mageguildwars/contracts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'common/components';

import { useChangeStaffRole } from '../../api';
import { ConfirmDialog } from '../ConfirmDialog';

type StaffRoleFormProps = { accountId: string; character: CharacterSummary };

export function StaffRoleForm({ accountId, character }: StaffRoleFormProps) {
  const changeStaffRole = useChangeStaffRole(accountId, character.id);
  const [role, setRole] = useState<RoleKey>(character.role);

  return (
    <div className="flex items-center gap-2">
      <Select items={ROLE_NAMES} onValueChange={(next) => next && setRole(next)} value={role}>
        <SelectTrigger aria-label={`Rola profilu ${character.firstName}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STAFF_ROLE_KEYS.map((key) => (
            <SelectItem key={key} value={key}>
              {ROLE_NAMES[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
