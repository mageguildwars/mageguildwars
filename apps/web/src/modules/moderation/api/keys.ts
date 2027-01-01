import type { AccountListQuery } from '@mageguildwars/contracts';

export const moderationKeys = {
  all: ['moderation'] as const,
  account: (userId: string) => [...moderationKeys.all, 'account', userId] as const,
  accounts: (query: AccountListQuery) => [...moderationKeys.all, 'accounts', query] as const,
  title: (titleId: string) => [...moderationKeys.all, 'title', titleId] as const,
  titles: () => [...moderationKeys.all, 'titles'] as const,
};
