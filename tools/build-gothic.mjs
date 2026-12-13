// Builds Nocturne Gothic for claude.ai: black and white ink, baroque scrollwork, a rosary, roses,
// a candelabrum, lace and reliquary frames for messages. All drawings are original.
//   themes/nocturne-gothic/theme.css      what the Atelier extension downloads and applies
//   userstyles/nocturne-gothic.user.css   the same look as a Stylus userstyle
// Run: node tools/build-gothic.mjs
import fs from 'node:fs'
import path from 'node:path'
import { uri, legacyVars, cdsVars, DARK, BOT, modes, surfaceClasses, fontRules, messageRules, composerBand, CHAT_INPUT, CODE_INPUT, bubbleVars, fontFace } from './lib/claude.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const DIR = ROOT + '/themes/nocturne-gothic/'
const VERSION = JSON.parse(fs.readFileSync(DIR + 'theme.json', 'utf8')).version

// ---------- colours ----------
// "Lace and ink": pure black and bright white, high contrast, like an inked page. No colour at all.
const C = {
  page: '#000000', ink: '#ffffff', soft: '#e2e2e2', muted: '#a8a8a8',
  silver: '#f4f4f4', silverDim: '#9a9a9a', crimson: '#5a5a5a', crimsonLit: '#d8d8d8', rose: '#ffffff',
  cardBot: '#040404', cardUser: '#0a0a0a', code: '#111111', damask: '#ffffff', flame: '#f7f3ea',
}
const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`
const g = (body, t = '') => `<g${t ? ` transform="${t}"` : ''}>${body}</g>`

// ---------- message cards (viewBox 96, cut in nine at 32; edges tile at 32) ----------
// Claude: a reliquary frame, double silver line, a scroll and a diamond in each corner.
const fleuron = `<path d="M8 4.5 L11.5 8 L8 11.5 L4.5 8Z" fill="${C.silver}"/>` +
  `<path d="M14 8 C18.5 8 21 10.5 21 14 C21 17.2 18 18.4 16 16.6 M8 14 C8 18.5 10.5 21 14 21 C17.2 21 18.4 18 16.6 16" fill="none" stroke="${C.silver}" stroke-width="1.1" stroke-linecap="round"/>` +
  `<circle cx="16.2" cy="16.2" r="1.3" fill="${C.silver}"/>`
const corners4 = art => [g(art), g(art, 'translate(96 0) scale(-1 1)'), g(art, 'translate(0 96) scale(1 -1)'), g(art, 'translate(96 96) scale(-1 -1)')].join('')
const botCard = svg(96, 96,
  `<rect x="3" y="3" width="90" height="90" fill="${C.cardBot}" fill-opacity="0.94"/>` +
  `<rect x="3" y="3" width="90" height="90" fill="none" stroke="${C.silver}" stroke-width="1.4"/>` +
  `<rect x="7.5" y="7.5" width="81" height="81" fill="none" stroke="${C.silver}" stroke-opacity="0.45" stroke-width="0.7"/>` +
  corners4(fleuron))

// The user: black lace, a scalloped silver edge with a rosette in each corner and a small cross.
const scallops = (() => {
  let d = ''
  for (let x = 8; x < 88; x += 8) d += `M${x} 7 a4 4 0 0 1 8 0 `            // top edge
  for (let x = 8; x < 88; x += 8) d += `M${x} 89 a4 4 0 0 0 8 0 `           // bottom edge
  for (let y = 8; y < 88; y += 8) d += `M7 ${y} a4 4 0 0 0 0 8 `            // left edge
  for (let y = 8; y < 88; y += 8) d += `M89 ${y} a4 4 0 0 1 0 8 `           // right edge
  return d
})()
const holes = (() => {
  let c = ''
  for (let x = 12; x < 88; x += 8) c += `<circle cx="${x}" cy="5" r="0.9"/><circle cx="${x}" cy="91" r="0.9"/>`
  for (let y = 12; y < 88; y += 8) c += `<circle cx="5" cy="${y}" r="0.9"/><circle cx="91" cy="${y}" r="0.9"/>`
  return `<g fill="${C.page}">${c}</g>`
})()
const rosette = `<circle cx="7" cy="7" r="3.6" fill="${C.silver}"/><circle cx="7" cy="7" r="1.4" fill="${C.cardUser}"/>`
const smallCross = `<path d="M84 9 V25 M79 14 H89" stroke="${C.page}" stroke-width="4" stroke-linecap="square"/>` +
  `<path d="M84 9 V25 M79 14 H89" stroke="${C.silver}" stroke-width="1.8" stroke-linecap="square"/>`
const userCard = svg(96, 96,
  `<path d="${scallops}" fill="${C.cardUser}" stroke="${C.silver}" stroke-width="1"/>` +
  `<rect x="7" y="7" width="82" height="82" fill="${C.cardUser}" fill-opacity="0.96"/>` +
  `<rect x="7" y="7" width="82" height="82" fill="none" stroke="${C.silver}" stroke-width="1.1"/>` +
  `<rect x="11" y="11" width="74" height="74" fill="none" stroke="${C.silver}" stroke-opacity="0.35" stroke-width="0.6" stroke-dasharray="2 2"/>` +
  holes + corners4(rosette) + smallCross)

// A divider for horizontal rules inside Claude's replies.
const divider = svg(240, 16,
  `<path d="M8 8 H96 M144 8 H232" stroke="${C.silverDim}" stroke-width="0.8"/>` +
  `<path d="M96 8 C104 2 112 2 116 8 C112 14 104 14 96 8Z M144 8 C136 2 128 2 124 8 C128 14 136 14 144 8Z" fill="none" stroke="${C.silver}" stroke-width="0.9"/>` +
  `<path d="M120 3 L125 8 L120 13 L115 8Z" fill="${C.silver}"/>`)

// ---------- background ----------
// Damask: one baroque motif, four C-scrolls around a diamond, at the centre and the corners of a tile.
const motif = (cx, cy) => {
  const arm = `<path d="M0 -6 C0 -24 -12 -34 -24 -28 C-34 -22 -28 -8 -18 -12 M0 -6 C0 -24 12 -34 24 -28 C34 -22 28 -8 18 -12 M0 -30 C-4 -40 4 -40 0 -50" fill="none"/>`
  return g([0, 90, 180, 270].map(a => g(arm, `rotate(${a})`)).join('') + `<path d="M0 -5 L5 0 L0 5 L-5 0Z" stroke="none" fill="currentColor"/>`, `translate(${cx} ${cy})`)
}
const damask = svg(220, 220,
  `<g stroke="${C.damask}" stroke-opacity="0.075" stroke-width="1.3" color="${C.damask}" fill-opacity="0.075">` +
  [[110, 110], [0, 0], [220, 0], [0, 220], [220, 220]].map(([x, y]) => motif(x, y)).join('') +
  `<path d="M55 157 V173 M50 162 H60 M165 47 V63 M160 52 H170" stroke-width="1.1"/></g>`)

// Corner scrollwork, drawn once for the top-left and mirrored.
const scroll =
  `<path d="M14 190 C14 120 14 76 30 50 C44 28 74 14 120 14 C150 14 170 14 190 14" fill="none" stroke="${C.silver}" stroke-width="2.2"/>` +
  `<path d="M26 200 C26 132 28 92 42 66 C56 42 84 26 130 26 C156 26 172 26 184 26" fill="none" stroke="${C.silverDim}" stroke-width="0.9"/>` +
  `<path d="M30 50 C22 64 34 76 46 68 C58 60 52 44 40 44 C31 44 28 53 34 58" fill="none" stroke="${C.silver}" stroke-width="1.8"/>` +
  `<path d="M62 30 C72 20 90 20 100 30 C88 36 74 37 62 30Z M30 62 C20 72 20 90 30 100 C36 88 37 74 30 62Z" fill="${C.silverDim}" fill-opacity="0.55" stroke="${C.silver}" stroke-width="0.9"/>` +
  `<path d="M104 30 C112 26 120 28 124 34 C116 36 110 35 104 30Z M30 104 C26 112 28 120 34 124 C36 116 35 110 30 104Z" fill="none" stroke="${C.silver}" stroke-width="0.8"/>` +
  `<g fill="${C.silver}"><circle cx="140" cy="20" r="2"/><circle cx="152" cy="20" r="2"/><circle cx="164" cy="20" r="2"/><circle cx="20" cy="140" r="2"/><circle cx="20" cy="152" r="2"/><circle cx="20" cy="164" r="2"/>` +
  `<circle cx="196" cy="14" r="3.4"/><circle cx="203" cy="9" r="2.2"/><circle cx="203" cy="19" r="2.2"/><circle cx="14" cy="196" r="3.4"/><circle cx="9" cy="203" r="2.2"/><circle cx="19" cy="203" r="2.2"/></g>` +
  ''
// A cross with rays where the scrolls meet (top corners only: the bottom ones hold roses and candles).
const rayCross =
  `<g stroke="${C.silver}" stroke-linecap="round"><path d="M70 54 V92 M58 66 H82" stroke-width="3"/>` +
  `<path d="M70 44 V49 M70 97 V102 M48 66 H53 M87 66 H92 M55 51 L58 54 M85 51 L82 54 M55 81 L58 78 M85 81 L82 78" stroke-width="1" stroke-opacity="0.7"/></g>`

// A rosary hanging from the top-right corner: beads along a curve, a medal and a cross.
const rosary = (() => {
  const pts = []
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, x = (1 - t) ** 2 * 236 + 2 * (1 - t) * t * 270 + t * t * 214, y = (1 - t) ** 2 * 24 + 2 * (1 - t) * t * 150 + t * t * 198
    pts.push([x, y])
  }
  const chain = `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${C.silverDim}" stroke-width="0.7"/>`
  const beads = pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 11 === 0 ? 4.4 : 3}" fill="${C.silver}"/><circle cx="${(x - 0.9).toFixed(1)}" cy="${(y - 0.9).toFixed(1)}" r="0.9" fill="#fff" fill-opacity="0.7"/>`).join('')
  const [ex, ey] = pts[pts.length - 1]
  const medal = `<ellipse cx="${ex}" cy="${ey + 9}" rx="5" ry="6.5" fill="none" stroke="${C.silver}" stroke-width="1.4"/>`
  const cx = ex, cy = ey + 16
  const cross = `<path d="M${cx} ${cy} V${cy + 40} M${cx - 13} ${cy + 12} H${cx + 13}" stroke="${C.silver}" stroke-width="4" stroke-linecap="butt"/>` +
    `<g fill="${C.silver}"><circle cx="${cx}" cy="${cy + 42}" r="3"/><circle cx="${cx - 14}" cy="${cy + 12}" r="3"/><circle cx="${cx + 14}" cy="${cy + 12}" r="3"/></g>` +
    `<circle cx="${cx}" cy="${cy + 12}" r="2.2" fill="${C.crimson}"/>`
  return chain + beads + medal + cross
})()

