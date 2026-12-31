import { argon2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const argon2Async = promisify(argon2);

type Cost = { memory: number; parallelism: number; passes: number };

// OWASP Password Storage Cheat Sheet: argon2id, 19 MiB, 2 iterations, 1 degree of parallelism
const COST: Cost = { memory: 19_456, parallelism: 1, passes: 2 };
const SALT_BYTES = 16;
const TAG_BYTES = 32;

const PHC_FORMAT = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([^$]+)\$([^$]+)$/;

const encode = (value: Buffer) => value.toString('base64').replace(/=+$/, '');

// NFC: the same Polish letter may be typed as one or two code points depending on the system
const derive = (password: string, salt: Buffer, cost: Cost, tagLength: number) =>
  argon2Async('argon2id', {
    ...cost,
    message: password.normalize('NFC'),
    nonce: salt,
    tagLength,
  });

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const tag = await derive(password, salt, COST, TAG_BYTES);

  return `$argon2id$v=19$m=${COST.memory},t=${COST.passes},p=${COST.parallelism}$${encode(salt)}$${encode(tag)}`;
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const [, memory, passes, parallelism, salt, tag] = PHC_FORMAT.exec(hash) ?? [];

  if (!salt || !tag) {
    throw new Error('Unsupported password hash format');
  }

  const expected = Buffer.from(tag, 'base64');
  const cost = {
    memory: Number(memory),
    parallelism: Number(parallelism),
    passes: Number(passes),
  };
  const actual = await derive(password, Buffer.from(salt, 'base64'), cost, expected.length);

  return timingSafeEqual(actual, expected);
};
