# Servicii Auto Premium Iași

Site cinematic de tip scrollytelling: un film de 54 s derulat pe scroll (7 capitole), apoi servicii, înainte/după, proces, recenzie, program și contact.

- Vite + GSAP ScrollTrigger + Lenis, fără framework
- Toate datele clientului și timpii capitolelor: `src/config.js`
- Filmul e o secvență de cadre WebP în `public/frames` (desktop + mobil)

```bash
npm install
npm run dev      # http://localhost:5231
npm run build
```

Regenerare cadre (necesită clipurile sursă, care nu sunt în repo): `npm run master && npm run frames`.
