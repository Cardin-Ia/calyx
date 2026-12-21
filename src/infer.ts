export function infer(prompt: string | Uint8ClampedArray, signal: AbortSignal) {
  return new Promise<number[]>((resolve, reject) => {
    const worker =
      typeof prompt !== 'string'
        ? new Worker(new URL('./vision.worker.ts', import.meta.url), { type: 'module' })
        : new Worker(new URL('./bloom.worker.ts', import.meta.url), { type: 'module' })
    const finish = (values?: number[]) => {
      worker.terminate()
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      if (values) resolve(values)
      else reject(new Error('AI unavailable'))
    }
    const cancel = () => finish()
    const timer = window.setTimeout(cancel, typeof prompt === 'string' ? 90000 : 180000)
    signal.addEventListener('abort', cancel)
    worker.onerror = cancel
    worker.onmessage = (e) => finish(e.data)
    worker.postMessage(prompt)
  })
}
