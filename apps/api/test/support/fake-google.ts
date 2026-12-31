export const ISSUER = 'https://accounts.google.com';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** Answers the requests that the API sends to Google; everything after that is checked by the real library */
export const createFakeGoogle = () => {
  const google = {
    claims: {} as Record<string, unknown>,
    isDown: false,
    tokenRequests: [] as URLSearchParams[],
  };

  const getIdToken = () => {
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      aud: process.env.GOOGLE_CLIENT_ID,
      exp: now + 3600,
      iat: now,
      iss: ISSUER,
      ...google.claims,
    };

    // The signature is not verified, because the token comes straight from Google over HTTPS
    return `${encode({ alg: 'RS256' })}.${encode(claims)}.${encode({})}`;
  };

  jest.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = input instanceof Request ? input.url : String(input);

    if (google.isDown) {
      return Promise.reject(new TypeError('fetch failed'));
    }

    if (url === `${ISSUER}/.well-known/openid-configuration`) {
      return Promise.resolve(
        Response.json({
          authorization_endpoint: `${ISSUER}/o/oauth2/v2/auth`,
          // Like the real one: Google adds `iss` to the address it redirects back to
          authorization_response_iss_parameter_supported: true,
          issuer: ISSUER,
          token_endpoint: TOKEN_ENDPOINT,
        }),
      );
    }

    if (url === TOKEN_ENDPOINT) {
      google.tokenRequests.push(new URLSearchParams(init?.body as URLSearchParams));

      return Promise.resolve(
        Response.json({ access_token: 'access', id_token: getIdToken(), token_type: 'Bearer' }),
      );
    }

    return Promise.reject(new Error(`Unexpected request to ${url}`));
  });

  return google;
};
