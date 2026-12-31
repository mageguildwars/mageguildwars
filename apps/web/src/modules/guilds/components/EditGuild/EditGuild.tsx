'use client';

import { use } from 'react';

import { getErrorMessage } from 'common/api';

import { useGuildSource } from '../../api';
import { GuildForm } from '../GuildForm';

type EditGuildProps = { params: Promise<{ guildId: string }> };

export function EditGuild({ params }: EditGuildProps) {
  const { guildId } = use(params);
  const { data: guild, error } = useGuildSource(guildId);

  if (!guild) {
    return error && <p className="text-muted-foreground">{getErrorMessage(error)}</p>;
  }

  return <GuildForm guild={guild} />;
}
