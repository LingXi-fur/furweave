import {
  generateTilePlacements,
  mulberry32,
  type MotifId,
  type WeaveState,
} from './weaveConfig'

function drawPawMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string) {
  ctx.fillStyle = primary
  const toes: Array<[number, number, number, number, number]> = [
    [-r * 0.56, -r * 0.16, r * 0.16, r * 0.22, -0.45],
    [-r * 0.21, -r * 0.52, r * 0.17, r * 0.24, -0.15],
    [r * 0.21, -r * 0.52, r * 0.17, r * 0.24, 0.15],
    [r * 0.56, -r * 0.16, r * 0.16, r * 0.22, 0.45],
  ]
  for (const [tx, ty, rx, ry, rot] of toes) {
    ctx.beginPath()
    ctx.ellipse(tx, ty, rx, ry, rot, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.beginPath()
  ctx.moveTo(0, -r * 0.12)
  ctx.bezierCurveTo(-r * 0.44, -r * 0.12, -r * 0.56, r * 0.3, -r * 0.4, r * 0.54)
  ctx.bezierCurveTo(-r * 0.26, r * 0.74, -r * 0.08, r * 0.64, 0, r * 0.56)
  ctx.bezierCurveTo(r * 0.08, r * 0.64, r * 0.26, r * 0.74, r * 0.4, r * 0.54)
  ctx.bezierCurveTo(r * 0.56, r * 0.3, r * 0.44, -r * 0.12, 0, -r * 0.12)
  ctx.closePath()
  ctx.fill()

  // Cute tiny highlight bean
  ctx.fillStyle = accent
  ctx.globalAlpha *= 0.55
  ctx.beginPath()
  ctx.ellipse(-r * 0.16, r * 0.2, r * 0.11, r * 0.07, -0.4, 0, Math.PI * 2)
  ctx.fill()
}

function drawFoxMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string, hi: string) {
  // Ears + Head silhouette
  ctx.fillStyle = primary
  ctx.beginPath()
  ctx.moveTo(-r * 0.62, -r * 0.68)
  ctx.lineTo(-r * 0.14, -r * 0.32)
  ctx.lineTo(r * 0.14, -r * 0.32)
  ctx.lineTo(r * 0.62, -r * 0.68)
  ctx.lineTo(r * 0.7, r * 0.14)
  ctx.lineTo(0, r * 0.68)
  ctx.lineTo(-r * 0.7, r * 0.14)
  ctx.closePath()
  ctx.fill()

  // Inner ears
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.moveTo(-r * 0.5, -r * 0.48)
  ctx.lineTo(-r * 0.22, -r * 0.24)
  ctx.lineTo(-r * 0.46, -r * 0.06)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(r * 0.5, -r * 0.48)
  ctx.lineTo(r * 0.22, -r * 0.24)
  ctx.lineTo(r * 0.46, -r * 0.06)
  ctx.closePath()
  ctx.fill()

  // Cheek fluff muzzle
  ctx.fillStyle = hi
  ctx.beginPath()
  ctx.moveTo(-r * 0.55, r * 0.16)
  ctx.quadraticCurveTo(0, r * 0.02, r * 0.55, r * 0.16)
  ctx.lineTo(0, r * 0.65)
  ctx.closePath()
  ctx.fill()

  // Nose
  ctx.fillStyle = '#09090b'
  ctx.beginPath()
  ctx.arc(0, r * 0.42, r * 0.1, 0, Math.PI * 2)
  ctx.fill()
}

function drawLeopardMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string) {
  // Snow leopard rosette core
  ctx.fillStyle = accent
  ctx.globalAlpha *= 0.45
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.46, r * 0.38, 0.25, 0, Math.PI * 2)
  ctx.fill()

  // Broken organic rosette ring
  ctx.globalAlpha = 0.92
  ctx.strokeStyle = primary
  ctx.lineWidth = Math.max(3, r * 0.2)
  ctx.lineCap = 'round'
  const arcs: Array<[number, number]> = [
    [0.2, 1.85],
    [2.35, 3.95],
    [4.45, 5.85],
  ]
  for (const [s, e] of arcs) {
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 0.62, r * 0.5, 0.25, s, e)
    ctx.stroke()
  }
}

function drawScalesMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string, hi: string) {
  ctx.strokeStyle = primary
  ctx.lineWidth = Math.max(2.5, r * 0.11)
  ctx.fillStyle = accent
  ctx.save()
  ctx.globalAlpha *= 0.26
  ctx.beginPath()
  ctx.arc(0, -r * 0.1, r * 0.66, 0, Math.PI)
  ctx.fill()
  ctx.restore()

  ctx.beginPath()
  ctx.arc(0, -r * 0.1, r * 0.66, 0.12, Math.PI - 0.12)
  ctx.stroke()

  // Inner dragon ridge + 4-pt sparkle
  ctx.strokeStyle = hi
  ctx.lineWidth = Math.max(1.5, r * 0.06)
  ctx.beginPath()
  ctx.arc(0, -r * 0.1, r * 0.42, 0.35, Math.PI - 0.35)
  ctx.stroke()

  ctx.fillStyle = hi
  ctx.beginPath()
  ctx.moveTo(0, -r * 0.45)
  ctx.quadraticCurveTo(r * 0.06, -r * 0.16, r * 0.28, -r * 0.12)
  ctx.quadraticCurveTo(r * 0.06, -r * 0.08, 0, r * 0.2)
  ctx.quadraticCurveTo(-r * 0.06, -r * 0.08, -r * 0.28, -r * 0.12)
  ctx.quadraticCurveTo(-r * 0.06, -r * 0.16, 0, -r * 0.45)
  ctx.fill()
}

function drawCelestialMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string, hi: string) {
  // Crescent moon
  ctx.fillStyle = primary
  ctx.beginPath()
  ctx.arc(-r * 0.08, 0, r * 0.56, 0.4, Math.PI * 2 - 0.4)
  ctx.arc(r * 0.18, -r * 0.06, r * 0.42, Math.PI * 2 - 0.65, 0.65, true)
  ctx.closePath()
  ctx.fill()

  // 4-point star
  ctx.fillStyle = hi
  const sx = r * 0.44
  const sy = -r * 0.34
  const sr = r * 0.26
  ctx.beginPath()
  ctx.moveTo(sx, sy - sr)
  ctx.quadraticCurveTo(sx, sy, sx + sr, sy)
  ctx.quadraticCurveTo(sx, sy, sx, sy + sr)
  ctx.quadraticCurveTo(sx, sy, sx - sr, sy)
  ctx.quadraticCurveTo(sx, sy, sx, sy - sr)
  ctx.fill()

  // Tiny accent paw dot cluster
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(r * 0.34, r * 0.36, r * 0.14, 0, Math.PI * 2)
  ctx.arc(r * 0.18, r * 0.18, r * 0.06, 0, Math.PI * 2)
  ctx.arc(r * 0.36, r * 0.14, r * 0.06, 0, Math.PI * 2)
  ctx.arc(r * 0.52, r * 0.24, r * 0.06, 0, Math.PI * 2)
  ctx.fill()
}

function drawRibbonMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string, hi: string) {
  // Left & Right ribbon loops
  ctx.fillStyle = primary
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(-r * 0.72, -r * 0.58, -r * 0.85, r * 0.42, 0, r * 0.08)
  ctx.bezierCurveTo(r * 0.85, r * 0.42, r * 0.72, -r * 0.58, 0, 0)
  ctx.fill()

  // Hanging tails
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.moveTo(-r * 0.06, r * 0.1)
  ctx.lineTo(-r * 0.42, r * 0.66)
  ctx.lineTo(-r * 0.18, r * 0.54)
  ctx.lineTo(-r * 0.08, r * 0.72)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(r * 0.06, r * 0.1)
  ctx.lineTo(r * 0.42, r * 0.66)
  ctx.lineTo(r * 0.18, r * 0.54)
  ctx.lineTo(r * 0.08, r * 0.72)
  ctx.closePath()
  ctx.fill()

  // Center jewel knot
  ctx.fillStyle = hi
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.19, 0, Math.PI * 2)
  ctx.fill()
}

function drawArgyleMotif(ctx: CanvasRenderingContext2D, r: number, primary: string, accent: string, hi: string) {
  ctx.fillStyle = primary
  ctx.save()
  ctx.globalAlpha *= 0.35
  ctx.beginPath()
  ctx.moveTo(0, -r * 0.88)
  ctx.lineTo(r * 0.68, 0)
  ctx.lineTo(0, r * 0.88)
  ctx.lineTo(-r * 0.68, 0)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = accent
  ctx.lineWidth = Math.max(1.5, r * 0.06)
  ctx.setLineDash([r * 0.14, r * 0.1])
  ctx.beginPath()
  ctx.moveTo(-r * 0.78, -r * 0.78)
  ctx.lineTo(r * 0.78, r * 0.78)
  ctx.moveTo(r * 0.78, -r * 0.78)
  ctx.lineTo(-r * 0.78, r * 0.78)
  ctx.stroke()
  ctx.setLineDash([])

  drawPawMotif(ctx, r * 0.44, hi, accent)
}