// Roses for the bottom-left: one bright, one dim, leaves and a thorned stem.
const roseHead = (x, y, r, fill, line) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>` +
  `<path d="M${x} ${y} m-${r * 0.22} 0 a${r * 0.22} ${r * 0.22} 0 1 1 ${r * 0.44} 0 a${r * 0.44} ${r * 0.44} 0 1 1 -${r * 0.88} 0 a${r * 0.66} ${r * 0.66} 0 1 1 ${r * 1.32} 0 a${r * 0.88} ${r * 0.88} 0 1 1 -${r * 1.76} 0" fill="none" stroke="${line}" stroke-width="${(r / 11).toFixed(2)}" stroke-linecap="round"/>`
const leaf = t => `<path d="M0 0 C8 -10 24 -10 32 0 C24 10 8 10 0 0Z M2 0 H28" fill="#141414" stroke="${C.silverDim}" stroke-width="0.9" transform="${t}"/>`
const roses =
  `<path d="M60 296 C70 270 82 246 92 222 M118 296 C124 280 128 266 134 254" fill="none" stroke="${C.silverDim}" stroke-width="1.6"/>` +
  `<path d="M74 262 l-6 -3 M84 240 l6 -1 M126 272 l5 -3" stroke="${C.silverDim}" stroke-width="1.2"/>` +
  leaf('translate(76 258) rotate(-150)') + leaf('translate(88 236) rotate(-20)') + leaf('translate(128 270) rotate(-35) scale(0.8)') +
  roseHead(96, 206, 22, '#1a1a1a', C.silver) + roseHead(138, 244, 14, '#0c0c0c', C.silverDim)

// A three-armed candelabrum for the bottom-right, flames flickering.
const candelabrum = (() => {
  const flame = (x, y, d) => `<path class="f" style="animation-delay:${d}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 16} C${x + 5} ${y - 8} ${x + 5} ${y - 2} ${x} ${y} C${x - 5} ${y - 2} ${x - 5} ${y - 8} ${x} ${y - 16}Z" fill="${C.flame}"/>` +
    `<ellipse cx="${x}" cy="${y - 7}" rx="14" ry="16" fill="${C.flame}" fill-opacity="0.07"/>`
  const candle = (x, top) => `<rect x="${x - 4.5}" y="${top}" width="9" height="${226 - top}" fill="#e9e4da"/><path d="M${x - 4.5} ${top + 6} q3 6 0 12" stroke="#c9c2b4" stroke-width="1.2" fill="none"/>`
  return `<style>.f{animation:fl 2.4s ease-in-out infinite alternate}@keyframes fl{0%{transform:scale(1,1);opacity:.95}40%{transform:scale(.92,1.08);opacity:1}100%{transform:scale(1.05,.94);opacity:.85}}</style>` +
    candle(230, 176) + candle(202, 194) + candle(258, 194) +
    `<path d="M196 228 H264 M202 228 C202 246 216 250 230 250 C244 250 258 246 258 228 M230 228 V282 M212 290 C218 280 242 280 248 290 Z" fill="none" stroke="${C.silver}" stroke-width="2.6"/>` +
    `<path d="M196 224 H210 M223 224 H237 M251 224 H265" stroke="${C.silver}" stroke-width="3.4"/>` +
    flame(230, 176, 0) + flame(202, 194, 0.7) + flame(258, 194, 1.4)
})()

// A butterfly that drifts in the top-left.
const butterfly = `<style>.b{animation:bf 7s ease-in-out infinite alternate;transform-origin:150px 150px}.w{animation:wg .9s ease-in-out infinite alternate;transform-origin:150px 150px}` +
  `@keyframes bf{to{transform:translate(10px,-8px) rotate(6deg)}}@keyframes wg{to{transform:scaleX(.7)}}</style>` +
  `<g class="b"><g class="w"><path d="M150 150 C134 128 112 130 116 146 C119 158 136 158 150 152 C138 162 130 176 140 180 C150 182 152 166 150 152Z M150 150 C166 128 188 130 184 146 C181 158 164 158 150 152 C162 162 170 176 160 180 C150 182 148 166 150 152Z" fill="#1c1b21" stroke="${C.silver}" stroke-width="1.2"/>` +
  `<circle cx="128" cy="144" r="3" fill="none" stroke="${C.silver}" stroke-width="0.8"/><circle cx="172" cy="144" r="3" fill="none" stroke="${C.silver}" stroke-width="0.8"/></g>` +
  `<path d="M150 146 V170 M150 146 C146 138 142 136 140 134 M150 146 C154 138 158 136 160 134" stroke="${C.silver}" stroke-width="1.2" fill="none"/></g>`

const CORNER = 300
const cornerTL = svg(CORNER, CORNER, scroll + rayCross + g(butterfly, 'translate(0 40) scale(0.6) translate(80 0)'))
const cornerTR = svg(CORNER, CORNER, g(scroll + rayCross, `translate(${CORNER} 0) scale(-1 1)`) + rosary)
const cornerBL = svg(CORNER, CORNER, g(scroll, `translate(0 ${CORNER}) scale(1 -1)`) + roses)
const cornerBR = svg(CORNER, CORNER, g(scroll, `translate(${CORNER} ${CORNER}) scale(-1 -1)`) + g(candelabrum, 'translate(-46 -6)'))

// ---------- palette ----------
const LEGACY = {
  'bg-000': ['#141414'], 'bg-100': ['#000000', 0.6], 'bg-200': ['#050505', 0.82], 'bg-300': ['#181818'], 'bg-400': ['#202020'], 'bg-500': ['#2a2a2a'],
  'text-000': ['#ffffff'], 'text-100': ['#ffffff'], 'text-200': ['#e2e2e2'], 'text-300': ['#bdbdbd'], 'text-400': ['#9a9a9a'], 'text-500': ['#7a7a7a'],
  'accent-brand': ['#f4f4f4'], 'accent-main-000': ['#ffffff'], 'accent-main-100': ['#e2e2e2'], 'accent-main-200': ['#bdbdbd'], 'accent-main-900': ['#1a1a1a'],
  'accent-secondary-000': ['#ffffff'], 'accent-secondary-100': ['#d0d0d0'], 'accent-secondary-200': ['#a8a8a8'], 'accent-secondary-900': ['#1a1a1a'],
  'accent-pro-000': ['#ffffff'], 'accent-pro-100': ['#d0d0d0'], 'accent-pro-200': ['#a8a8a8'], 'accent-pro-900': ['#1a1a1a'],
  'border-100': ['#e2e2e2'], 'border-200': ['#c4c4c4'], 'border-300': ['#9a9a9a'], 'border-400': ['#707070'],
  'oncolor-100': ['#000000'], 'oncolor-200': ['#111111'], 'oncolor-300': ['#222222'],
  'danger-000': ['#ff8a9c'], 'danger-100': ['#d94a62'], 'danger-200': ['#b3263d'], 'danger-900': ['#2a0c12'],
}
const CDS = {
  'surface-0': 'rgb(0 0 0 / 0.86)', 'surface-1': 'rgb(0 0 0 / 0.32)', 'surface-2': '#0e0e0e', 'surface-3': '#131313',
  'page-bg': 'rgb(0 0 0 / 0.35)', 'surface-panel': 'rgb(8 8 8 / 0.96)', 'surface-popover': '#0e0e0e', 'surface-primary': '#0e0e0e',
  'bg-neutral': 'rgb(255 255 255 / 0.07)', 'bg-accent': 'rgb(255 255 255 / 0.14)', 'bg-danger': 'rgb(194 58 82 / 0.18)', 'bg-success': 'rgb(120 170 130 / 0.14)', 'bg-warning': 'rgb(210 170 90 / 0.14)',
  'text-primary': C.ink, 'text-secondary': C.soft, 'text-muted': C.muted, 'text-accent': C.rose, 'text-danger': '#ff8a9c', 'text-success': '#9fd0a9', 'text-warning': '#e6c47a',
  'border': 'rgb(255 255 255 / 0.18)', 'border-strong': 'rgb(255 255 255 / 0.34)', 'border-stronger': 'rgb(255 255 255 / 0.55)',
  'border-accent': '#f4f4f4', 'border-danger': '#c23a52', 'border-success': '#6fae7d', 'border-warning': '#caa55a',
}
const SERIF = `"EB Garamond", "Cormorant Garamond", Garamond, "Times New Roman", serif`
const GOTHIC = `"UnifrakturMaguntia", "Old English Text MT", "EB Garamond", serif`

// Gothic is a night theme: the same palette whatever mode claude.ai is in.
const modeBlock = sel => `
  ${sel} {
${legacyVars(LEGACY)}
${cdsVars(CDS)}
    --font-sans: ${SERIF} !important;
    --font-ui: ${SERIF} !important;
    --font-serif: ${SERIF} !important;
${bubbleVars(C.cardUser, C.ink)}
    --noct-user: ${uri(userCard)};
    --noct-bot: ${uri(botCard)};
    --noct-ink: ${C.ink};
    --noct-accent: ${C.ink};
    --noct-link: #ffffff;
    --noct-code: ${C.code};
    color-scheme: dark;
  }`

const body = `
  /* ---------- Palette: SITE SELECTORS (claude.ai colour variables, old and CDS) ---------- */
