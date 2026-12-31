export const currentUserKeys = {
  all: ['current-user'] as const,
};

export const guildKeys = {
  all: ['guilds'] as const,
  detail: (id: string) => [...guildKeys.all, 'detail', id] as const,
  list: () => [...guildKeys.all, 'list'] as const,
  source: (id: string) => [...guildKeys.all, 'source', id] as const,
};
