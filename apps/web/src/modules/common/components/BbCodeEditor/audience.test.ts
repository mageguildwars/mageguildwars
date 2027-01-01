import { getAudienceAt, toAudienceEntry } from './audience';

const NATSU = '0b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a11';
const LUCY = '1b6f1c52-6a0e-4a53-9d0a-0d8f6c1f2a12';

/** "|" marks the cursor */
const at = (marked: string) => {
  const cursor = marked.indexOf('|');

  return getAudienceAt(marked.replace('|', ''), cursor);
};

describe('getAudienceAt', () => {
  it.each(['napisz do @nat|', '[dla=@nat]tekst|[/dla]', '[gildia=@nat|]', '|[dla=@nat]'])(
    'ignores a cursor outside of the tag: %s',
    (marked) => {
      expect(at(marked)).toBeNull();
    },
  );

  it.each([
    ['[dla=@|]', ''],
    ['[dla=@Mała Sel|]', 'Mała Sel'],
    ['[dla=@Mała| Selene]', 'Mała Selene'],
    ['[dla=@nat|', 'nat'],
  ])('reads the typed name from %s', (marked, query) => {
    expect(at(marked)).toMatchObject({ ids: [], mention: { query, start: 5 } });
  });

  it('separates the typed name from the chosen characters', () => {
    expect(at(`[dla=${NATSU},@lu|,${LUCY}]x`)).toEqual({
      ids: [NATSU, LUCY],
      mention: { end: 45, query: 'lu', start: 42 },
    });
    expect(at(`[dla=${NATSU}@|]`)).toMatchObject({ ids: [NATSU], mention: { query: '' } });
    expect(at(`[dla=${NATSU},|${LUCY}]`)).toEqual({ ids: [NATSU, LUCY], mention: null });
  });

  it('adds a comma only when it is missing', () => {
    expect(toAudienceEntry('[dla=@', 5, LUCY)).toBe(LUCY);
    expect(toAudienceEntry(`[dla=${NATSU}, @`, 43, LUCY)).toBe(LUCY);
    expect(toAudienceEntry(`[dla=${NATSU}@`, 41, LUCY)).toBe(`,${LUCY}`);
  });
});
