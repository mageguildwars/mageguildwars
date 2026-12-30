export const characterKeys = {
  all: ['characters'] as const,
  mine: () => [...characterKeys.all, 'mine'] as const,
};
