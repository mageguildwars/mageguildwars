// Resolved per call, not at import: a missing value must not break `next build` of pages that never call the API
export const getApiUrl = (): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_API_URL is not set (see apps/web/.env.example)');
  }

  return apiUrl;
};
