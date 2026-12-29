export type MotifId =
  | 'paw'
  | 'fox'
  | 'leopard'
  | 'scales'
  | 'celestial'
  | 'ribbon'
  | 'argyle'
  | 'custom'

export type LayoutId = 'grid' | 'brick' | 'diamond' | 'scatter'

export interface WeavePalettePreset {
  id: string
  name: string
  bg: string
  c1: string
  c2: string
  c3: string
}

export interface WeaveState {
  motif: MotifId
  layout: LayoutId
  bg: string
  c1: string
  c2: string
  c3: string
  tileScale: number // 120 .. 360 px
  motifSize: number // 0.35 .. 0.95
  rotationDeg: number // -45 .. 45
  grain: boolean
  vignette: boolean
  seed: number
}

export interface TilePlacement {
  x: number
  y: number
  rotRad: number
  scaleMul: number
  colorSlot: 0 | 1 | 2
}

export const MOTIF_OPTIONS: Array<{ id: MotifId; emoji: string; name: string }> = [
  { id: 'paw', emoji: '🐾', name: '经典肉垫' },
  { id: 'fox', emoji: '🦊', name: '狐狼剪影' },
  { id: 'leopard', emoji: '🐆', name: '雪豹玫瑰斑' },
  { id: 'scales', emoji: '🐉', name: '星辉龙鳞' },
  { id: 'celestial', emoji: '🌙', name: '星月爪印' },
  { id: 'ribbon', emoji: '🎀', name: '甜心蝴蝶结' },
  { id: 'argyle', emoji: '💠', name: '学院菱格爪' },
  { id: 'custom', emoji: '🖼️', name: '自传兽设头像' },
]

export const LAYOUT_OPTIONS: Array<{ id: LayoutId; name: string }> = [
  { id: 'brick', name: '砖墙错位' },
  { id: 'diamond', name: '蜂窝斜排' },
  { id: 'grid', name: '经典方格' },
  { id: 'scatter', name: '随性散落' },
]

export const WEAVE_PALETTES: WeavePalettePreset[] = [
  { id: 'arctic-tea', name: '白茶冰狐', bg: '#0f172a', c1: '#38bdf8', c2: '#f9a8d4', c3: '#f8fafc' },
  { id: 'cyber-neon', name: '赛博霓虹', bg: '#090914', c1: '#22d3ee', c2: '#ec4899', c3: '#fbbf24' },
  { id: 'snow-leopard', name: '云绒雪豹', bg: '#1e2433', c1: '#94a3b8', c2: '#38bdf8', c3: '#e2e8f0' },
  { id: 'strawberry-milk', name: '草莓奶兔', bg: '#fff1f2', c1: '#f472b6', c2: '#fb7185', c3: '#fde047' },
  { id: 'mint-dragon', name: '薄荷星龙', bg: '#071b1c', c1: '#5eead4', c2: '#fde047', c3: '#38bdf8' },
  { id: 'autumn-shiba', name: '秋日暖柴', bg: '#fffbeb', c1: '#f59e0b', c2: '#d97706', c3: '#78350f' },
  { id: 'obsidian-gold', name: '玄月鎏金', bg: '#0a0a0f', c1: '#f59e0b', c2: '#a855f7', c3: '#fef08a' },
  { id: 'matcha-otter', name: '抹茶水獭', bg: '#ecfdf5', c1: '#10b981', c2: '#f59e0b', c3: '#065f46' },
]

export function createDefaultWeaveState(): WeaveState {
  const p = WEAVE_PALETTES[0]
  return {
    motif: 'paw',
    layout: 'brick',
    bg: p.bg,
    c1: p.c1,
    c2: p.c2,
    c3: p.c3,
    tileScale: 210,
    motifSize: 0.62,
    rotationDeg: -14,
    grain: true,
    vignette: true,
    seed: 2026,
  }
}

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let x = Math.imul(t ^ (t >>> 15), 1 | t)
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Generates mathematically periodic motif anchor points inside [0, tileSize).
 * Rendering each anchor across all 9 toroidal offsets (-T, 0, +T) guarantees 100% seamless tiling.
 */
