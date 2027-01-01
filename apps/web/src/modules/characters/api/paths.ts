export const getSubmissionPath = (characterId: string) =>
  `/characters/${encodeURIComponent(characterId)}/submission`;
