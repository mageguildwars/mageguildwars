/** @jest-environment node */
import { api, ApiError } from './client';

const API_URL = 'http://api.test';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' }, status });

// Resolves only when the request signal aborts, like a real fetch on a hanging connection
const hangingFetch = (_input: RequestInfo | URL, init?: RequestInit) =>
  new Promise<Response>((_resolve, reject) => {
    const signal = init?.signal;
    // AbortSignal.reason is a DOMException (AbortError / TimeoutError)
    signal?.addEventListener('abort', () => reject(signal.reason as Error));
  });

describe('api client', () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = API_URL;
    fetchMock.mockReset();
  });

  it('sends GET to the API url and returns parsed JSON', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }));

    await expect(api.get('/characters/1')).resolves.toEqual({ id: 1 });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${API_URL}/characters/1`);
    expect(init?.method).toBe('GET');
    expect(init?.credentials).toBe('include');
    expect(init?.body).toBeUndefined();
    expect(new Headers(init?.headers).get('Accept')).toBe('application/json');
  });

  it('serializes the body as JSON', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }, 201));

    await api.post('/characters', { body: { name: 'Natsu' } });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.body).toBe(JSON.stringify({ name: 'Natsu' }));
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
  });

  it('sends a form as it is, so that the browser sets its content type', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    const form = new FormData();
    form.set('name', 'Fairy Tail');

    await api.put('/guilds/1', { body: form });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.body).toBe(form);
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false);
  });

  it('returns undefined for an empty response', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(api.delete('/characters/1')).resolves.toBeUndefined();
  });

  it('throws ApiError with status and body for a failed response', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: 'Forbidden' }, 403));

    const error = await api.get('/admin').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ body: { message: 'Forbidden' }, status: 403 });
  });

  it('aborts when the caller signal aborts', async () => {
    fetchMock.mockImplementation(hangingFetch);
    const controller = new AbortController();

    const pending = api.get('/slow', { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('aborts after the timeout', async () => {
    fetchMock.mockImplementation(hangingFetch);

    await expect(api.get('/slow', { timeoutMs: 10 })).rejects.toMatchObject({
      name: 'TimeoutError',
    });
  });

  it('fails clearly when the API url is not configured', async () => {
    delete process.env.NEXT_PUBLIC_API_URL;

    await expect(api.get('/characters')).rejects.toThrow('NEXT_PUBLIC_API_URL');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
