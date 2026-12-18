import './styles.css'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initFrames, onFrames, frameState, drawFilm, warmAround, frameIndex } from './frames.js'
import { BRAND, HOURS, HOURS_TEXT, SERVICES, STEPS, REVIEWS, BEFORE_AFTER, CHAPTERS, FILM_SECONDS, FILM_CUTS } from './config.js'

gsap.registerPlugin(ScrollTrigger)
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- date în pagină ---------- */
$$('[data-phone]').forEach((a) => {
  a.href = BRAND.phoneHref
  if (!a.textContent.trim()) a.textContent = BRAND.phone
})
$$('[data-link]').forEach((a) => (a.href = BRAND[a.dataset.link]))
$$('[data-address]').forEach((el) => (el.textContent = BRAND.address))
$('#year').textContent = new Date().getFullYear()
$('#map').src = `https://maps.google.com/maps?q=${BRAND.geo.lat},${BRAND.geo.lng}&z=16&output=embed`

$('#services').innerHTML = SERVICES.map(
  (s) => `<article class="service reveal"><span class="service__n">${s.n}</span><h3>${s.t}</h3><p>${s.d}</p></article>`,
).join('')

$('#steps').innerHTML = STEPS.map((s) => `<li class="step reveal"><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')

const r = REVIEWS[0]
$('#quote').innerHTML = `<p>${r.q}</p><footer><b>${r.a}</b> · ${r.s}</footer>`

$('#hours').innerHTML = HOURS_TEXT.map(([d, h]) => `<dt>${d}</dt><dd>${h}</dd>`).join('')

/* ---------- program live ---------- */
function updateStatus() {
  // Ora din România, indiferent de fusul vizitatorului.
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Bucharest' }))
  const h = now.getHours() + now.getMinutes() / 60
  const today = HOURS[now.getDay()] || []
  const open = today.some(([a, b]) => h >= a && h < b)
  const el = $('#status')
  el.classList.toggle('is-open', open)
  if (open) {
    el.textContent = 'Deschis acum'
    return
  }
  const lunch = now.getDay() >= 1 && now.getDay() <= 5 && h >= 13 && h < 14
  el.textContent = lunch ? 'Pauză de masă · revenim la 14:00' : 'Închis acum · lasă-ne un mesaj pe WhatsApp'
}
updateStatus()
setInterval(updateStatus, 60_000)

/* ---------- capitolele filmului ---------- */
const chaptersEl = $('#chapters')
chaptersEl.innerHTML = CHAPTERS.map((c, i) => {
  const tag = c.hero ? 'h1' : 'h2'
  const lines = c.title.split('<br>').map((l) => `<span class="line"><span>${l}</span></span>`).join('')
  const stats = c.stats
    ? `<div class="stats"><div><b>${BRAND.years}+</b><span>ani de meserie</span></div><div><b>~7</b><span>zile, o lucrare tipică</span></div><div><b>0 lei</b><span>constatarea</span></div></div>`
    : ''
  const ctas = c.hero
    ? `<div class="ctas"><a class="btn btn--primary" href="${BRAND.phoneHref}">Sună · ${BRAND.phone}</a><a class="btn btn--ghost" href="${BRAND.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></div>`
    : ''
  return `<div class="chapter" data-i="${i}"><p class="kicker">${c.kicker}</p><${tag}>${lines}</${tag}>${c.body ? `<p class="body">${c.body}</p>` : ''}${stats}${ctas}</div>`
}).join('')
const chapterEls = $$('.chapter', chaptersEl)

$('#rail').innerHTML = CHAPTERS.map((c) => `<li>${c.kicker.split('· ')[1]}</li>`).join('')
const railEls = $$('#rail li')

/* ---------- canvas ---------- */
const canvas = $('#filmCanvas')
const ctx = canvas.getContext('2d')
let W = 0
let H = 0
let filmT = 0

function resize() {
  // Cadrele au 1600 px; un canvas mai dens nu adaugă detaliu, doar cost de umplere.
  W = canvas.clientWidth
  H = canvas.clientHeight
  const dpr = Math.min(window.devicePixelRatio || 1, W > 1100 ? 1 : 1.5)
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  render(true)
}

let lastKey = ''
let dirty = true
const CUT_WIN = 0.45
function render(force = false) {
  // Desenăm doar când se schimbă cadrul (sau suntem într-un crossfade, unde contează și fracțiunea).
  // Cu amestecul între cadre, orice schimbare de poziție contează; rotunjim ca să nu redesenăm degeaba.
  const key = filmT.toFixed(3)
  if (!force && key === lastKey) return
  lastKey = key
  ctx.fillStyle = '#0b0d10'
  ctx.fillRect(0, 0, W, H)
  drawFilm(ctx, filmT, W, H, FILM_CUTS, CUT_WIN)
  warmAround(frameIndex(filmT))
}
gsap.ticker.add(() => {
  if (dirty) {
    dirty = false
    render()
  }
})

