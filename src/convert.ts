import * as T from 'three'
import { unzip } from 'fflate'
import { bloom, extension, join, locate, mainModel, shaded, share, unsupported, type Format, type Part } from './geometry'

// Any common 3D file, read on this device and rewritten as one clean GLB that
// the rest of Calyx already knows how to show, save, arrange and export.
export class ImportError extends Error {}
export type Progress = (text: string) => void
export type Converted = { glb: Blob; name: string; triangles: number; notes: string[] }
type Entry = { name: string; size: number; blob: Blob }
const megabytes = 1024 * 1024
const limit = 400 * megabytes
const comfortable = 700000 // Triangles kept. More adds weight, not visible detail.
const most = 12e6
// Stands in for a picture that was not supplied; never shown as a texture.
const blank = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E"
const pictures = /\.(?:png|jpe?g|webp|avif|gif|bmp|tga|tiff?|dds|ktx2?|psd|exr|hdr|svg)$/i

const breathe = (signal: AbortSignal) =>
  new Promise<void>((ok, no) =>
    setTimeout(() => (signal.aborted ? no(new DOMException('Closed', 'AbortError')) : ok()), 30),
  )
async function unpack(entry: Entry, deep = true): Promise<Entry[]> {
  const bytes = new Uint8Array(await entry.blob.arrayBuffer())
  let total = 0
  const files = await new Promise<Record<string, Uint8Array>>((ok, no) =>
    unzip(bytes, { filter: (f) => !/(?:^|\/)(?:__MACOSX|\.)/.test(f.name) && (total += f.originalSize) <= limit }, (e, d) =>
      e ? no(new ImportError('That ZIP file is damaged or locked with a password.')) : ok(d),
    ),
  )
  if (total > limit) throw new ImportError('That ZIP is too large once unpacked. The limit is 400 MB.')
  const out = Object.entries(files)
    .filter(([name]) => !name.endsWith('/'))
    .map(([name, d]) => ({ name, size: d.length, blob: new Blob([d as Uint8Array<ArrayBuffer>]) }))
  // Some model sites put the model in a ZIP inside the ZIP.
  if (deep && !mainModel(out)) {
    const inner = out.filter((e) => /\.zip$/i.test(e.name))
    for (const e of inner) out.push(...(await unpack(e, false)))
  }
  return out
}
// Textures and buffers come only from the chosen files. Nothing in a model may
// reach the network.
class Library {
  manager = new T.LoadingManager()
  missing = new Set<string>()
  private urls = new Map<string, string>()
  private idle: Promise<void>
  constructor(private files: Entry[]) {
    this.idle = new Promise((ok) => (this.manager.onLoad = ok))
    this.manager.itemStart('model')
    this.manager.setURLModifier((url) => {
      if (/^(?:blob|data):/.test(url)) return url
      const found = this.find(url)
      if (found) {
        let made = this.urls.get(found.name)
        if (!made) this.urls.set(found.name, (made = URL.createObjectURL(found.blob)))
        return made
      }
      this.missing.add(url.split(/[\\/]/).pop()!.replace(/[?#].*/, ''))
      return pictures.test(url) ? blank : 'data:,'
    })
  }
  find(name: string) {
    const match = locate(name, this.files.map((f) => f.name))
    return this.files.find((f) => f.name === match)
  }
  // Resolves when every texture has loaded or failed.
  settle() {
    this.manager.itemEnd('model')
    return this.idle
  }
  release() {
    for (const url of this.urls.values()) URL.revokeObjectURL(url)
  }
}
// TGA and TIFF decode to plain pixels; the browser cannot read them itself.
class Pixels extends T.Loader<T.Texture> {
  constructor(
    manager: T.LoadingManager,
    private decode: (data: ArrayBuffer) => { data?: ArrayLike<number>; width?: number; height?: number },
  ) {
    super(manager)
  }
  load(url: string, done?: (t: T.Texture) => void) {
    const texture = new T.Texture()
    this.manager.itemStart(url)
    void fetch(this.manager.resolveURL(url))
      .then((r) => r.arrayBuffer())
      .then((data) => {
        const { data: px, width, height } = this.decode(data)
        texture.image = paint(px!, width!, height!)
      })
      .catch(() => {})
      .finally(() => {
        done?.(texture)
        this.manager.itemEnd(url)
      })
    return texture
  }
}
function paint(px: ArrayLike<number>, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.putImageData(new ImageData(Uint8ClampedArray.from(px), width, height), 0, 0)
  return canvas
}
type Read = { scene: T.Object3D; clips?: T.AnimationClip[]; zUp?: boolean; colorless?: boolean; loseNormals?: boolean }
async function read(format: Format, main: Entry, files: Entry[], lib: Library, signal: AbortSignal, report: Progress): Promise<Read> {
  const { manager } = lib
  const data = () => main.blob.arrayBuffer(),
    text = () => main.blob.text()
  const group = (g: T.BufferGeometry, vertexColors: boolean) =>
    new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors, color: 0xffffff }))
  if (['obj', 'fbx', 'dae', 'gltf', 'glb', '3ds'].includes(format)) {
    const [{ TGALoader }, { TIFFLoader }] = await Promise.all([
      import('three/addons/loaders/TGALoader.js'),
      import('three/addons/loaders/TIFFLoader.js'),
    ])
    manager.addHandler(/\.tga$/i, new Pixels(manager, (d) => new TGALoader().parse(d) as never))
    manager.addHandler(/\.tiff?$/i, new Pixels(manager, (d) => new TIFFLoader().parse(d) as never))
  }
  switch (format) {
    case 'glb':
    case 'gltf': {
      const [{ GLTFLoader }, { DRACOLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise.all([
        import('three/addons/loaders/GLTFLoader.js'),
        import('three/addons/loaders/DRACOLoader.js'),
        import('three/addons/loaders/KTX2Loader.js'),
        import('three/addons/libs/meshopt_decoder.module.js'),
      ])
      const draco = new DRACOLoader(),
        ktx = new KTX2Loader()
      // Ask for plain pixels, which can be sampled for particle colors.
      Object.assign(ktx, {
        workerConfig: { astcSupported: false, astcHDRSupported: false, etc1Supported: false, etc2Supported: false, dxtSupported: false, bptcSupported: false, pvrtcSupported: false },
      })
      const loader = new GLTFLoader(manager).setDRACOLoader(draco).setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder)
      // Older exports keep color in an extension that three.js dropped.
      loader.register((parser) => {
        for (const m of parser.json.materials ?? []) {
          const old = m.extensions?.KHR_materials_pbrSpecularGlossiness
          if (old && !m.pbrMetallicRoughness?.baseColorTexture)
            m.pbrMetallicRoughness = { baseColorFactor: old.diffuseFactor, baseColorTexture: old.diffuseTexture, metallicFactor: 0 }
        }
        return { name: 'CALYX_older_materials' }
      })
      try {
        const g = await loader.parseAsync(await data(), '')
        return { scene: g.scene ?? g.scenes[0], clips: g.animations }
      } finally {
        draco.dispose()
        ktx.dispose()
      }
    }
    case 'fbx': {
      const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js')
      const scene = new FBXLoader(manager).parse(await data(), '')
      return { scene, clips: scene.animations }
    }
    case 'obj': {
      const [{ OBJLoader }, { MTLLoader }] = await Promise.all([
        import('three/addons/loaders/OBJLoader.js'),
        import('three/addons/loaders/MTLLoader.js'),
      ])
      const source = await text()
      const loader = new OBJLoader(manager)
      const wanted = [...source.matchAll(/^\s*mtllib\s+(.+?)\s*$/gm)].map((m) => m[1])
      const libraries = files.filter((f) => /\.mtl$/i.test(f.name))
      const found = wanted.map((w) => lib.find(w)).filter((f) => !!f && /\.mtl$/i.test(f.name)) as Entry[]
      // A renamed material file is still the right one when it is the only one.
      if (!found.length && libraries.length === 1) found.push(libraries[0])
      if (wanted.length && !found.length) lib.missing.add(wanted[0])
      if (found.length) {
        const all = (await Promise.all(found.map((f) => f.blob.text()))).join('\n')
        const materials = new MTLLoader(manager).parse(all, '')
        materials.preload()
        loader.setMaterials(materials)
      }
      return { scene: loader.parse(source), colorless: !found.length, loseNormals: !/^\s*vn\s/m.test(source) }
    }
    case 'dae': {
      const { ColladaLoader } = await import('three/addons/loaders/ColladaLoader.js')
      const parsed = new ColladaLoader(manager).parse(await text(), '')
      if (!parsed?.scene) throw new ImportError('That Collada file is damaged.')
      return { scene: parsed.scene }
    }
    case 'usdz':
    case 'usdc':
    case 'usda':
    case 'usd': {
      const { USDLoader } = await import('three/addons/loaders/USDLoader.js')
      const bytes = await data()
      // Loose layers can point at each other, so bundle everything chosen the
      // way a USDZ does, with the main layer first.
      let input = bytes
      if (format !== 'usdz' && files.length > 1) {
        const { zipSync } = await import('fflate')
        const set: Record<string, Uint8Array> = { [main.name]: new Uint8Array(bytes) }
        for (const f of files) if (f !== main) set[f.name] = new Uint8Array(await f.blob.arrayBuffer())
        input = zipSync(set, { level: 0 }).buffer as ArrayBuffer
      }
      return { scene: await new Promise((ok, no) => new USDLoader(manager).parse(input, '', ok, no)) }
    }
    case 'stl': {
      const { STLLoader } = await import('three/addons/loaders/STLLoader.js')
      const g = new STLLoader().parse(await data())
      const colored = !!g.getAttribute('color')
      return { scene: group(g, colored), zUp: true, colorless: !colored, loseNormals: true }
    }
    case 'ply': {
      const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js')
      const g = new PLYLoader().parse(await data())
      if (!g.index) throw new ImportError('That PLY file is a point cloud with no surfaces. Export it as a mesh first.')
      const colored = !!g.getAttribute('color')
      return { scene: group(g, colored), colorless: !colored }
    }
    case '3mf': {
      const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js')
      return { scene: new ThreeMFLoader(manager).parse(await data()), zUp: true, loseNormals: true }
    }
    case 'amf': {
      const { AMFLoader } = await import('three/addons/loaders/AMFLoader.js')
      return { scene: new AMFLoader(manager).parse(await data()), zUp: true, loseNormals: true }
    }
    case '3ds': {
      const { TDSLoader } = await import('three/addons/loaders/TDSLoader.js')
      return { scene: new TDSLoader(manager).parse(await data(), ''), zUp: true, loseNormals: true }
    }
    case 'wrl':
    case 'vrml': {
      const { VRMLLoader } = await import('three/addons/loaders/VRMLLoader.js')
      return { scene: new VRMLLoader(manager).parse(await text(), ''), loseNormals: true }
    }
    default:
      report('Working out the CAD surfaces… Large assemblies can take a minute')
      return { scene: await cad(await data(), /^st/.test(format) ? 'step' : /^ig/.test(format) ? 'iges' : 'brep', signal), zUp: true }
  }
}
async function cad(data: ArrayBuffer, kind: string, signal: AbortSignal) {
  type Mesh = { position: Float32Array; normal?: Float32Array; index: Uint32Array; color?: number[]; faces: { first: number; last: number; color: number[] }[] }
  const worker = new Worker(new URL('./cad.worker.ts', import.meta.url), { type: 'module' })
  const stop = () => worker.terminate()
  try {
    const meshes = await new Promise<Mesh[]>((ok, no) => {
      signal.addEventListener('abort', () => no(new DOMException('Closed', 'AbortError')), { once: true })
      worker.onmessage = (e) =>
        e.data.meshes ? ok(e.data.meshes) : no(new ImportError('That CAD file could not be read. Try exporting it again as STEP AP214 or AP242.'))
      worker.onerror = () => no(new ImportError('The CAD reader could not start in this browser.'))
      worker.postMessage({ data, kind }, [data])
    })
    const scene = new T.Group()
    for (const m of meshes) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(m.position, 3))
      if (m.normal) g.setAttribute('normal', new T.BufferAttribute(m.normal, 3))
      g.setIndex(new T.BufferAttribute(m.index, 1))
      const material = (c?: number[]) => {
        const made = new T.MeshStandardMaterial({ name: c ? 'cad' : T.Loader.DEFAULT_MATERIAL_NAME })
        if (c) made.color.setRGB(c[0], c[1], c[2])
        return made
      }
      const materials = [material(m.color)]
      // Faces can be painted differently from their solid.
      let at = 0
      if (m.faces.length) {
        for (const f of m.faces) {
          if (f.first > at) g.addGroup(at * 3, (f.first - at) * 3, 0)
          g.addGroup(f.first * 3, (f.last - f.first + 1) * 3, materials.push(material(f.color)) - 1)
          at = f.last + 1
        }
        if (at * 3 < m.index.length) g.addGroup(at * 3, m.index.length - at * 3, 0)
      }
      scene.add(new T.Mesh(g, m.faces.length ? materials : materials[0]))
    }
    return scene
  } finally {
    stop()
  }
}
const clear = (image: ImageBitmap) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0)
  return ctx.getImageData(0, 0, 1, 1).data[3] === 0
}
type Skin = { map?: T.CanvasTexture; cut: number }
type Look = T.MeshStandardMaterial & { alphaMap?: T.Texture | null }
// Redraw a texture into a canvas: any source format, any size, one alpha.
function repaint(map: T.Texture, alpha?: T.Texture | null): T.CanvasTexture | undefined {
  const source = (t: T.Texture): (CanvasImageSource & { width: number; height: number }) | undefined => {
    const image = (t.image ?? undefined) as (CanvasImageSource & { width: number; height: number; data?: ArrayLike<number> }) | undefined
    const pixels = (t.mipmaps?.[0] as { data?: ArrayLike<number>; width: number; height: number } | undefined) ?? image
    if (pixels?.data) {
      if (pixels.data.length !== pixels.width * pixels.height * 4) return
      return paint(pixels.data, pixels.width, pixels.height)
    }
    return image?.width && (image as { src?: string }).src !== blank && !(image instanceof ImageBitmap && image.width * image.height === 1 && clear(image)) ? image : undefined
  }
  const image = source(map)
  if (!image) return
  const fit = Math.min(1, 2048 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  const w = (canvas.width = Math.max(1, Math.round(image.width * fit))),
    h = (canvas.height = Math.max(1, Math.round(image.height * fit)))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0, w, h)
  const veil = alpha && source(alpha)
  if (veil) {
    const px = ctx.getImageData(0, 0, w, h)
    const other = document.createElement('canvas')
    other.width = w
    other.height = h
    const o = other.getContext('2d')!
    o.drawImage(veil, 0, 0, w, h)
    const mask = o.getImageData(0, 0, w, h).data
    for (let i = 0; i < mask.length; i += 4) px.data[i + 3] = Math.min(px.data[i + 3], mask[i + 1])
    ctx.putImageData(px, 0, 0)
  }
  const out = new T.CanvasTexture(canvas)
  out.colorSpace = T.SRGBColorSpace
  out.flipY = map.flipY
  out.wrapS = map.wrapS === T.MirroredRepeatWrapping ? map.wrapS : T.RepeatWrapping
  out.wrapT = map.wrapT === T.MirroredRepeatWrapping ? map.wrapT : T.RepeatWrapping
  return out
}
const seeThrough = (canvas: HTMLCanvasElement) => {
  const px = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
  for (let i = 3; i < px.length; i += 4) if (px[i] < 128) return true
  return false
}
function collect(read: Read) {
  const { scene } = read
  // Rigged characters rest with their arms out. Strike the first pose of their
  // own animation instead.
  let rigged = false
  scene.traverse((o) => (rigged ||= !!(o as T.SkinnedMesh).isSkinnedMesh))
  const clip = read.clips?.find((c) => c.duration > 0)
  if (rigged && clip) {
    const mixer = new T.AnimationMixer(scene)
    mixer.clipAction(clip).play()
    mixer.setTime(0)
  }
  if (read.zUp) {
    const upright = new T.Group()
    upright.rotation.x = -Math.PI / 2
    upright.add(scene)
    upright.updateMatrixWorld(true)
  } else scene.updateMatrixWorld(true)
  const skins = new Map<string, Skin>()
  const parts: { skin: Skin; part: Part }[] = []
  let detailed = false
  scene.traverse((o) => (detailed ||= /lod_?0$/i.test(o.name)))
  let triangles = 0
  const visit = (node: T.Object3D) => {
    if (!node.visible) return
    // One level of detail is enough, and collision shells are not artwork.
    if ((detailed && /lod_?[1-9]$/i.test(node.name)) || /^(?:UCX|UBX|USP|UCP)_/.test(node.name)) return
    if (node instanceof T.Mesh) take(node)
    for (const child of node instanceof T.LOD ? node.children.slice(0, 1) : node.children) visit(child)
  }
  const p = new T.Vector3(),
    c = new T.Color()
  const take = (mesh: T.Mesh) => {
    const g = mesh.geometry as T.BufferGeometry
    const pos = g.getAttribute('position')
    if (!pos?.count) return
    const total = g.index ? g.index.count : pos.count
    const looks = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Look[]
    const groups = Array.isArray(mesh.material) && g.groups.length ? g.groups : [{ start: 0, count: total, materialIndex: 0 }]
    const posed = !!(mesh as T.SkinnedMesh).isSkinnedMesh || !!g.morphAttributes.position?.length
    const local = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) (posed ? mesh.getVertexPosition(i, p) : p.fromBufferAttribute(pos, i)).toArray(local, i * 3)
    const copies = mesh instanceof T.InstancedMesh ? mesh.count : 1
    const matrix = new T.Matrix4(),
      turn = new T.Matrix3()
    for (let copy = 0; copy < copies; copy++) {
      matrix.copy(mesh.matrixWorld)
      if (mesh instanceof T.InstancedMesh) {
        const one = new T.Matrix4()
        mesh.getMatrixAt(copy, one)
        matrix.multiply(one)
      }
      const mirrored = matrix.determinant() < 0
      turn.getNormalMatrix(matrix)
      for (const { start, count, materialIndex } of groups) {
        const look = looks[materialIndex ?? 0] ?? looks[0]
        // Inward-facing shells are skies, backdrops and cartoon outlines.
        if (!look || look.visible === false || look.side === T.BackSide) continue
        const end = Math.min(total, start + count)
        const slot = new Int32Array(pos.count).fill(-1),
          used: number[] = [],
          index = new Uint32Array(Math.max(0, Math.floor((end - start) / 3) * 3))
        let n = 0
        for (let i = start; i + 2 < end; i += 3) {
          const tri = [0, 1, 2].map((j) => (g.index ? g.index.getX(i + j) : i + j))
          if (tri.some((v) => v >= pos.count || !Number.isFinite(local[v * 3] + local[v * 3 + 1] + local[v * 3 + 2]))) continue
          if (mirrored) tri.reverse()
          for (const v of tri) {
            if (slot[v] < 0) slot[v] = used.push(v) - 1
            index[n++] = slot[v]
          }
        }
        if (!n) continue
        triangles += n / 3
        if (triangles > most) throw new ImportError('That model has more than 12 million triangles. Export a lighter version and try again.')
        const position = new Float32Array(used.length * 3)
        used.forEach((v, i) => p.fromArray(local, v * 3).applyMatrix4(matrix).toArray(position, i * 3))
        const part: Part = { position, index: index.slice(0, n) }
        const normal = g.getAttribute('normal')
        if (normal && !read.loseNormals && !posed && !look.flatShading) {
          part.normal = new Float32Array(used.length * 3)
          used.forEach((v, i) => p.fromBufferAttribute(normal as T.BufferAttribute, v).applyMatrix3(turn).normalize().toArray(part.normal!, i * 3))
          if (part.normal.some((v) => !Number.isFinite(v))) part.normal = undefined
        }
        // Glowing parts are often black underneath; show the light instead.
        const base = look.color ?? new T.Color(1, 1, 1)
        const lit = !look.map && base.getHex() === 0 && !!look.emissive && (look.emissive.getHex() !== 0 || !!look.emissiveMap)
        const map = lit ? look.emissiveMap : look.map
        const uv = map && (g.getAttribute(map.channel ? 'uv' + map.channel : 'uv') ?? g.getAttribute('uv'))
        let skin: Skin = { cut: 0 }
        if (map && uv) {
          const key = map.uuid + (look.alphaMap?.uuid ?? '')
          const soft = look.transparent || !!look.alphaMap,
            wants = look.alphaTest || (soft ? 0.3 : 0)
          const id = key + ':' + wants
          let made = skins.get(id)
          if (!made) {
            const canvas = repaint(map, look.alphaMap)
            const cut = canvas && wants && seeThrough(canvas.image as HTMLCanvasElement) ? wants : 0
            if (canvas) canvas.userData.mimeType = cut ? 'image/png' : 'image/jpeg'
            skins.set(id, (made = { map: canvas, cut }))
          }
          skin = made
          if (skin.map) {
            map.updateMatrix()
            const st = new T.Vector2()
            part.uv = new Float32Array(used.length * 2)
            used.forEach((v, i) => st.fromBufferAttribute(uv as T.BufferAttribute, v).applyMatrix3(map.matrix).toArray(part.uv!, i * 2))
          }
        }
        if (!skin.map) skin = plain
        // Some exporters pair a texture with black, which would hide it.
        const tint = lit ? (map ? new T.Color(1, 1, 1) : look.emissive) : skin.map && base.getHex() === 0 ? new T.Color(1, 1, 1) : base.clone()
        const shade = look.vertexColors ? g.getAttribute('color') : undefined
        if (mesh instanceof T.InstancedMesh && mesh.instanceColor) {
          mesh.getColorAt(copy, c)
          tint.multiply(c)
        }
        let black = !!shade
        const color = new Float32Array(used.length * 3)
        used.forEach((v, i) => {
          if (shade) c.fromBufferAttribute(shade, v)
          else c.setRGB(1, 1, 1)
          if (c.r + c.g + c.b > 0.02) black = false
          c.multiply(tint).toArray(color, i * 3)
        })
        // An unused, all-black color layer is a common exporter leftover.
        if (black) for (let i = 0; i < color.length; i++) color[i] = tint.toArray()[i % 3]
        part.color = color
        part.bare = !skin.map && !shade && (read.colorless || !!map || look.name === T.Loader.DEFAULT_MATERIAL_NAME)
        parts.push({ skin, part })
      }
    }
  }
  const plain: Skin = { cut: 0 }
  visit(scene)
  return { parts, triangles }
}
async function lighten(parts: { part: Part }[], triangles: number) {
  const { MeshoptSimplifier } = await import('three/addons/libs/meshopt_simplifier.module.js')
  await MeshoptSimplifier.ready
  const share = comfortable / triangles
  for (const item of parts) {
    const { part } = item
    if (part.index.length < 300) continue
    const target = Math.ceil((part.index.length * share) / 3) * 3
    let [index] = MeshoptSimplifier.simplify(part.index, part.position, 3, target, 0.02)
    // Scans of loose fragments resist careful simplification.
    if (index.length > target * 2) [index] = MeshoptSimplifier.simplifySloppy(part.index, part.position, 3, null, target, 0.05)
    if (index.length) part.index = index
  }
}
export async function convert(chosen: File[], signal: AbortSignal, report: Progress): Promise<Converted> {
  let files: Entry[] = chosen.map((f) => ({ name: f.webkitRelativePath || f.name, size: f.size, blob: f }))
  if (files.reduce((n, f) => n + f.size, 0) > limit) throw new ImportError('Those files are too large. The limit is 400 MB.')
  if (!mainModel(files) || extension(mainModel(files).name) === 'kmz') {
    const packed = files.filter((f) => /\.(?:zip|kmz)$/i.test(f.name))
    if (packed.length) report('Unpacking…')
    for (const z of packed) files = [...files.filter((f) => f !== z), ...(await unpack(z))]
  }
  const main = mainModel(files) as Entry | undefined
  if (!main) throw new ImportError(unsupported(files.map((f) => f.name)))
  if (!main.size) throw new ImportError('That file is empty.')
  const format = extension(main.name) as Format
  const lib = new Library(files)
  try {
    report('Reading ' + format.toUpperCase() + '…')
    await breathe(signal)
    let source: Read
    try {
      source = await read(format, main, files, lib, signal, report)
    } catch (error) {
      if (error instanceof ImportError || (error as Error).name === 'AbortError') throw error
      const buffers = [...lib.missing].filter((n) => !pictures.test(n))
      if (buffers.length) throw new ImportError('This model also needs ' + buffers.slice(0, 3).join(', ') + '. Choose all of its files together, or a ZIP.')
      console.warn(error)
      throw new ImportError('That ' + format.toUpperCase() + ' file could not be read. It may be damaged or saved in a very old version.')
    }
    await lib.settle()
    report('Shaping the surface…')
    await breathe(signal)
    let { parts, triangles } = collect(source)
    if (!parts.length) throw new ImportError('That file has no 3D surfaces to show.')
    if (triangles > comfortable) {
      report('Simplifying ' + (triangles / 1e6).toFixed(1) + ' million triangles…')
      await breathe(signal)
      for (const item of parts) item.part = share({ ...item.part, normal: undefined })
      await breathe(signal)
      await lighten(parts, triangles)
      await breathe(signal)
    }
    const groups = new Map<Skin, Part[]>()
    for (const { skin, part } of parts) {
      const list = groups.get(skin) ?? []
      list.push(part.normal ? part : shaded(share(part)))
      groups.set(skin, list)
    }
    await breathe(signal)
    bloom([...groups.values()].flat())
    const scene = new T.Group()
    for (const [skin, list] of groups) {
      const all = join(list)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(all.position, 3))
      g.setAttribute('normal', new T.BufferAttribute(all.normal!, 3))
      if (all.uv && skin.map) g.setAttribute('uv', new T.BufferAttribute(all.uv, 2))
      if (all.color?.some((v) => v < 0.999))
        g.setAttribute('color', new T.BufferAttribute(Uint16Array.from(all.color, (v) => Math.min(1, Math.max(0, v)) * 65535), 3, true))
      g.setIndex(new T.BufferAttribute(all.index, 1))
      scene.add(
        new T.Mesh(
          g,
          new T.MeshStandardMaterial({ map: skin.map ?? null, alphaTest: skin.cut, vertexColors: g.hasAttribute('color'), metalness: 0, roughness: 0.8, side: T.DoubleSide }),
        ),
      )
    }
    const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js')
    const glb = (await new GLTFExporter().parseAsync(scene, { binary: true })) as ArrayBuffer
    if (signal.aborted) throw new DOMException('Closed', 'AbortError')
    const lost = [...lib.missing]
    return {
      glb: new Blob([glb], { type: 'model/gltf-binary' }),
      name: main.name.split(/[\\/]/).pop()!.replace(/\.[^.]+$/, ''),
      triangles,
      notes: lost.length ? ['Not found: ' + lost.slice(0, 2).join(', ') + (lost.length > 2 ? ' and ' + (lost.length - 2) + ' more' : '') + '. Import them together with the model for full color.'] : [],
    }
  } finally {
    lib.release()
  }
}
