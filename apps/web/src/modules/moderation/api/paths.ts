export const getAccountPath = (userId: string) =>
  `/moderation/accounts/${encodeURIComponent(userId)}`;