export function generateTilePlacements(
  layout: LayoutId,
  tileSize: number,
  seed: number,
): TilePlacement[] {
  const T = Math.max(64, tileSize)
  if (layout === 'grid') {
    return [
      { x: T * 0.25, y: T * 0.25, rotRad: 0, scaleMul: 1, colorSlot: 0 },
      { x: T * 0.75, y: T * 0.25, rotRad: 0, scaleMul: 0.92, colorSlot: 1 },
      { x: T * 0.25, y: T * 0.75, rotRad: 0, scaleMul: 0.92, colorSlot: 1 },
      { x: T * 0.75, y: T * 0.75, rotRad: 0, scaleMul: 1, colorSlot: 2 },
    ]
  }
  if (layout === 'brick') {
    return [
      { x: T * 0.25, y: T * 0.25, rotRad: -0.08, scaleMul: 1, colorSlot: 0 },
      { x: T * 0.75, y: T * 0.25, rotRad: 0.08, scaleMul: 0.92, colorSlot: 1 },
      { x: T * 0.0, y: T * 0.75, rotRad: 0.08, scaleMul: 0.96, colorSlot: 2 },
      { x: T * 0.5, y: T * 0.75, rotRad: -0.08, scaleMul: 1, colorSlot: 0 },
    ]
  }
  if (layout === 'diamond') {
    return [
      { x: T * 0.5, y: T * 0.16, rotRad: 0, scaleMul: 1, colorSlot: 0 },
      { x: T * 0.0, y: T * 0.5, rotRad: 0.12, scaleMul: 0.9, colorSlot: 1 },
      { x: T * 0.5, y: T * 0.66, rotRad: -0.1, scaleMul: 0.95, colorSlot: 2 },
      { x: T * 0.18, y: T * 0.92, rotRad: 0.06, scaleMul: 0.78, colorSlot: 1 },
      { x: T * 0.82, y: T * 0.92, rotRad: -0.06, scaleMul: 0.78, colorSlot: 0 },
    ]
  }

  // Deterministic toroidal scatter (6 well-spaced elements)
  const rng = mulberry32(seed)
  const out: TilePlacement[] = []
  const cells = [
    [0.18, 0.2],
    [0.62, 0.16],
    [0.86, 0.48],
    [0.36, 0.54],
    [0.14, 0.82],
    [0.68, 0.84],
  ]
  cells.forEach(([bx, by], idx) => {
    const jx = (rng() - 0.5) * 0.14
    const jy = (rng() - 0.5) * 0.14
    const x = (((bx + jx) % 1) + 1) % 1
    const y = (((by + jy) % 1) + 1) % 1
    out.push({
      x: x * T,
      y: y * T,
      rotRad: (rng() - 0.5) * 1.1,
      scaleMul: 0.72 + rng() * 0.42,
      colorSlot: (idx % 3) as 0 | 1 | 2,
    })
  })
  return out
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  )
}

function colorDistSq(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  return dr * dr + dg * dg + db * db
}

/**
 * Pure TypeScript 4-color fursona theme extractor from an uploaded reference image's RGBA buffer.
 * Picks 4 distinct representative shades and assigns the darkest/softest as background for instant contrast.
 */
