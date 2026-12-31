import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { PERMISSIONS, ROLE_KEYS } from '@mageguildwars/contracts';

const MATRIX_FILE = join(__dirname, '../../../../docs/permissions/matrix.md');

const readDocumentedMatrix = () => {
  const rows = readFileSync(MATRIX_FILE, 'utf8')
    .split('\n')
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .filter((cells) => /^`.+`$/.test(cells[2] ?? ''));

  return Object.fromEntries(
    rows.map((cells) => [
      cells[2]!.replaceAll('`', ''),
      ROLE_KEYS.filter((_role, index) => cells[index + 3] === '✅'),
    ]),
  );
};

describe('permission matrix', () => {
  it('matches docs/permissions/matrix.md', () => {
    const matrix = Object.fromEntries(
      Object.entries(PERMISSIONS).map(([key, { roles }]) => [key, [...roles]]),
    );

    expect(matrix).toEqual(readDocumentedMatrix());
  });
});
