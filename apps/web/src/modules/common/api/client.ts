import { getApiUrl } from './config';

const DEFAULT_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type ApiRequestOptions = Omit<RequestInit, 'body' | 'method' | 'signal'> & {
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
};

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();

  if (!text) {
    return undefined;
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');

  return isJson ? JSON.parse(text) : text;
};

const request = async <T>(
  method: string,
  path: string,
  { body, headers, signal, timeoutMs = DEFAULT_TIMEOUT_MS, ...init }: ApiRequestOptions = {},
): Promise<T> => {
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  const isForm = body instanceof FormData;

  // For a form the browser sets the type itself, because only it knows the boundary between parts
  if (body !== undefined && !isForm) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...init,
    // The session lives in a cookie of the API host, which is a different origin than the web app
    credentials: 'include',
    body: body === undefined || isForm ? body : JSON.stringify(body),
    headers: requestHeaders,
    method,
    signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
  });

  const payload = await parseBody(response);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `${method} ${path} failed with status ${response.status}`,
      payload,
    );
  }

  // The API contract is trusted here; runtime validation belongs to the schemas in @mageguildwars/contracts
  return payload as T;
};

export const api = {
  delete: <T>(path: string, options?: ApiRequestOptions) => request<T>('DELETE', path, options),
  get: <T>(path: string, options?: ApiRequestOptions) => request<T>('GET', path, options),
  patch: <T>(path: string, options?: ApiRequestOptions) => request<T>('PATCH', path, options),
  post: <T>(path: string, options?: ApiRequestOptions) => request<T>('POST', path, options),
  put: <T>(path: string, options?: ApiRequestOptions) => request<T>('PUT', path, options),
};
