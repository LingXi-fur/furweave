import './style.css'
import {
  createDefaultWeaveState,
  decodeWeaveToken,
  encodeWeaveToken,
  extractFursonaPalette,
  LAYOUT_OPTIONS,
  validOutputSize,
  MOTIF_OPTIONS,
  WEAVE_PALETTES,
  type LayoutId,
  type MotifId,
  type WeaveState,
} from './core/weaveConfig'
import { exportWeavePngBlob, renderSeamlessTileCanvas } from './core/weaveRenderer'

const REPO_URL = 'https://github.com/LingXi-fur/furweave'
const DISCUSSIONS_URL = `${REPO_URL}/discussions`
const FEEDBACK_URL = 'https://lingxi-fur.github.io/?app=furweave#feedback'
const HUB_URL = 'https://lingxi-fur.github.io/'
const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`

function loadInitialState(): WeaveState {
  const m = window.location.hash.match(/w=([A-Za-z0-9_-]+)/)
  if (m?.[1]) {
    const decoded = decodeWeaveToken(m[1])
    if (decoded) return decoded
  }
  return createDefaultWeaveState()
}

const state: WeaveState = loadInitialState()
let customImg: HTMLImageElement | null = null
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let drifting = !motion.matches
let visible = true
let exporting = false

const root = document.getElementById('app')!
root.innerHTML = `
  <div class="wrap">
    <header class="topbar">
      <div class="brand">
        <img src="${LOGO_URL}" alt="FurWeave" />
        <div>
          <div>
            <span class="brand-title">FurWeave</span>
            <span class="badge">零依赖 · 100% 数学无缝</span>
          </div>
          <div class="sub">兽设无缝印花 & 2K 高清壁纸工坊 · 兽设图自动吸色 · 痛包/桌垫印刷 Tile 导出</div>
        </div>
      </div>
      <div class="row">
        <button id="btnExtractPal" class="btn amber">🎨 拖入/选兽设图自动吸 4 色</button>
        <input id="palInput" type="file" accept="image/*" hidden />
        <button id="btnRandom" class="btn">🎲 随机灵感</button>
        <button id="btnShare" class="btn primary">🔗 复制配方短链</button>
      </div>
    </header>

    <main class="workspace">
      <section style="display:grid;gap:14px">
        <div class="preview-card">
          <canvas id="previewCanvas"></canvas>
          <div class="preview-bar">
            <span class="pill" style="cursor:default">✨ 3×3 环绕无缝实时预览</span>
            <div class="row" style="gap:6px">
              <button id="btnDrift" class="pill">⏸ 暂停漫游</button>
              <button id="btnReseed" class="pill">🔄 换散落种子</button>
            </div>
          </div>
        </div>

        <div class="card" id="outputs">
          <h3>📦 一键无水印免费导出高清 PNG（100% 浏览器本地渲染）</h3>
          <div class="grid-2">
            <button id="expPhone" class="btn primary">📱 手机锁屏壁纸 (1080×2400)</button>
            <button id="expDesktop" class="btn primary">🖥️ 电脑 2K 壁纸 (2560×1440)</button>
            <button id="expBanner" class="btn">🟩 社媒主页头图 (1500×500)</button>
            <button id="expTile" class="btn amber">🧩 印刷级无缝原砖 (1024×1024 Tile)</button>
          </div>
          <div class="custom-export">
            <label>宽 px<input type="number" inputmode="numeric" id="outW" value="1170" min="64" max="4096" /></label>
            <button id="swap" class="btn" aria-label="交换宽高">⇄</button>
            <label>高 px<input type="number" inputmode="numeric" id="outH" value="2532" min="64" max="4096" /></label>
          </div>
          <p id="sizeWarning" role="alert" hidden>宽高须为 64 到 4096 的整数，总像素最多 840 万。</p>
          <div class="grid-2">
            <button id="device" class="btn">取本机屏幕尺寸</button>
            <button id="expCustom" class="btn primary">按此尺寸导出</button>
          </div>
        </div>
      </section>

      <aside style="display:grid;gap:12px">
        <div class="card">
          <h3>🐾 选择图腾元素（支持自传透明头像平铺）</h3>
          <div id="motifGrid" class="grid-4" style="margin-bottom:10px"></div>
          <div id="customRow" style="display:none;margin-top:8px">
            <button id="btnUploadMotif" class="btn amber" style="width:100%">🖼️ 上传透明 PNG 兽设头像 / 贴纸</button>
            <input id="motifInput" type="file" accept="image/*" hidden />
          </div>

          <h3 style="margin-top:14px">📐 无缝几何排布</h3>
          <div id="layoutGrid" class="grid-4"></div>
        </div>

        <div class="card">
          <h3>🎨 兽圈配色预设 & 自由调色</h3>
          <div id="paletteGrid" class="grid-4" style="margin-bottom:12px"></div>
          <div class="color-inputs">
            <label class="color-item"><span>底色</span><input id="colBg" type="color" /></label>
            <label class="color-item"><span>主色</span><input id="col1" type="color" /></label>
            <label class="color-item"><span>副色</span><input id="col2" type="color" /></label>
            <label class="color-item"><span>高光</span><input id="col3" type="color" /></label>
          </div>
        </div>

        <div class="card">
          <h3>🎚️ 密度、角度与质感细节</h3>
          <label class="slider-row">
            <span>单元密度：<span id="lblScale"></span>px</span>
            <input id="rngScale" type="range" min="120" max="360" step="6" />
          </label>
          <label class="slider-row">
            <span>图腾大小：<span id="lblSize"></span>%</span>
            <input id="rngSize" type="range" min="35" max="95" step="1" />
          </label>
          <label class="slider-row">
            <span>倾斜角度：<span id="lblRot"></span>°</span>
            <input id="rngRot" type="range" min="-45" max="45" step="1" />
          </label>
          <div class="row" style="margin-top:6px">
            <button id="btnGrain" class="btn">🧶 纸纹毛绒质感</button>
            <button id="btnVignette" class="btn">🌑 柔和暗角</button>
          </div>
        </div>
      </aside>
    </main>

    <footer class="footer">
      <div>🧶 <strong>FurWeave v1.1</strong> — 零框架零运行时依赖 · 数学 3×3 环绕绝对无缝 · 100% 本地渲染零上传</div>
      <div class="row" style="gap:12px">
        <a href="${FEEDBACK_URL}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;font-weight:800">💡 反馈 / 许愿新图腾</a>
        <a href="${DISCUSSIONS_URL}" target="_blank" rel="noopener noreferrer">💬 晒壁纸交流区</a>
        <a href="${HUB_URL}" target="_blank" rel="noopener noreferrer">🌐 更多开源工具</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </footer>
  </div>
  <div role="status" id="toast" class="toast"></div>
