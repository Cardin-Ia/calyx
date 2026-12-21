export function infer(prompt: string, signal: AbortSignal) {
  return new Promise<number[]>((resolve, reject) => {
    const worker = new Worker(new URL('./bloom.worker.ts', import.meta.url), { type: 'module' })
    const finish = (values?: number[]) => {
      worker.terminate()
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      if (values) resolve(values)
      else reject(new Error('AI unavailable'))
    }
    const cancel = () => finish()
    const timer = window.setTimeout(cancel, 90000)
    signal.addEventListener('abort', cancel)
    worker.onerror = cancel
    worker.onmessage = (e) => finish(e.data)
    worker.postMessage(prompt)
  })
}