${modes(modeBlock)}

  /* ---------- Surfaces by class: SITE SELECTORS (CDS utility classes) ---------- */
${surfaceClasses()}

  /* ---------- Background: damask, vignette, scrollwork corners and a double frame ---------- */
  html {
    background: ${C.page} !important;
    --noct-corner: clamp(170px, 28vmin, 300px);
  }
  body {
    background-color: transparent !important;
  }
  body::before {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background:
      ${uri(cornerTL)} left top / var(--noct-corner) no-repeat,
      ${uri(cornerTR)} right top / var(--noct-corner) no-repeat,
      ${uri(cornerBL)} left bottom / var(--noct-corner) no-repeat,
      ${uri(cornerBR)} right bottom / var(--noct-corner) no-repeat,
      radial-gradient(ellipse at 50% 45%, transparent 35%, rgb(0 0 0 / 0.7) 100%),
      ${uri(damask)} center / 220px repeat,
      ${C.page};
  }
  body::after {
    content: "";
    position: fixed;
    inset: 9px;
    z-index: -1;
    pointer-events: none;
    border: 1px solid rgb(255 255 255 / 0.34);
    outline: 1px solid rgb(255 255 255 / 0.16);
    outline-offset: -6px;
  }
  @media (max-width: 600px) {
    body::after { inset: 5px; }
  }

  /* ---------- Serif text, blackletter headings ---------- */
