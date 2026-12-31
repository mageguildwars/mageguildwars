export const characterKeys = {
  all: ['characters'] as const,
  mine: () => [...characterKeys.all, 'mine'] as const,
  profile: (userId: string) => [...characterKeys.all, 'profile', userId] as const,
};
