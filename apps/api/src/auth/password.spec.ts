import { hashPassword, verifyPassword } from './password';

const PASSWORD = 'Smocza-Łuska-2026';

describe('password hashing', () => {
  it('accepts the right password and rejects a wrong one', async () => {
    const hash = await hashPassword(PASSWORD);

    await expect(verifyPassword(PASSWORD, hash)).resolves.toBe(true);
    await expect(verifyPassword(`${PASSWORD}!`, hash)).resolves.toBe(false);
  });

  it('uses a new salt every time', async () => {
    expect(await hashPassword(PASSWORD)).not.toBe(await hashPassword(PASSWORD));
  });

  it('treats composed and decomposed letters as the same password', async () => {
    const hash = await hashPassword('Zażółć-Gęślą-1'.normalize('NFC'));

    await expect(verifyPassword('Zażółć-Gęślą-1'.normalize('NFD'), hash)).resolves.toBe(true);
  });

  // Vector from the test suite of the reference implementation (phc-winner-argon2, src/test.c)
  it('verifies a hash made by the reference argon2id implementation', async () => {
    const hash =
      '$argon2id$v=19$m=65536,t=2,p=1$c29tZXNhbHQ$CTFhFdXPJO1aFaMaO6Mm5c8y7cJHAph8ArZWb2GRPPc';

    await expect(verifyPassword('password', hash)).resolves.toBe(true);
    await expect(verifyPassword('differentpassword', hash)).resolves.toBe(false);
  });

  it('rejects an unknown hash format', async () => {
    await expect(verifyPassword(PASSWORD, 'plain-text')).rejects.toThrow('Unsupported');
  });
});
