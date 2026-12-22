// Any 3D model Calyx can show. Imported ones carry their file name and any
// quarter turns (a quaternion) the visitor gave them.
export type Sculpture = { id: string; prompt: string; glb: Blob; saved: number; file?: string; turn?: number[] }
// Finished models stay in this browser, so opening one again costs no quota.
export type Made = Sculpture & {
  picture: Blob
  imageSpace: string
  imageSeed: number
  meshSpace: string
  meshSeed: number
  seconds: number
}
export const keep = 24
const name = 'calyx-models'
async function use<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open(name, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('models', { keyPath: 'id' })
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('models', mode)
      const request = work(tx.objectStore('models'))
      tx.oncomplete = () => resolve(request.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export async function listModels(): Promise<Made[]> {
  return (await use<Made[]>('readonly', (s) => s.getAll())).filter((m) => m.glb).sort((a, b) => b.saved - a.saved)
}
// An approved picture waits here while the visitor signs in on another page.
export type Draft = { id: 'draft'; prompt: string; blob: Blob; space: string; name: string; seed: number }
export const saveDraft = (d: Omit<Draft, 'id'>) => use('readwrite', (s) => s.put({ ...d, id: 'draft' }))
export async function takeDraft() {
  const d = await use<Draft | undefined>('readonly', (s) => s.get('draft'))
  if (d) await removeModel('draft')
  return d
}
export const removeModel = (id: string) => use('readwrite', (s) => s.delete(id))
// Oldest models make room first. A full disk never blocks showing a result.
export async function saveModel(model: Made) {
  await use('readwrite', (s) => s.put(model))
  for (const old of (await listModels()).slice(keep)) await removeModel(old.id)
}
