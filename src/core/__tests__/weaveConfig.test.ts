import { describe, expect, it } from 'vitest'
import {
  createDefaultWeaveState,
  decodeWeaveToken,
  encodeWeaveToken,
  validOutputSize,
  extractFursonaPalette,
  generateTilePlacements,
  LAYOUT_OPTIONS,
  MOTIF_OPTIONS,
  WEAVE_PALETTES,
} from '../weaveConfig'

describe('FurWeave seamless pattern engine', () => {
  it('allows a portrait home screen or 4K UHD while bounding one export canvas', () => {
    expect(validOutputSize(1170, 2532)).toBe(true)
    expect(validOutputSize(3840, 2160)).toBe(true)
    for (const [w, h] of [[0, 2], [1080, NaN], [800, 99.1], [4096, 4096], [4097, 100]]) {
      expect(validOutputSize(w, h)).toBe(false)
    }
  })

  it('provides 8 motifs, 4 layouts, and 8 fursona palette presets', () => {
    expect(MOTIF_OPTIONS.length).toBe(8)
    expect(LAYOUT_OPTIONS.length).toBe(4)
    expect(WEAVE_PALETTES.length).toBe(8)
  })

  it('generates deterministic toroidal tile placements strictly within [0, tileSize)', () => {
    for (const lay of LAYOUT_OPTIONS) {
      const a = generateTilePlacements(lay.id, 256, 2026)
      const b = generateTilePlacements(lay.id, 256, 2026)
      expect(a).toEqual(b)
      expect(a.length).toBeGreaterThanOrEqual(4)
      for (const pt of a) {
        expect(pt.x).toBeGreaterThanOrEqual(0)
        expect(pt.x).toBeLessThan(256)
        expect(pt.y).toBeGreaterThanOrEqual(0)
        expect(pt.y).toBeLessThan(256)
      }
    }
  })

  it('extracts 4 distinct harmonious fursona palette colors from RGBA reference pixels', () => {
    const w = 16
    const h = 16
    const rgba = new Uint8ClampedArray(w * h * 4)
    const quadrants: Array<[number, number, number]> = [
      [16, 24, 48], // deep navy
      [56, 189, 248], // sky blue
      [249, 168, 212], // pink
      [250, 204, 21], // gold
    ]
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const q = (y < 8 ? 0 : 2) + (x < 8 ? 0 : 1)
        const idx = (y * w + x) * 4
        rgba[idx] = quadrants[q][0]
        rgba[idx + 1] = quadrants[q][1]
        rgba[idx + 2] = quadrants[q][2]
        rgba[idx + 3] = 255
      }
    }
    const pal = extractFursonaPalette(rgba, w, h)
    const unique = new Set([pal.bg, pal.c1, pal.c2, pal.c3])
    expect(unique.size).toBe(4)
    // Darkest low-sat navy should be chosen as background
    expect(pal.bg).toBe('#101830')
  })

  it('round-trips pattern recipes cleanly via Base64URL #w= share token', () => {
    const state = {
      ...createDefaultWeaveState(),
      motif: 'celestial' as const,
      layout: 'scatter' as const,
      bg: '#090914',
      c1: '#22d3ee',
      c2: '#ec4899',
      c3: '#fbbf24',
      tileScale: 240,
      motifSize: 0.74,
      rotationDeg: 18,
      grain: false,
      vignette: true,
      seed: 999,
    }
    const token = encodeWeaveToken(state)
    expect(decodeWeaveToken(token)).toEqual(state)
    expect(decodeWeaveToken('invalid!!!')).toBeNull()
  })
})
