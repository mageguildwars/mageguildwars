import { getBbCodeExcerpt, imageLinkSchema, parseBbCode } from '@mageguildwars/contracts';

const excerpt = (text: string, maxLength = 200) =>
  getBbCodeExcerpt(parseBbCode(text).nodes, maxLength);

describe('imageLinkSchema', () => {
  it.each([
    ['https://example.test/crest.png', 'https://example.test/crest.png'],
    [' http://example.test/a.jpg?size=2 ', 'http://example.test/a.jpg?size=2'],
    ['', ''],
  ])('accepts %j', (value, expected) => {
    expect(imageLinkSchema.parse(value)).toBe(expected);
  });

  it.each([
    'javascript:alert(1)',
    'data:image/png;base64,AAAA',
    'crest.png',
    '/files/0b9f3c1e-6f0a-4c59-9a55-0d7f4e5f1a2b.png',
    'https://api.example.test/files/0b9f3c1e-6f0a-4c59-9a55-0d7f4e5f1a2b.png',
  ])('rejects %s', (value) => {
    expect(imageLinkSchema.safeParse(value).success).toBe(false);
  });
});

describe('getBbCodeExcerpt', () => {
  it('drops formatting without gluing blocks together', () => {
    expect(excerpt('Naj[b]głośniejsza[/b][quote]gildia[/quote]Fiore[list][*]a[*]b[/list]')).toBe(
      'Najgłośniejsza gildia Fiore a b',
    );
  });

  it.each([
    '[hide]sekret[/hide]',
    '[mg]sekret[/mg]',
    '[spoiler=sekret]sekret[/spoiler]',
    '[mg]sekret',
  ])('leaves out %s', (fragment) => {
    expect(excerpt(`Widać ${fragment}`)).toBe('Widać');
  });

  it('cuts between words', () => {
    expect(excerpt('Fairy Tail z Magnolii', 15)).toBe('Fairy Tail z…');
    expect(excerpt('Fairy Tail z Magnolii', 10)).toBe('Fairy Tail…');
    expect(excerpt('Fairy Tail', 10)).toBe('Fairy Tail');
  });
});
