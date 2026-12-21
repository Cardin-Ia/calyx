import type { Stage } from './light'

export function download(blob: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

// Always capture the model without interface elements. An 8K frame is made
// from overlapping views. The padding covers the bloom kernel, and global
// pixel coordinates keep ASCII cells and the vignette aligned at tile seams.
export function capture(
  stage: Stage,
  width: number,
  height: number,
  restore: () => void,
  field = stage.height,
) {
  const image = document.createElement('canvas')
  image.width = width
  image.height = height
  const ctx = image.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas unavailable')
  const { camera, composite: c, renderer } = stage
  const side = Math.max(width, height)
  const tiled = side > 3840
  const pad = tiled ? 120 : 0
  const tw = tiled ? Math.ceil(width / 60) * 30 : width
  const th = tiled ? Math.ceil(height / 60) * 30 : height
  const w = tw + 2 * pad,
    h = th + 2 * pad
  if (w > renderer.capabilities.maxTextureSize || h > renderer.capabilities.maxTextureSize)
    throw new Error('Texture too large')
  const canvasRatio = renderer.domElement.width / renderer.domElement.clientWidth
  const minCell = c.cell.value.clone().set(6, 9)
  try {
    stage.resize(w, h, 1, field)
    c.frameSize.value.set(width, height)
    // Keep readable type at print size. The microfont always uses native cells.
    if (c.cell.value.x > 4) {
      const factor =
        side <= 720
          ? 0.46
          : side /
            Math.max(renderer.domElement.clientWidth, renderer.domElement.clientHeight) /
            (canvasRatio * 1.22)
      c.cell.value.multiplyScalar(factor).round().max(minCell)
    }
    for (let top = 0; top < height; top += th) {
      for (let left = 0; left < width; left += tw) {
        if (tiled) {
          camera.setViewOffset(width, height, left - pad, top - pad, w, h)
          c.tileOrigin.value.set(left - pad, height - top - th - pad)
        }
        stage.render()
        if (renderer.getContext().isContextLost()) throw new Error('Graphics memory unavailable')
        ctx.drawImage(renderer.domElement, pad, pad, tw, th, left, top, tw, th)
      }
    }
  } finally {
    restore()
    stage.render()
  }
  return image
}
export function thumbnail(stage: Stage, restore: () => void, field = stage.height) {
  const image = capture(stage, 720, 720, restore, field)
  const preview = document.createElement('canvas')
  preview.width = preview.height = 300
  preview.getContext('2d')!.drawImage(image, 0, 0, 300, 300)
  return preview.toDataURL('image/webp', 0.9)
}
export async function exportPNG(stage: Stage, side: number, restore: () => void) {
  const canvas = stage.renderer.domElement
  const scale = side / Math.max(canvas.clientWidth, canvas.clientHeight)
  const image = capture(
    stage,
    Math.round(canvas.clientWidth * scale),
    Math.round(canvas.clientHeight * scale),
    restore,
  )
  try {
    return await new Promise<Blob>((resolve, reject) =>
      image.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Encoding failed'))), 'image/png'),
    )
  } finally {
    image.width = image.height = 1
  }
}
