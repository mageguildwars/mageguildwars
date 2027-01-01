import { type KeyboardEvent, useState } from 'react';

import { useCharacterSearch } from 'common/api';

import { getAudienceAt, toAudienceEntry } from './audience';

type AudiencePickerOptions = {
  /** `null` when the field has no cursor, e.g. a part of the text is selected */
  cursor: null | number;
  onReplace: (start: number, end: number, text: string) => void;
  text: string;
};

/** Turns a name typed after "@" in `[dla=…]` into the id of the chosen character */
export const useAudiencePicker = ({ cursor, onReplace, text }: AudiencePickerOptions) => {
  const [active, setActive] = useState({ index: 0, key: '' });
  const [dismissedKey, setDismissedKey] = useState('');

  const audience = cursor === null ? null : getAudienceAt(text, cursor);
  const mention = audience?.mention ?? null;
  const key = mention ? `${mention.start}:${mention.query}` : '';
  const query = mention && key !== dismissedKey ? mention.query : '';
  const { data, isPlaceholderData } = useCharacterSearch(query);

  const suggestions = query ? data?.filter(({ id }) => !audience?.ids.includes(id)) : undefined;
  const count = suggestions?.length ?? 0;
  // A new text starts again from the first result
  const activeIndex = active.key === key ? Math.min(active.index, Math.max(count - 1, 0)) : 0;

  const pick = (id: string) => {
    if (mention) {
      onReplace(mention.start, mention.end, toAudienceEntry(text, mention.start, id));
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!query) {
      return;
    }

    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

    if (step && count > 0) {
      event.preventDefault();
      setActive({ index: (activeIndex + step + count) % count, key });
    } else if (event.key === 'Enter') {
      // A line break would break the tag, so Enter does nothing until there is something to choose
      event.preventDefault();
      const suggestion = suggestions?.[activeIndex];

      if (suggestion && !isPlaceholderData) {
        pick(suggestion.id);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setDismissedKey(key);
    }
  };

  return { activeIndex, audience, handleKeyDown, pick, query, suggestions };
};