// Opacitatea fiecărui capitol în funcție de poziția din film.
function updateChapters(t) {
  CHAPTERS.forEach((c, i) => {
    const el = chapterEls[i]
    const len = c.to - c.from
    const local = (t - c.from) / len
    const fade = 0.16
    let o = 0
    if (local >= 0 && local <= 1) {
      const fin = c.hero ? 1 : Math.min(1, local / fade)
      const fout = i === CHAPTERS.length - 1 ? 1 : Math.min(1, (1 - local) / fade)
      o = Math.max(0, Math.min(fin, fout))
    }
    el.style.opacity = o
    el.style.transform = `translateY(${(1 - o) * 30}px)`
    el.classList.toggle('is-on', o > 0.01)
    railEls[i].classList.toggle('is-on', local >= 0 && local < 1)
    railEls[i].classList.toggle('is-done', local >= 1)
  })
}

/* ---------- scroll ---------- */
const lenis = new Lenis({ lerp: 0.1, smoothWheel: !reduced })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const target = a.getAttribute('href')
    if (target.length < 2) return
    e.preventDefault()
    lenis.scrollTo(target === '#top' ? 0 : target, { offset: -60 })
  }),
)

const hint = $('#hint')
ScrollTrigger.create({
  trigger: '#film',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    filmT = self.progress * FILM_SECONDS
    dirty = true
    updateChapters(filmT)
    hint.style.opacity = self.progress > 0.01 ? 0 : 1
  },
})

ScrollTrigger.create({
  start: 80,
  onUpdate: (self) => $('#nav').classList.toggle('is-solid', self.scroll() > 80),
})

/* ---------- reveal-uri ---------- */
if (!reduced) {
  gsap.from('.tape', { scaleX: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.tape', start: 'top 90%' } })
  $$('.reveal').forEach((el) =>
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }),
  )
  gsap.from('.offer', { opacity: 0, y: 30, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.offers', start: 'top 85%' } })
}

/* ---------- înainte / după ---------- */
const ba = $('#ba')
const item = BEFORE_AFTER[0]
$('.ba__before', ba).src = item.before
$('.ba__after', ba).src = item.after
$('#baLabel').textContent = item.label
$('.ba__demo', ba).hidden = !item.demo
const handle = $('.ba__handle', ba)
const setX = (pct) => {
  pct = Math.max(2, Math.min(98, pct))
  ba.style.setProperty('--x', pct + '%')
  handle.setAttribute('aria-valuenow', Math.round(pct))
}
let dragging = false
const fromEvent = (e) => {
  const rect = ba.getBoundingClientRect()
  setX(((e.clientX - rect.left) / rect.width) * 100)
}
ba.addEventListener('pointerdown', (e) => ((dragging = true), ba.setPointerCapture(e.pointerId), fromEvent(e)))
ba.addEventListener('pointermove', (e) => dragging && fromEvent(e))
ba.addEventListener('pointerup', () => (dragging = false))
handle.addEventListener('keydown', (e) => {
  const now = parseFloat(handle.getAttribute('aria-valuenow'))
  if (e.key === 'ArrowLeft') setX(now - 5)
  if (e.key === 'ArrowRight') setX(now + 5)
})
// Mică „demonstrație” când sliderul intră în ecran.
if (!reduced) {
  const o = { x: 50 }
  gsap.timeline({ scrollTrigger: { trigger: ba, start: 'top 70%' } })
    .to(o, { x: 78, duration: 0.9, ease: 'power2.inOut', onUpdate: () => setX(o.x) })
    .to(o, { x: 30, duration: 1.1, ease: 'power2.inOut', onUpdate: () => setX(o.x) })
    .to(o, { x: 50, duration: 0.8, ease: 'power2.inOut', onUpdate: () => setX(o.x) })
}

/* ---------- pornire ---------- */
window.addEventListener('resize', () => (resize(), ScrollTrigger.refresh()))
resize()
updateChapters(0)

const bar = $('#loaderBar')
let introDone = false
function intro() {
  if (introDone) return
  introDone = true
  $('#loader').classList.add('is-done')
  render(true)
  if (reduced) return
  const first = chapterEls[0]
  gsap.from($$('.line > span', first), { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'power4.out', delay: 0.25 })
  gsap.from($$('.kicker, .body, .ctas', first), { opacity: 0, y: 20, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 0.6 })
  gsap.from('.nav', { opacity: 0, y: -20, duration: 1, ease: 'power3.out', delay: 0.4 })
}

onFrames((s) => {
  bar.style.transform = `scaleX(${Math.min(1, s.loaded / Math.max(1, Math.ceil(s.count / 8)))})`
  if (s.ready) intro()
  render(true)
})
initFrames().catch(() => intro())
setTimeout(intro, 6000) // plasă de siguranță pe conexiuni lente

if (import.meta.env.DEV) window.__frames = frameState
