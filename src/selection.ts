import { Mesh, Points, Raycaster, Vector2, Vector3, Matrix4, type Camera, type Object3D } from 'three'

// Project the actual object geometry. Skip animated particle children so
// comets and halos neither intercept a press nor expand the resize handles.
export function bounds(root: Object3D, camera: Camera, size: number) {
  const vp = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const point = new Vector3()
  let x = size,
    y = size,
    r = 0,
    b = 0
  root.traverse((node) => {
    if (!(node instanceof Mesh || (node instanceof Points && node === root))) return
    const m = new Matrix4().multiplyMatrices(vp, node.matrixWorld)
    const pos = node.geometry.attributes.position
    for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 6500))) {
      point.fromBufferAttribute(pos, i).applyMatrix4(m)
      const u = (1 + point.x) * size * 0.5,
        v = (1 - point.y) * size * 0.5
      x = Math.min(u, x)
      y = Math.min(v, y)
      r = Math.max(u, r)
      b = Math.max(v, b)
    }
  })
  return {
    x: Math.max(9, x - 5),
    y: Math.max(9, y - 5),
    right: Math.min(size - 9, r + 5),
    bottom: Math.min(size - 9, b + 5),
  }
}
export function pick(objects: Object3D[], camera: Camera, x: number, y: number, touch: boolean) {
  const ray = new Raycaster()
  ray.setFromCamera(new Vector2(2 * x - 1, 1 - 2 * y), camera)
  ray.params.Points.threshold = touch ? 0.16 : 0.085
  const hits = objects.flatMap((obj, i) => {
    const list = ray.intersectObject(obj, !(obj instanceof Points))
    if (!list.length) return []
    const exact = list.find((h) => (h.distanceToRay ?? 0) < 0.033)
    return [{ i, order: obj.userData.order, distance: (exact ?? list[0]).distance, close: !!exact }]
  })
  return hits.sort(
    (a, b) => Number(b.close) - Number(a.close) || b.order - a.order || a.distance - b.distance || b.i - a.i,
  )
}
