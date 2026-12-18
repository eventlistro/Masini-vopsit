// Secvența de cadre a filmului (public/frames, generată cu `npm run frames`).
// Încărcare „grosier → fin”: scrub-ul e utilizabil imediat și devine fluid pe parcurs.

const state = { count: 0, images: [], loaded: 0, ready: false, fps: 12, focus: 0 }
const listeners = new Set()
export const frameState = state
export const onFrames = (fn) => (listeners.add(fn), () => listeners.delete(fn))
const emit = () => listeners.forEach((fn) => fn(state))

// Decodăm imaginea înainte s-o marcăm disponibilă: altfel prima desenare
// o decodează sincron pe firul principal și sacadează scroll-ul.
const loadImage = async (src) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  try {
    await img.decode()
    return img
  } catch {
    return null
  }
}

// Încălzește cadrele din jurul poziției curente (browserul le poate fi aruncat din cache-ul decodat).
let lastWarm = -1
export function warmAround(i, radius = 8) {
  state.focus = i
  if (Math.abs(i - lastWarm) < 3) return
  lastWarm = i
  for (let d = -radius; d <= radius; d++) {
    const img = state.images[i + d]
    if (img && img.decode) img.decode().catch(() => {})
  }
}

export const frameIndex = (t) => Math.round(t * state.fps)

export async function initFrames() {
  const res = await fetch('/frames/manifest.json', { cache: 'no-cache' })
  const manifest = await res.json()
  const small = window.innerWidth < 820 && manifest.mobile
  const dir = small ? manifest.mobile.dir : manifest.dir
  const count = (small && manifest.mobile.count) || manifest.count
  state.count = count
  state.images = new Array(count).fill(null)
  const url = (i) => `/frames/${dir}/f_${String(i + 1).padStart(4, '0')}.${manifest.ext}`

  const order = []
  const seen = new Set()
  for (const step of [32, 16, 8, 4, 2, 1])
    for (let i = 0; i < count; i += step) if (!seen.has(i)) (seen.add(i), order.push(i))

  const firstBatch = Math.ceil(count / 32)
  const busy = new Set()
  let cursor = 0
  // Prioritate: întâi cadrele din jurul poziției curente a vizitatorului, apoi ordinea grosier → fin.
  const next = () => {
    const c = state.focus
    for (let d = 0; d <= 18; d++) {
      for (const i of [c + d, c - d]) {
        if (i >= 0 && i < count && !state.images[i] && !busy.has(i)) return i
      }
    }
    while (cursor < order.length) {
      const i = order[cursor++]
      if (!state.images[i] && !busy.has(i)) return i
    }
    return -1
  }
  const worker = async () => {
    for (let i = next(); i !== -1; i = next()) {
      busy.add(i)
      state.images[i] = await loadImage(url(i))
      busy.delete(i)
      state.loaded++
      if (!state.ready && state.loaded >= firstBatch) state.ready = true
      if (state.loaded % 8 === 0 || state.loaded === count) emit()
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  state.ready = true
  emit()
}

function nearest(i) {
  const imgs = state.images
  i = Math.max(0, Math.min(imgs.length - 1, i))
  if (imgs[i]) return imgs[i]
  for (let d = 1; d < imgs.length; d++) {
    if (imgs[i - d]) return imgs[i - d]
    if (imgs[i + d]) return imgs[i + d]
  }
  return null
}

function cover(ctx, img, w, h, alpha = 1) {
  const r = Math.max(w / img.width, h / img.height)
  const dw = img.width * r
  const dh = img.height * r
  ctx.globalAlpha = alpha
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
  ctx.globalAlpha = 1
}

const smooth = (t) => t * t * (3 - 2 * t)

/**
 * Desenează cadrul pentru timpul `t` (secunde din film).
 * La tăieturile cunoscute, amestecă ultimul cadru dinainte cu primul de după.
 */
export function drawFilm(ctx, t, w, h, cuts = [], windowSec = 0.5) {
  if (!state.count) return
  const f = Math.round(t * state.fps)
  for (const c of cuts) {
    if (Math.abs(t - c) < windowSec) {
      const ci = Math.round(c * state.fps)
      const a = smooth((t - (c - windowSec)) / (2 * windowSec))
      const pre = nearest(Math.min(f, ci - 1))
      const post = nearest(Math.max(f, ci))
      if (pre) cover(ctx, pre, w, h)
      if (post) cover(ctx, post, w, h, a)
      return
    }
  }
  // Între două cadre: amestec proporțional cu poziția exactă, ca mișcarea să nu sară la 12 fps.
  const fi = Math.max(0, Math.min(state.count - 1, t * state.fps))
  const a = Math.floor(fi)
  const frac = fi - a
  const A = state.images[a]
  const B = state.images[Math.min(state.count - 1, a + 1)]
  if (A && B && frac > 0.02) {
    cover(ctx, A, w, h)
    cover(ctx, B, w, h, frac)
    return
  }
  const img = A || nearest(f)
  if (img) cover(ctx, img, w, h)
}
