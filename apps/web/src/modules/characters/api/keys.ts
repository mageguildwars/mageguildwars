export const characterKeys = {
  all: ['characters'] as const,
  mine: () => [...characterKeys.all, 'mine'] as const,
  /** What may be edited depends on the character that reads */
  source: (id: string, readerId: string | undefined) =>
    [...characterKeys.all, 'source', id, readerId] as const,
  profile: (userId: string) => [...characterKeys.all, 'profile', userId] as const,
};
