export const getAccountPath = (userId: string) =>
  `/moderation/accounts/${encodeURIComponent(userId)}`;

export const getTitlePath = (titleId: string) => `/titles/${encodeURIComponent(titleId)}`;
