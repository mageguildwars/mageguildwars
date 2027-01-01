export const characterKeys = {
  all: ['characters'] as const,
  mine: () => [...characterKeys.all, 'mine'] as const,
  source: (id: string) => [...characterKeys.all, 'source', id] as const,
  profile: (userId: string) => [...characterKeys.all, 'profile', userId] as const,
};