${fontRules(SERIF, '0.005em')}
  body {
    font-size-adjust: 0.46;
  }
  code, pre, kbd, samp, pre *, code *, .font-mono {
    font-size-adjust: none;
  }

  /* ---------- Messages: lace for you, a reliquary frame for Claude: SITE SELECTORS ---------- */
${messageRules('noct', { userPad: '18px 22px 15px', botPad: '22px 24px 16px', userShadow: 'rgb(0 0 0 / 0.75)', botShadow: 'rgb(0 0 0 / 0.75)', headingWeight: 400, headingExtra: `\n    font-family: ${GOTHIC} !important;\n    letter-spacing: 0.02em !important;\n    font-size-adjust: none !important;`, codeRadius: '2px' })}
  :is(${BOT}) :is(strong, b) {
    color: #f6f3ee !important;
    font-weight: 700 !important;
  }
  :is(${BOT}) a {
    text-decoration-color: ${C.crimsonLit} !important;
  }
  :is(${BOT}) hr {
    border: 0 !important;
    height: 16px !important;
    background: ${uri(divider)} center / 240px 16px no-repeat !important;
  }
  :is(${BOT}) pre {
    border: 1px solid rgb(255 255 255 / 0.2) !important;
  }
  :is(${BOT}) blockquote {
    border-left: 2px solid ${C.crimson} !important;
  }

  /* ---------- claude.ai/code: no frame without text: SITE SELECTORS ----------
     There every step of a reply is its own message: tool rows ("Ran 6 commands") keep a fine
     line, and a step with nothing in it yet draws nothing. */
  :is(${BOT}):not(:has(p, li, pre, table, blockquote, h1, h2, h3, h4, h5, h6)) {
    border: 0 !important;
    border-image: none !important;
    border-left: 1px solid rgb(255 255 255 / 0.28) !important;
    padding: 0 0 0 14px !important;
    filter: none !important;
    background: none !important;
  }
  :is(${BOT}):not(:has(p, li, pre, table, blockquote, h1, h2, h3, h4, h5, h6)):not(:has(button, a, svg, img, [role="button"])) {
    border-left: 0 !important;
  }

  /* ---------- The band under the message box (chat and claude.ai/code): SITE SELECTORS ---------- */
