/** Error carrying the backend's RFC 7807 ProblemDetail. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, detail: string, fieldErrors: Record<string, string> = {}) {
    super(detail)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function csrfToken(): string | undefined {
  return document.cookie
    .split('; ')
    .find((c) => c.startsWith('XSRF-TOKEN='))
    ?.split('=')[1]
}

const fallbackMessages: Record<number, string> = {
  401: 'Please sign in to continue.',
  403: "You don't have access to that.",
  404: "We couldn't find that.",
  409: 'That time slot was just taken.',
  502: 'Payment provider is unavailable. Please try again.',
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    const token = csrfToken()
    if (token) headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
  }

  const res = await fetch(path, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!res.ok) {
    let detail = fallbackMessages[res.status] ?? 'Something went wrong. Please try again.'
    let fieldErrors: Record<string, string> = {}
    try {
      const problem = await res.json()
      if (typeof problem.detail === 'string' && problem.detail) detail = problem.detail
      if (problem.errors && typeof problem.errors === 'object') fieldErrors = problem.errors
    } catch {
      // body was not JSON; keep the fallback message
    }
    throw new ApiError(res.status, detail, fieldErrors)
  }

  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
}

const POST_LOGIN_KEY = 'tuneup.postLoginRedirect'

/** Full-page redirect to Google sign-in; remembers where to come back to. */
export function signIn(returnTo: string = window.location.pathname + window.location.search) {
  try {
    sessionStorage.setItem(POST_LOGIN_KEY, returnTo)
  } catch {
    // storage unavailable; user just lands on the home page
  }
  window.location.href = '/oauth2/authorization/google'
}

export function takePostLoginRedirect(): string | null {
  try {
    const value = sessionStorage.getItem(POST_LOGIN_KEY)
    sessionStorage.removeItem(POST_LOGIN_KEY)
    return value
  } catch {
    return null
  }
}

/** POST /logout answers with a redirect to an HTML page, so don't parse it as JSON. */
export async function signOutRequest() {
  const token = csrfToken()
  await fetch('/logout', {
    method: 'POST',
    credentials: 'same-origin',
    redirect: 'manual',
    headers: token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {},
  })
}
