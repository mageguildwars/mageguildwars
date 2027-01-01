export const currentUserKeys = {
  all: ['current-user'] as const,
};

export const characterNameKeys = {
  all: ['character-names'] as const,
  list: (ids: string[]) => [...characterNameKeys.all, 'list', ids] as const,
  search: (search: string) => [...characterNameKeys.all, 'search', search] as const,
};

export const guildKeys = {
  all: ['guilds'] as const,
  detail: (id: string) => [...guildKeys.all, 'detail', id] as const,
  list: () => [...guildKeys.all, 'list'] as const,
  source: (id: string) => [...guildKeys.all, 'source', id] as const,
};