function drawSingleMotif(
  ctx: CanvasRenderingContext2D,
  motif: MotifId,
  r: number,
  colors: [string, string, string],
  slot: 0 | 1 | 2,
  customImg: HTMLImageElement | null,
) {
  const p = colors[slot]
  const a = colors[(slot + 1) % 3]
  const h = colors[(slot + 2) % 3]

  if (motif === 'custom' && customImg) {
    const aspect = (customImg.naturalWidth || 1) / (customImg.naturalHeight || 1)
    const maxD = r * 1.65
    const dw = aspect >= 1 ? maxD : maxD * aspect
    const dh = aspect >= 1 ? maxD / aspect : maxD
    ctx.drawImage(customImg, -dw / 2, -dh / 2, dw, dh)
    return
  }

  switch (motif) {
    case 'fox':
      drawFoxMotif(ctx, r, p, a, h)
      break
    case 'leopard':
      drawLeopardMotif(ctx, r, p, a)
      break
    case 'scales':
      drawScalesMotif(ctx, r, p, a, h)
      break
    case 'celestial':
      drawCelestialMotif(ctx, r, p, a, h)
      break
    case 'ribbon':
      drawRibbonMotif(ctx, r, p, a, h)
      break
    case 'argyle':
      drawArgyleMotif(ctx, r, p, a, h)
      break
    default:
      drawPawMotif(ctx, r, p, h)
      break
  }
}

/**
 * Renders a 100% mathematically seamless square tile canvas using 3x3 toroidal wrap-around drawing.
 */
export function renderSeamlessTileCanvas(
  state: WeaveState,
  tilePx: number,
  customImg: HTMLImageElement | null,
): HTMLCanvasElement {
  const T = Math.max(96, Math.round(tilePx))
  const canvas = document.createElement('canvas')
  canvas.width = T
  canvas.height = T
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = state.bg
  ctx.fillRect(0, 0, T, T)

  // Subtle decorative background dots for richness
  const rng = mulberry32(state.seed ^ 0x9e3779b9)
  ctx.fillStyle = state.c3
  ctx.globalAlpha = 0.14
  for (let i = 0; i < 14; i++) {
    const dx = rng() * T
    const dy = rng() * T
    const dr = Math.max(1.5, T * (0.008 + rng() * 0.012))
    for (const ox of [-T, 0, T]) {
      for (const oy of [-T, 0, T]) {
        ctx.beginPath()
        ctx.arc(dx + ox, dy + oy, dr, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  ctx.globalAlpha = 1

  const placements = generateTilePlacements(state.layout, T, state.seed)
  const baseRadius = (T / 4.2) * state.motifSize
  const baseRot = (state.rotationDeg * Math.PI) / 180
  const colors: [string, string, string] = [state.c1, state.c2, state.c3]

  for (const pt of placements) {
    const r = baseRadius * pt.scaleMul
    // 3x3 Toroidal wrap ensures zero seams even when motifs cross tile borders!
    for (const ox of [-T, 0, T]) {
      for (const oy of [-T, 0, T]) {
        const px = pt.x + ox
        const py = pt.y + oy
        if (px < -r * 1.4 || px > T + r * 1.4 || py < -r * 1.4 || py > T + r * 1.4) continue
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(baseRot + pt.rotRad)
        drawSingleMotif(ctx, state.motif, r, colors, pt.colorSlot, customImg)
        ctx.restore()
      }
    }
  }

  // Optional soft paper/fabric micro-grain (periodic by nature!)
  if (state.grain) {
    const imgData = ctx.getImageData(0, 0, T, T)
    const d = imgData.data
    const gRng = mulberry32(state.seed + 77)
    for (let i = 0; i < d.length; i += 4) {
      const n = (gRng() - 0.5) * 14
      d[i] = Math.max(0, Math.min(255, d[i] + n))
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n))
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n))
    }
    ctx.putImageData(imgData, 0, 0)
  }

  return canvas
}

/**
 * Exports either a pure seamless tile OR a full tiled wallpaper (Phone 1080x2400 / 2K 2560x1440 / Banner 1500x500).
 */
export async function exportWeavePngBlob(
  state: WeaveState,
  outW: number,
  outH: number,
  customImg: HTMLImageElement | null,
  pureTile = false,
): Promise<Blob> {
  if (pureTile) {
    const tile = renderSeamlessTileCanvas(state, outW, customImg)
    return new Promise((resolve, reject) => {
      tile.toBlob((b) => (b ? resolve(b) : reject(new Error('Tile PNG export failed'))), 'image/png')
    })
  }

  const scaleFactor = Math.max(1, Math.min(2.2, Math.min(outW, outH) / 900))
  const tile = renderSeamlessTileCanvas(state, Math.round(state.tileScale * scaleFactor), customImg)

  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')!
  const pat = ctx.createPattern(tile, 'repeat')
  if (pat) {
    ctx.fillStyle = pat
    ctx.fillRect(0, 0, outW, outH)
  }

  if (state.vignette) {
    const grad = ctx.createRadialGradient(
      outW / 2,
      outH / 2,
      Math.min(outW, outH) * 0.25,
      outW / 2,
      outH / 2,
      Math.hypot(outW, outH) * 0.56,
    )
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, 'rgba(0,0,0,0.38)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, outW, outH)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Wallpaper PNG export failed'))),
      'image/png',
    )
  })
}