${composerBand(C.page, CHAT_INPUT + ', ' + CODE_INPUT)}
  fieldset[data-perf-region="composer"] {
    background: linear-gradient(to bottom, transparent, ${C.page} 22px) !important;
  }

  /* ---------- Sharper corners ---------- */
  .rounded-lg { border-radius: 4px !important; }
  .rounded-xl { border-radius: 6px !important; }
  .rounded-2xl { border-radius: 8px !important; }
  .rounded-3xl { border-radius: 10px !important; }

  /* ---------- Details ---------- */
  ::selection { background: #ffffff; color: #000; }
  html { scrollbar-color: #4a4a4a transparent; }
  ${DARK} { scrollbar-color: #4a4a4a transparent; }
`

const NOTE = `/*
 * Fonts: EB Garamond (Copyright 2017 The EB Garamond Project Authors) and UnifrakturMaguntia
 * (Copyright 2010 j. 'mach' wust, 2009 Peter Wiegel), under the SIL Open Font License 1.1
 * (themes/nocturne-gothic/fonts/). Latin subsets.
 *
 * claude.ai's class and variable names change over time: the sections marked
 * "SITE SELECTORS" come from tools/lib/claude.mjs, shared by every theme.
 * Generated by tools/build-gothic.mjs: edit that, not this file.
 */`

const themeCss = `/* Nocturne Gothic ${VERSION} for claude.ai */\n${NOTE}\n${body.replace(/\n {2}/g, '\n').trim()}\n`
fs.writeFileSync(DIR + 'theme.css', themeCss)

const F = DIR + 'fonts/'
const userCss = `/* ==UserStyle==
@name         Nocturne Gothic for Claude
@namespace    github.com/lochcompile/claude-atelier-mods
@version      ${VERSION}
@description  Gothic theme for claude.ai in black and white ink: damask, baroque scrollwork, a rosary, roses, a candelabrum, lace and reliquary frames, and blackletter headings.
@author       lochcompile
@homepageURL  https://github.com/lochcompile/claude-atelier-mods
@supportURL   https://github.com/lochcompile/claude-atelier-mods/issues
@updateURL    https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/userstyles/nocturne-gothic.user.css
==/UserStyle== */

${NOTE}

@-moz-document domain("claude.ai") {

${fontFace('EB Garamond', 500, F + 'eb-garamond-500.woff2', fs)}

${fontFace('EB Garamond', 700, F + 'eb-garamond-700.woff2', fs)}

${fontFace('UnifrakturMaguntia', 400, F + 'unifrakturmaguntia-400.woff2', fs)}
${body}}
`
fs.writeFileSync(ROOT + '/userstyles/nocturne-gothic.user.css', userCss)
console.log('theme.css', Buffer.byteLength(themeCss), 'user.css', Buffer.byteLength(userCss))
