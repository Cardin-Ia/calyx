// Store the source and camera recipe so a saved view stays interactive and can
// be rendered at another resolution. No user data is sent to GitHub.
export type Scene = {
  layers?: import('./arrangement').Layer[]
  keepsake?: import('./keepsake').Keepsake
  // Artworks whose photo or 3D model stands in this keepsake.
  guests?: Record<string, Scene>
  dyes?: import('./dye').Dyes
  shape?: number[]
  prompt?: string
  note?: import('./note').Note
  id: string
  title: string
  saved: number
  thumbnail: string
  photo?: File
  made?: import('./models').Sculpture
  cut: boolean
  depthMap?: Uint8Array
  mask?: Uint8Array
  method?: import('./cutout').Method
  moonlight?: boolean
  specimen: number
  zoom: number
  rotation: [number, number]
  time: number
  ascii: boolean
  look?: 'solid'
  backdrop?: string
  shade?: string
  settings: Record<string, string>
  spin: boolean
}
function openGallery() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('calyx-gallery', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('scenes', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openGallery()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('scenes', mode)
      const result = run(tx.objectStore('scenes'))
      tx.oncomplete = () => resolve(result.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export const saveScene = (scene: Scene) => transaction('readwrite', (store) => store.add(scene))
export const removeScene = (id: string) => transaction('readwrite', (store) => store.delete(id))
export async function listScenes(): Promise<Scene[]> {
  const items = await transaction<Scene[]>('readonly', (store) => store.getAll())
  return items.sort((a, b) => b.saved - a.saved)
}