`

const previewCanvas = document.getElementById('previewCanvas') as HTMLCanvasElement
const previewCtx = previewCanvas.getContext('2d')!
const colBg = document.getElementById('colBg') as HTMLInputElement
const col1 = document.getElementById('col1') as HTMLInputElement
const col2 = document.getElementById('col2') as HTMLInputElement
const col3 = document.getElementById('col3') as HTMLInputElement
const rngScale = document.getElementById('rngScale') as HTMLInputElement
const rngSize = document.getElementById('rngSize') as HTMLInputElement
const rngRot = document.getElementById('rngRot') as HTMLInputElement
const btnGrain = document.getElementById('btnGrain')!
const btnVignette = document.getElementById('btnVignette')!
const btnDrift = document.getElementById('btnDrift')!
const customRow = document.getElementById('customRow')!
const palInput = document.getElementById('palInput') as HTMLInputElement
const motifInput = document.getElementById('motifInput') as HTMLInputElement
const toastEl = document.getElementById('toast')!

let toastTimer: number | null = null
function showToast(msg: string) {
  toastEl.textContent = msg
  toastEl.classList.add('show')
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200)
}

// Paint once per edit. The compositor moves the already drawn tile by exactly
// one repeat. Pausing never schedules another JavaScript animation frame.
const preview = previewCanvas.parentElement!
function drawPreview() {
  const size = state.tileScale
  const width = preview.clientWidth + size
  const height = preview.clientHeight + size
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
  previewCanvas.width = Math.round(width * ratio)
  previewCanvas.height = Math.round(height * ratio)
  previewCanvas.style.width = width + 'px'
  previewCanvas.style.height = height + 'px'
  previewCanvas.style.setProperty('--shift', -size + 'px')
  previewCanvas.style.animationDuration = size / 20 + 's'
  preview.classList.toggle('shade', state.vignette)
  previewCtx.setTransform(previewCanvas.width / width, 0, 0, previewCanvas.height / height, 0, 0)
  const tile = renderSeamlessTileCanvas(state, size, customImg)
  const pat = previewCtx.createPattern(tile, 'repeat')
  if (pat) {
    previewCtx.fillStyle = pat
    previewCtx.fillRect(0, 0, width, height)
  }
}

function syncMotion() {
  const moving = drifting && visible && !document.hidden && !exporting
  previewCanvas.style.animationPlayState = moving ? 'running' : 'paused'
  btnDrift.textContent = drifting ? '⏸ 暂停漫游' : '▶ 开始漫游'
  btnDrift.setAttribute('aria-pressed', String(drifting))
}

let redraw = 0
function queuePreview() {
  if (redraw) return
  redraw = requestAnimationFrame(() => {
    redraw = 0
    drawPreview()
  })
}

function syncUI() {
  colBg.value = state.bg
  col1.value = state.c1
  col2.value = state.c2
  col3.value = state.c3
  rngScale.value = String(state.tileScale)
  rngSize.value = String(Math.round(state.motifSize * 100))
  rngRot.value = String(state.rotationDeg)
  document.getElementById('lblScale')!.textContent = String(state.tileScale)
  document.getElementById('lblSize')!.textContent = String(Math.round(state.motifSize * 100))
  document.getElementById('lblRot')!.textContent = String(state.rotationDeg)

  btnGrain.classList.toggle('active', state.grain)
  btnVignette.classList.toggle('active', state.vignette)
  customRow.style.display = state.motif === 'custom' ? 'block' : 'none'

  document.querySelectorAll<HTMLButtonElement>('[data-motif]').forEach((b) => {
    b.classList.toggle('active', b.dataset.motif === state.motif)
  })
  document.querySelectorAll<HTMLButtonElement>('[data-layout]').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === state.layout)
  })

  queuePreview()
}

// Build Buttons
const motifGrid = document.getElementById('motifGrid')!
for (const m of MOTIF_OPTIONS) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'btn'
  b.dataset.motif = m.id
  b.textContent = `${m.emoji} ${m.name}`
  b.onclick = () => {
    state.motif = m.id as MotifId
    syncUI()
    if (m.id === 'custom' && !customImg) motifInput.click()
  }
  motifGrid.appendChild(b)
}

const layoutGrid = document.getElementById('layoutGrid')!
for (const l of LAYOUT_OPTIONS) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'btn'
  b.dataset.layout = l.id
  b.textContent = l.name
  b.onclick = () => {
    state.layout = l.id as LayoutId
    syncUI()
  }
  layoutGrid.appendChild(b)
}

const paletteGrid = document.getElementById('paletteGrid')!
for (const p of WEAVE_PALETTES) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'swatch-chip'
  b.innerHTML = `
    <div class="swatch-dots">
      <span style="background:${p.bg}"></span>
      <span style="background:${p.c1}"></span>
      <span style="background:${p.c2}"></span>
      <span style="background:${p.c3}"></span>
    </div>
    <div>${p.name}</div>
  `
  b.onclick = () => {
    state.bg = p.bg
    state.c1 = p.c1
    state.c2 = p.c2
    state.c3 = p.c3
    syncUI()
  }
  paletteGrid.appendChild(b)
}

// Control Listeners
colBg.oninput = () => { state.bg = colBg.value; syncUI() }
col1.oninput = () => { state.c1 = col1.value; syncUI() }
col2.oninput = () => { state.c2 = col2.value; syncUI() }
col3.oninput = () => { state.c3 = col3.value; syncUI() }
rngScale.oninput = () => { state.tileScale = Number(rngScale.value); syncUI() }
rngSize.oninput = () => { state.motifSize = Number(rngSize.value) / 100; syncUI() }
rngRot.oninput = () => { state.rotationDeg = Number(rngRot.value); syncUI() }
btnGrain.onclick = () => { state.grain = !state.grain; syncUI() }
btnVignette.onclick = () => { state.vignette = !state.vignette; syncUI() }

btnDrift.onclick = () => {
  drifting = !drifting
  syncMotion()
}
document.getElementById('btnReseed')!.onclick = () => {
  state.seed = Math.floor(Math.random() * 99999)
  syncUI()
  showToast('🎲 已切换全新排布种子')
}

document.getElementById('btnRandom')!.onclick = () => {
  const pal = WEAVE_PALETTES[Math.floor(Math.random() * WEAVE_PALETTES.length)]
  const motifs = MOTIF_OPTIONS.filter((m) => m.id !== 'custom')
  const lay = LAYOUT_OPTIONS[Math.floor(Math.random() * LAYOUT_OPTIONS.length)]
  state.motif = motifs[Math.floor(Math.random() * motifs.length)].id
  state.layout = lay.id
  state.bg = pal.bg
  state.c1 = pal.c1
  state.c2 = pal.c2
  state.c3 = pal.c3
  state.rotationDeg = Math.round((Math.random() - 0.5) * 44)
  state.seed = Math.floor(Math.random() * 99999)
  syncUI()
}

// Auto-extract 4 fursona palette colors from any uploaded ref image!
document.getElementById('btnExtractPal')!.onclick = () => palInput.click()
palInput.onchange = () => {
  const file = palInput.files?.[0]
  palInput.value = ''
  extractFile(file)
}
preview.addEventListener('dragover', e => e.preventDefault())
preview.addEventListener('drop', e => {
  e.preventDefault()
  extractFile(e.dataTransfer?.files[0])
})
function extractFile(file?: File) {
  if (!file || !file.type.startsWith('image/')) return
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onerror = () => { URL.revokeObjectURL(url); showToast('无法读取图片，请换一张试试') }
  img.onload = () => {
    const c = document.createElement('canvas')
    const s = Math.min(128, Math.max(img.naturalWidth, img.naturalHeight))
    const ratio = s / Math.max(img.naturalWidth, img.naturalHeight)
    c.width = Math.max(1, Math.round(img.naturalWidth * ratio))
    c.height = Math.max(1, Math.round(img.naturalHeight * ratio))
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img, 0, 0, c.width, c.height)
    const pal = extractFursonaPalette(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height)
    state.bg = pal.bg
    state.c1 = pal.c1
    state.c2 = pal.c2
    state.c3 = pal.c3
    URL.revokeObjectURL(url)
    syncUI()
    showToast('🎨 已从你的兽设图提取 4 色专属印花主题！')
  }
  img.src = url
}

// Custom PNG Avatar Tile Upload
document.getElementById('btnUploadMotif')!.onclick = () => motifInput.click()
motifInput.onchange = () => {
  const file = motifInput.files?.[0]
  motifInput.value = ''
  if (!file || !file.type.startsWith('image/')) return
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onerror = () => { URL.revokeObjectURL(url); showToast('无法读取图片，请换一张试试') }
  img.onload = () => {
    URL.revokeObjectURL(url)
    customImg = img
    state.motif = 'custom'
    syncUI()
    showToast('🖼️ 已载入自定义兽设头像无缝平铺！')
  }
  img.src = url
}

// Exporters
async function runExport(w: number, h: number, label: string, pureTile = false) {
  if (exporting || !validOutputSize(w, h)) return
  if (state.motif === 'custom' && !customImg) return showToast('请先选择要平铺的头像')
  exporting = true
  syncMotion()
  document.getElementById('outputs')!.setAttribute('aria-busy', 'true')
  try {
    showToast(`正在本地渲染 ${w}×${h} 高清 PNG…`)
    const blob = await exportWeavePngBlob(state, w, h, customImg, pureTile)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `FurWeave_${state.motif}_${w}x${h}.png`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    showToast(`✅ ${label} 导出成功！`)
  } catch {
    showToast('导出失败，请重试')
  } finally {
    exporting = false
    syncMotion()
    document.getElementById('outputs')!.removeAttribute('aria-busy')
  }
}

document.getElementById('expPhone')!.onclick = () => runExport(1080, 2400, '手机锁屏壁纸 (1080×2400)')
document.getElementById('expDesktop')!.onclick = () => runExport(2560, 1440, '电脑 2K 壁纸 (2560×1440)')
document.getElementById('expBanner')!.onclick = () => runExport(1500, 500, '社媒主页头图 (1500×500)')
document.getElementById('expTile')!.onclick = () => runExport(1024, 1024, '印刷级无缝原砖 (1024×1024)', true)

document.getElementById('btnShare')!.onclick = async () => {
  if (state.motif === 'custom' && !confirm('链接只包含配色和排布。私人头像不会写入，接收方会看到爪印。仍要复制？')) return
  const token = encodeWeaveToken(state)
  const url = `${window.location.origin}${window.location.pathname}#w=${token}`
  window.history.replaceState(null, '', `#w=${token}`)
  try {
    await navigator.clipboard.writeText(url)
    showToast('🔗 已复制无缝印花配方链接，发给好友直接打开！')
  } catch {
    showToast('🔗 配方已同步至地址栏')
  }
}

const widthInput = document.querySelector<HTMLInputElement>('#outW')!
const heightInput = document.querySelector<HTMLInputElement>('#outH')!
const customButton = document.querySelector<HTMLButtonElement>('#expCustom')!
function checkSize() {
  const valid = validOutputSize(widthInput.valueAsNumber, heightInput.valueAsNumber)
  customButton.disabled = !valid
  document.getElementById('sizeWarning')!.hidden = valid
}
widthInput.oninput = heightInput.oninput = checkSize
document.getElementById('swap')!.onclick = () => {
  const old = widthInput.value
  widthInput.value = heightInput.value
  heightInput.value = old
  checkSize()
}
document.getElementById('device')!.onclick = () => {
  widthInput.value = String(Math.round(screen.width * devicePixelRatio))
  heightInput.value = String(Math.round(screen.height * devicePixelRatio))
  checkSize()
}
customButton.onclick = () => runExport(widthInput.valueAsNumber, heightInput.valueAsNumber, '自定义壁纸')

motion.addEventListener('change', e => { drifting = !e.matches; syncMotion() })
document.addEventListener('visibilitychange', syncMotion)
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    syncMotion()
  })
  observer.observe(preview)
}
window.addEventListener('resize', queuePreview)
syncUI()
syncMotion()
