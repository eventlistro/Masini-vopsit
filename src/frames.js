// Secvența de cadre a filmului (public/frames, generată cu `npm run frames`).
// Încărcare „grosier → fin”: scrub-ul e utilizabil imediat și devine fluid pe parcurs.

const state = { count: 0, images: [], loaded: 0, ready: false, fps: 12 }
const listeners = new Set()
export const frameState = state
export const onFrames = (fn) => (listeners.add(fn), () => listeners.delete(fn))
const emit = () => listeners.forEach((fn) => fn(state))

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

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
  let cursor = 0
  const worker = async () => {
    while (cursor < order.length) {
      const i = order[cursor++]
      state.images[i] = await loadImage(url(i))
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
  const img = nearest(f)
  if (img) cover(ctx, img, w, h)
}
