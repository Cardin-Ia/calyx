import { recipeSchema, instructions } from './schema.ts'

// Provider adapters for genuinely free tiers. Each returns raw JSON text or a
// classified failure; the worker validates and decides whether to fall back.
export type Failure = { kind: 'quota' | 'auth' | 'refused' | 'transient' | 'invalid'; retryAfter?: number; status?: number }
export type Attempt = { ok: true; text: string } | ({ ok: false } & Failure)
export type Provider = {
  name: string
  enabled: (env: Env) => boolean
  run: (text: string, env: Env, signal: AbortSignal, fetcher: typeof fetch) => Promise<Attempt>
}
export interface Env {
  GEMINI_API_KEY?: string
  GROQ_API_KEY?: string
  AI?: { run: (model: string, input: unknown, options?: unknown) => Promise<unknown> }
  GEMINI_ENABLED?: string
  GROQ_ENABLED?: string
  WORKERS_AI_ENABLED?: string
  GEMINI_MODEL?: string
  GROQ_MODEL?: string
  WORKERS_AI_MODEL?: string
  ALLOWED_ORIGINS?: string
  DAILY_LIMIT?: string
  PER_IP_DAILY?: string
  PICTURES_ENABLED?: string
  PICTURE_DAILY?: string
  PICTURE_PER_IP?: string
  RATE_LIMITER?: { limit: (o: { key: string }) => Promise<{ success: boolean }> }
  BUDGET?: { get: (k: string) => Promise<string | null>; put: (k: string, v: string, o?: { expirationTtl?: number }) => Promise<void> }
}
function classify(status: number, headers: Headers): Failure {
  const retry = Number(headers.get('retry-after')) || undefined
  if (status === 429) return { kind: 'quota', retryAfter: retry ?? 60 }
  if (status === 401 || status === 403) return { kind: 'auth' }
  if (status >= 500 || status === 408) return { kind: 'transient', retryAfter: retry }
  return { kind: 'invalid' }
}
// Only these exact hosts are ever contacted. No URL comes from user input.
export const hosts = ['generativelanguage.googleapis.com', 'api.groq.com'] as const

export const gemini: Provider = {
  name: 'Gemini',
  enabled: (env) => env.GEMINI_ENABLED === 'true' && !!env.GEMINI_API_KEY,
  async run(text, env, signal, fetcher) {
    const model = /^[a-z0-9.-]{3,48}$/.test(env.GEMINI_MODEL ?? '') ? env.GEMINI_MODEL : 'gemini-3.5-flash-lite'
    const res = await fetcher(`https://${hosts[0]}/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY! },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: recipeSchema, temperature: 0.7, maxOutputTokens: 8192 },
      }),
    })
    if (!res.ok) return { ok: false, ...classify(res.status, res.headers), status: res.status }
    const body = (await res.json()) as {
      promptFeedback?: { blockReason?: string }
      candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[]
    }
    const c = body.candidates?.[0]
    if (body.promptFeedback?.blockReason || /SAFETY|PROHIBITED|BLOCKLIST|SPII/.test(c?.finishReason ?? '')) return { ok: false, kind: 'refused' }
    const out = c?.content?.parts?.map((p) => p.text ?? '').join('')
    return out ? { ok: true, text: out } : { ok: false, kind: 'invalid' }
  },
}
function groqBody(model: string, text: string, strict: boolean) {
  return JSON.stringify({
    model,
    temperature: 0.7,
    // gpt-oss reasons before answering; medium keeps within free token limits.
    reasoning_effort: 'medium',
    max_completion_tokens: 8192,
    messages: [
      { role: 'system', content: strict ? instructions : instructions + '\nReturn one JSON object matching this JSON Schema: ' + JSON.stringify(recipeSchema) },
      { role: 'user', content: text },
    ],
    response_format: strict
      ? { type: 'json_schema', json_schema: { name: 'calyx_recipe', strict: true, schema: recipeSchema } }
      : { type: 'json_object' },
  })
}
export const groq: Provider = {
  name: 'Groq',
  enabled: (env) => env.GROQ_ENABLED === 'true' && !!env.GROQ_API_KEY,
  async run(text, env, signal, fetcher) {
    const model = /^[a-z0-9./-]{3,64}$/.test(env.GROQ_MODEL ?? '') ? env.GROQ_MODEL! : 'openai/gpt-oss-120b'
    const call = (strict: boolean) =>
      fetcher(`https://${hosts[1]}/openai/v1/chat/completions`, {
        method: 'POST',
        signal,
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.GROQ_API_KEY },
        body: groqBody(model, text, strict),
      })
    let res = await call(true)
    // If strict constrained decoding rejects the schema, retry once in JSON mode.
    if (res.status === 400) res = await call(false)
    if (!res.ok) return { ok: false, ...classify(res.status, res.headers), status: res.status }
    const body = (await res.json()) as { choices?: { message?: { content?: string; refusal?: string } }[] }
    const m = body.choices?.[0]?.message
    if (m?.refusal) return { ok: false, kind: 'refused' }
    return m?.content ? { ok: true, text: m.content } : { ok: false, kind: 'invalid' }
  },
}
// Pull text out of the shapes Workers AI text models are documented to return.
export function extractText(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return
  const v = value as Record<string, unknown>
  if (typeof v.response === 'string') return v.response
  if (v.response && typeof v.response === 'object') return JSON.stringify(v.response)
  if (typeof v.output_text === 'string') return v.output_text
  const choice = (v.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content
  if (typeof choice === 'string') return choice
  for (const item of (v.output as { content?: { type?: string; text?: string }[] }[] | undefined) ?? [])
    for (const c of item.content ?? []) if (c.type === 'output_text' && c.text) return c.text
}
export const workersAi: Provider = {
  name: 'Workers AI',
  enabled: (env) => env.WORKERS_AI_ENABLED === 'true' && !!env.AI,
  async run(text, env, signal) {
    const model = /^@cf\/[a-z0-9./-]{3,64}$/.test(env.WORKERS_AI_MODEL ?? '') ? env.WORKERS_AI_MODEL! : '@cf/openai/gpt-oss-20b'
    try {
      const result = await Promise.race([
        env.AI!.run(model, {
          messages: [
            { role: 'system', content: instructions + '\nReturn JSON matching this schema: ' + JSON.stringify(recipeSchema) },
            { role: 'user', content: text },
          ],
          max_tokens: 8192,
          temperature: 0.7,
        }),
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('timeout')))),
      ])
      const out = extractText(result)
      return out ? { ok: true, text: out } : { ok: false, kind: 'invalid' }
    } catch (error) {
      const message = String((error as Error)?.message ?? error)
      // Free allocation exhausted or capacity: move on, never upgrade.
      if (/429|limit|quota|neuron|capacity|exceeded/i.test(message)) return { ok: false, kind: 'quota', retryAfter: 3600 }
      return { ok: false, kind: 'transient' }
    }
  },
}
export const chain: Provider[] = [gemini, groq, workersAi]