export function extractFursonaPalette(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): { bg: string; c1: string; c2: string; c3: string } {
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>()
  const totalPixels = Math.max(1, width * height)
  const stride = Math.max(1, Math.floor(Math.sqrt(totalPixels / 2500)))

  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const idx = (y * width + x) * 4
      if (idx + 3 >= rgba.length || rgba[idx + 3] < 128) continue
      const r = rgba[idx]
      const g = rgba[idx + 1]
      const b = rgba[idx + 2]
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
      const prev = buckets.get(key)
      if (prev) {
        prev.r += r
        prev.g += g
        prev.b += b
        prev.count++
      } else {
        buckets.set(key, { r, g, b, count: 1 })
      }
    }
  }

  const ranked = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .map((b) => [b.r / b.count, b.g / b.count, b.b / b.count] as [number, number, number])

  const picked: Array<[number, number, number]> = []
  for (const cand of ranked) {
    if (picked.every((p) => colorDistSq(p, cand) >= 2400)) {
      picked.push(cand)
      if (picked.length === 4) break
    }
  }
  for (const cand of ranked) {
    if (picked.length >= 4) break
    if (!picked.includes(cand)) picked.push(cand)
  }

  const defaults: Array<[number, number, number]> = [
    [15, 23, 42],
    [56, 189, 248],
    [249, 168, 212],
    [248, 250, 252],
  ]
  while (picked.length < 4) picked.push(defaults[picked.length])

  // Choose lowest-saturation or darkest color as crisp background
  let bgIdx = 0
  let bestBgScore = Infinity
  picked.forEach((rgb, i) => {
    const lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]
    const sat = Math.max(...rgb) - Math.min(...rgb)
    const score = lum * 0.7 + sat * 1.1
    if (score < bestBgScore) {
      bestBgScore = score
      bgIdx = i
    }
  })

  const bgRgb = picked[bgIdx]
  const rest = picked.filter((_, i) => i !== bgIdx)
  return {
    bg: rgbToHex(bgRgb[0], bgRgb[1], bgRgb[2]),
    c1: rgbToHex(rest[0][0], rest[0][1], rest[0][2]),
    c2: rgbToHex(rest[1][0], rest[1][1], rest[1][2]),
    c3: rgbToHex(rest[2][0], rest[2][1], rest[2][2]),
  }
}

function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(token: string): string | null {
  try {
    const pad = (4 - (token.length % 4)) % 4
    return atob(token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad))
  } catch {
    return null
  }
}

export function encodeWeaveToken(state: WeaveState): string {
  const flags = (state.grain ? 1 : 0) | (state.vignette ? 2 : 0)
  const payload = JSON.stringify({
    m: state.motif === 'custom' ? 'paw' : state.motif,
    l: state.layout,
    b: state.bg,
    1: state.c1,
    2: state.c2,
    3: state.c3,
    t: Math.round(state.tileScale),
    z: Math.round(state.motifSize * 100),
    r: Math.round(state.rotationDeg),
    f: flags,
    s: state.seed,
  })
  return toBase64Url(payload)
}

export function validOutputSize(w: number, h: number) {
  return [w, h].every(n => Number.isInteger(n) && n >= 64 && n <= 4096) && w * h <= 8_400_000
}

function readHex(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
}

export function decodeWeaveToken(token: string): WeaveState | null {
  const json = fromBase64Url(token.trim())
  if (!json) return null
  try {
    const obj = JSON.parse(json) as Record<string, unknown>
    const base = createDefaultWeaveState()
    const validMotif = MOTIF_OPTIONS.some((o) => o.id === obj.m)
    const validLayout = LAYOUT_OPTIONS.some((o) => o.id === obj.l)
    if (!validMotif || !validLayout) return null
    const flags = typeof obj.f === 'number' ? obj.f : 3
    return {
      motif: obj.m as MotifId,
      layout: obj.l as LayoutId,
      bg: readHex(obj.b, base.bg),
      c1: readHex(obj['1'], base.c1),
      c2: readHex(obj['2'], base.c2),
      c3: readHex(obj['3'], base.c3),
      tileScale: Math.max(120, Math.min(360, Number(obj.t) || base.tileScale)),
      motifSize: Math.max(0.35, Math.min(0.95, (Number(obj.z) || 62) / 100)),
      rotationDeg: Math.max(-45, Math.min(45, Number(obj.r) || 0)),
      grain: Boolean(flags & 1),
      vignette: Boolean(flags & 2),
      seed: Number(obj.s) || base.seed,
    }
  } catch {
    return null
  }
}
