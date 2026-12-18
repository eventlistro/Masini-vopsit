// Toate datele clientului într-un singur loc.
// Sursa: pagina de Facebook, TikTok și mesajul clientului (18 dec 2026).

export const BRAND = {
  name: 'Servicii Auto Premium',
  city: 'Iași',
  phone: '0756 834 834',
  phoneHref: 'tel:+40756834834',
  whatsapp: 'https://wa.me/40756834834?text=' + encodeURIComponent('Bună ziua! Aș dori o constatare pentru mașina mea.'),
  address: 'Șos. Manta Roșie 14, Iași',
  geo: { lat: 47.1345306, lng: 27.594033 },
  mapsDirections: 'https://www.google.com/maps/dir/?api=1&destination=47.1345306,27.594033',
  facebook: 'https://www.facebook.com/share/1CQGyHJbhJ/',
  tiktok: 'https://www.tiktok.com/@servicii.auto.iasi',
  years: 20,
}

// 0 = duminică. Intervale [start, end] în ore zecimale; pauza de masă 13–14 în cursul săptămânii.
export const HOURS = {
  1: [[8.5, 13], [14, 17]],
  2: [[8.5, 13], [14, 17]],
  3: [[8.5, 13], [14, 17]],
  4: [[8.5, 13], [14, 17]],
  5: [[8.5, 13], [14, 17]],
  6: [[8.5, 12]],
  0: [],
}

export const HOURS_TEXT = [
  ['Luni – Vineri', '8:30 – 17:00'],
  ['Pauză de masă', '13:00 – 14:00'],
  ['Sâmbătă', '8:30 – 12:00'],
  ['Duminică', 'Închis'],
]

export const SERVICES = [
  { n: '01', t: 'Tinichigerie', d: 'Îndreptăm tabla lovită până la linia din fabrică. Montaj și demontaj inclus.' },
  { n: '02', t: 'Vopsitorie', d: 'Vopsire pe element sau totală, în cabină profesională, cu potrivire exactă a nuanței.' },
  { n: '03', t: 'Schimbare de culoare', d: 'Mașina ta, în culoarea pe care o vrei. Lucrată complet, nu doar la suprafață.' },
  { n: '04', t: 'Polish & lustruire', d: 'Eliminăm zgârieturile fine și redăm luciul de oglindă. Polish faruri + triple cadou la orice lucrare.' },
  { n: '05', t: 'Mecanică', d: 'Diagnoză 100% gratuită și reparații mecanice, în același loc.' },
  { n: '06', t: 'Restaurare caroserie', d: 'Rugină, praguri, aripi. Readucem caroseria la viață, pas cu pas.' },
]

export const STEPS = [
  { t: 'Ne suni sau ne scrii', d: 'Pe telefon sau WhatsApp. Stabilim împreună ziua în care treci pe la noi.' },
  { t: 'Constatare gratuită', d: 'Ne uităm la mașină la fața locului și îți spunem exact ce se poate face și cât costă.' },
  { t: 'Primești mașină la schimb', d: 'Cât timp lucrăm noi, tu rămâi pe roți. Fără nicio obligație.' },
  { t: 'Ridici mașina', d: 'Ca din fabrică. Îți arătăm lucrarea înainte să pleci.' },
]

// TODO client: confirmare că putem publica recenzia cu numele.
export const REVIEWS = [
  {
    q: 'Am dus mașina aceasta la acești oameni minunați, era lovită peste tot, iar după o săptămână mi-am luat mașina nouă ca din fabrică! Nu îmi venea să cred ce iese de pe mâna lor!',
    a: 'George M.',
    s: 'recenzie pe Facebook',
  },
]

// TODO client: înlocuim cu poze reale înainte/după (originalele de pe telefon, fără text peste).
// Până atunci, sliderul folosește cadre din film și afișează clar eticheta „Imagine demonstrativă”.
export const BEFORE_AFTER = [
  { before: '/img/K1.jpg', after: '/img/K6.jpg', label: 'Portieră spate · tinichigerie + vopsire', demo: true },
]

// Capitolele filmului: [început, sfârșit] în secunde din _source/master.mp4.
// Clipul 06 e tăiat cu 2,64 s la început (vezi scripts/build-master.sh).
export const FILM_SECONDS = 53.92
export const CHAPTERS = [
  { id: 'impact', from: 0, to: 8.08, kicker: '01 · Impactul', title: 'Orice lovitură<br>are o ieșire.', body: 'Vopsitorie, tinichigerie și mecanică în Iași. De peste 20 de ani.', hero: true },
  { id: 'constatare', from: 8.08, to: 16.16, kicker: '02 · Constatarea', title: 'Mai întâi,<br>ne uităm atent.', body: 'Constatare 100% gratuită pentru tinichigerie-vopsitorie. Diagnoză 100% gratuită pentru mecanică.' },
  { id: 'tinichigerie', from: 16.16, to: 24.24, kicker: '03 · Tinichigeria', title: 'Tabla revine<br>la linia ei.', body: '', stats: true },
  { id: 'pregatire', from: 24.24, to: 32.32, kicker: '04 · Pregătirea', title: 'Partea pe care<br>n-o vezi.', body: 'Grund, mascare, protecție. Aici se decide dacă vopseaua ține 10 ani sau 10 luni.' },
  { id: 'vopsire', from: 32.32, to: 40.4, kicker: '05 · Vopsirea', title: 'Culoarea,<br>strat cu strat.', body: 'Vopsire pe element, vopsire totală sau schimbare completă de culoare, în cabină profesională.' },
  { id: 'polish', from: 40.4, to: 45.84, kicker: '06 · Polish', title: 'Ca din fabrică.<br>La propriu.', body: 'Lustruire până la oglindă. Polish faruri + triple cadou la fiecare lucrare.' },
  { id: 'livrare', from: 45.84, to: 53.92, kicker: '07 · Livrarea', title: 'Tu rămâi<br>pe roți.', body: 'Primești mașină la schimb pe toată durata lucrării.' },
]

// Momente din film cu săritură de imagine: le netezim cu crossfade în canvas.
export const FILM_CUTS = [12.0, 22.4, 40.4]
