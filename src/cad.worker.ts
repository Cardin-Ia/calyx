import start from 'occt-import-js'
import wasm from 'occt-import-js/dist/occt-import-js.wasm?url'

// OpenCascade turns exact CAD surfaces into triangles. It can take a while, so
// it runs here, where closing the dialog stops it at once.
const readers = { step: 'ReadStepFile', iges: 'ReadIgesFile', brep: 'ReadBrepFile' } as const
self.onmessage = async (e: MessageEvent<{ data: ArrayBuffer; kind: keyof typeof readers }>) => {
  try {
    const engine = await start({ locateFile: () => new URL(wasm, self.location.href).href })
    const result = engine[readers[e.data.kind]](new Uint8Array(e.data.data), {
      linearDeflectionType: 'bounding_box_ratio',
      linearDeflection: 0.0008,
      angularDeflection: 0.35,
    })
    if (!result.success) throw Error('unreadable')
    const meshes = result.meshes.map((m) => ({
      position: Float32Array.from(m.attributes.position.array),
      normal: m.attributes.normal && Float32Array.from(m.attributes.normal.array),
      index: Uint32Array.from(m.index.array),
      color: m.color,
      faces: m.brep_faces.filter((f) => f.color),
    }))
    self.postMessage(
      { meshes },
      { transfer: meshes.flatMap((m) => [m.position.buffer, m.index.buffer, ...(m.normal ? [m.normal.buffer] : [])]) },
    )
  } catch (error) {
    self.postMessage({ error: String((error as Error)?.message ?? error) })
  }
}
