// Sign in with Hugging Face (OAuth with PKCE, no client secret). The token
// identifies the visitor so each person uses their own free GPU time. It
// has no repository or billing access and is forgotten when the tab closes.
const hub = 'https://huggingface.co/oauth/'
const tokenKey = 'calyx-hf',
  flowKey = 'calyx-hf-flow'
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export type Account = { token: string; name: string; until: number }
// Gift pages sit in folders and name the site's root in their base element.
export const site = () => new URL('./', document.baseURI.split(/[?#]/)[0]).href
export function clientId(root = site(), configured = import.meta.env?.VITE_HF_CLIENT_ID as string | undefined) {
  if (configured) return configured
  // Hugging Face reads this public file to identify the site, so it needs a public address.
  return root.startsWith('https://') ? root + 'oauth-client.json' : undefined
}
const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)))
export async function challenge(verifier: string) {
  return base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
}
export function account(store: Store = sessionStorage, now = Date.now()): Account | undefined {
  try {
    const a = JSON.parse(store.getItem(tokenKey) ?? 'null') as Account | null
    if (a && typeof a.token === 'string' && a.until > now + 60000) return a
    store.removeItem(tokenKey)
  } catch {
    /* Storage can be blocked. */
  }
}
export const signOut = (store: Store = sessionStorage) => store.removeItem(tokenKey)
export async function signIn(draft: string) {
  const id = clientId()
  if (!id) throw Error('Sign-in is unavailable on this address.')
  const verifier = random(),
    state = random()
  sessionStorage.setItem(flowKey, JSON.stringify({ verifier, state, draft }))
  const url = new URL(hub + 'authorize')
  url.search = new URLSearchParams({
    client_id: id,
    redirect_uri: site(),
    response_type: 'code',
    scope: 'openid profile',
    state,
    code_challenge: await challenge(verifier),
    code_challenge_method: 'S256',
  }).toString()
  location.assign(url)
}
// Finish a sign-in on return. Always strip the one-time code from the address.
export async function finishSignIn(
  address = new URL(location.href),
  store: Store = sessionStorage,
  get: typeof fetch = fetch,
  clean = (url: string) => history.replaceState(null, '', url),
): Promise<{ draft: string; error?: string } | undefined> {
  const code = address.searchParams.get('code'),
    state = address.searchParams.get('state'),
    failed = address.searchParams.get('error')
  if (!state || (!code && !failed)) return
  const saved = store.getItem(flowKey)
  if (!saved) return
  store.removeItem(flowKey)
  const root = address.origin + address.pathname
  clean(root + address.hash)
  const flow = JSON.parse(saved) as { verifier: string; state: string; draft: string }
  const draft = String(flow.draft ?? '')
  if (flow.state !== state) return { draft, error: 'Sign-in could not be verified. Try again.' }
  if (!code) return { draft, error: 'Sign-in was cancelled.' }
  try {
    const response = await get(hub + 'token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId(root)!,
        code,
        redirect_uri: root,
        code_verifier: flow.verifier,
      }),
    })
    if (!response.ok) throw Error()
    const reply = (await response.json()) as { access_token: string; expires_in?: number }
    if (!reply.access_token) throw Error()
    const who = await get(hub + 'userinfo', { headers: { authorization: 'Bearer ' + reply.access_token } })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
    const a: Account = {
      token: reply.access_token,
      name: String((who as { preferred_username?: string }).preferred_username ?? 'Hugging Face').slice(0, 40),
      until: Date.now() + Math.min(28800, reply.expires_in ?? 3600) * 1000,
    }
    store.setItem(tokenKey, JSON.stringify(a))
    return { draft }
  } catch {
    return { draft, error: 'Hugging Face sign-in did not finish. Try again.' }
  }
}
