import type { CurrentUser, HiddenNode } from '@mageguildwars/contracts';

/** `null` stands for a guest or a banned account */
export type ContentReader = Pick<CurrentUser, 'activeCharacter' | 'guildId' | 'permissions'> | null;

type FragmentContext = {
  /** True when the reader's active character wrote the text; some texts have no author at all */
  isAuthor?: boolean;
};

/** Who sees which fragment: docs/content-format.md, "Ukryta treść" */
export const canSeeFragment = (
  { audience, tag }: Pick<HiddenNode, 'audience' | 'tag'>,
  reader: ContentReader,
  { isAuthor = false }: FragmentContext = {},
): boolean => {
  if (!reader) {
    return false;
  }

  const { activeCharacter, guildId, permissions } = reader;

  if (
    permissions.includes('content.view.hidden') ||
    (tag !== 'hide' && permissions.includes('content.view.gm')) ||
    (tag !== 'misja' && isAuthor)
  ) {
    return true;
  }

  if (tag === 'dla') {
    return activeCharacter !== null && audience.includes(activeCharacter.id);
  }

  return tag === 'gildia' && guildId !== null && audience.includes(guildId);
};
