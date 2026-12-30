import { createHash, randomBytes } from 'node:crypto';

const TOKEN_BYTES = 32;

export const createToken = () => randomBytes(TOKEN_BYTES).toString('base64url');

// A fast hash is enough: the token is random, so it cannot be guessed from a dictionary
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
