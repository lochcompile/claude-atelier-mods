// Builds the Pastel Theme for claude.ai from the mod's own scene and keycap art:
//   themes/pastel-theme/theme.css      what the Atelier extension downloads and applies
//   userstyles/pastel-theme.user.css   the same look as a Stylus userstyle
// Run: node tools/build-pastel.mjs
import fs from 'node:fs'
import path from 'node:path'
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const H = ROOT + '/plugins/pastel-theme/hooks/'
const FONTS = ROOT + '/themes/pastel-theme/fonts/'
const VERSION = JSON.parse(fs.readFileSync(ROOT + '/themes/pastel-theme/theme.json', 'utf8')).version
const ev = f => { const s = fs.readFileSync(H + f, 'utf8').replace(/ as const/g, '').replace(/export const (\w+) = /g, 'out.$1 = '); const out = {}; new Function('out', s)(out); return out }
const { SCENE } = ev('scene.ts'); const { BODY, STITCH, ORNAMENTS } = ev('keycap.ts')

// The scene with its mode baked in: background images follow the page's own mode, not the device's.
const DM = '@media (prefers-color-scheme: dark){'
const at = SCENE.indexOf(DM); let depth = 0, end = at + DM.length - 1
for (let i = end; i < SCENE.length; i++) { if (SCENE[i] === '{') depth++; if (SCENE[i] === '}') { depth--; if (depth === 0) { end = i; break } } }
const darkRules = SCENE.slice(at + DM.length, end)
const lightScene = SCENE.slice(0, at) + SCENE.slice(end + 1)
const darkScene = SCENE.slice(0, at) + darkRules + SCENE.slice(end + 1)
const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}")`

const keycap = (body, border, stitch, orn, ornC) => uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><path d="${BODY}" fill="${body}"/><path d="${BODY}" fill="none" stroke="${border}" stroke-width="2"/>` +
  `<path d="${STITCH}" fill="none" stroke="${stitch}" stroke-width="1.6" stroke-linecap="round"/>` +
  `<path d="${orn}" fill="${ornC}"/><path d="${orn}" fill="none" stroke="${border}" stroke-width="1.2" stroke-linejoin="round"/></svg>`)

// Hex to the "H S% L%" triplets claude.ai keeps in its color variables.
const hsl = (hex, alpha) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  let h = 0, s = 0
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360 }
  const t = `${h.toFixed(1)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`
  return alpha === undefined ? t : `${t} / ${alpha}`
}
const P = {
  light: {
    'bg-000': ['#fffbfd'], 'bg-100': ['#fdeef4', 0.62], 'bg-200': ['#fbe6ef', 0.8], 'bg-300': ['#f8dbe8'], 'bg-400': ['#f3cddd'], 'bg-500': ['#ecbcd1'],
    'text-000': ['#2a1723'], 'text-100': ['#3a2231'], 'text-200': ['#5c3d50'], 'text-300': ['#76566a'], 'text-400': ['#8f7183'], 'text-500': ['#a98d9e'],
    'accent-brand': ['#e0609a'], 'accent-main-000': ['#c2306f'], 'accent-main-100': ['#d94a8a'], 'accent-main-200': ['#e0609a'], 'accent-main-900': ['#fde3ee'],
    'accent-secondary-000': ['#7b4fc0'], 'accent-secondary-100': ['#9a6bd1'], 'accent-secondary-200': ['#b48ae0'], 'accent-secondary-900': ['#efe6fb'],
    'accent-pro-000': ['#7b4fc0'], 'accent-pro-100': ['#9a6bd1'], 'accent-pro-200': ['#b48ae0'], 'accent-pro-900': ['#efe6fb'],
    'border-100': ['#c88aa6'], 'border-200': ['#d39ab4'], 'border-300': ['#b07a95'], 'border-400': ['#9e6a85'],
    'oncolor-100': ['#ffffff'], 'oncolor-200': ['#fff3f8'], 'oncolor-300': ['#ffe3ef'],
    'danger-000': ['#b3243f'], 'danger-100': ['#d23c5a'], 'danger-200': ['#e0607a'], 'danger-900': ['#fde3e8'],
  },
  dark: {
    'bg-000': ['#36263a'], 'bg-100': ['#1e1420', 0.66], 'bg-200': ['#271b2a', 0.84], 'bg-300': ['#302234'], 'bg-400': ['#3a2a3e'], 'bg-500': ['#46334a'],
    'text-000': ['#fff3f9'], 'text-100': ['#fbe9f3'], 'text-200': ['#e4cadb'], 'text-300': ['#c0a3b7'], 'text-400': ['#a68a9d'], 'text-500': ['#8c7285'],
    'accent-brand': ['#ec7dad'], 'accent-main-000': ['#f59cc4'], 'accent-main-100': ['#ec7dad'], 'accent-main-200': ['#e0609a'], 'accent-main-900': ['#3d1f33'],
    'accent-secondary-000': ['#cdb6ff'], 'accent-secondary-100': ['#b996f2'], 'accent-secondary-200': ['#9a6bd1'], 'accent-secondary-900': ['#2c2240'],
    'accent-pro-000': ['#cdb6ff'], 'accent-pro-100': ['#b996f2'], 'accent-pro-200': ['#9a6bd1'], 'accent-pro-900': ['#2c2240'],
    'border-100': ['#e8a3c3'], 'border-200': ['#d58fb1'], 'border-300': ['#b9819f'], 'border-400': ['#a0728b'],
    'oncolor-100': ['#ffffff'], 'oncolor-200': ['#fff3f8'], 'oncolor-300': ['#ffe3ef'],
    'danger-000': ['#ff9aae'], 'danger-100': ['#f07890'], 'danger-200': ['#d23c5a'], 'danger-900': ['#3d1a24'],
  },
}
const vars = mode => Object.entries(P[mode]).map(([k, [hex, a]]) => `    --${k}: ${hsl(hex, a)} !important;`).join('\n')
const K = {
  light: { user: keycap('#fffbfd', '#e9a3c2', '#f6c9dc', ORNAMENTS.bowL, '#e0609a'), bot: keycap('#ffffff', '#d7b8e8', '#e6d6f4', ORNAMENTS.heart, '#e0609a'), ink: '#3a2231', accent: '#c2306f', link: '#9a6bd1', code: '#f8e4ee', veil: 'rgb(253 238 244 / 0.45)', veilTall: 'rgb(253 238 244 / 0.62)' },
  dark: { user: keycap('#4a2442', '#d06a9c', '#6e3a62', ORNAMENTS.bowL, '#ec7dad'), bot: keycap('#302234', '#a86a8e', '#52364f', ORNAMENTS.heart, '#ec7dad'), ink: '#fbe9f3', accent: '#f59cc4', link: '#cdb6ff', code: '#46334a', veil: 'rgb(30 20 32 / 0.40)', veilTall: 'rgb(30 20 32 / 0.58)' },
}
const b64 = f => fs.readFileSync(f).toString('base64')
const face = (w, f, url) => `@font-face {
  font-family: "Pastel Rounded";
  font-style: normal;
  font-weight: ${w};
  font-display: swap;
  src: url(data:font/woff2;base64,${b64(f)}) format("woff2"),
       url(${url}) format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}`
const FONT = `"Pastel Rounded", "M PLUS Rounded 1c", "Nunito", "Quicksand", "Varela Round", ui-rounded, "SF Pro Rounded", system-ui, sans-serif`
const MONO = `ui-monospace, "SFMono-Regular", "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace`

// claude.ai's newer design system ("CDS", html.cds-root) paints with full colours, not triplets.
// Page surfaces stay see-through so the scene shows; cards, menus and the composer stay solid.
const CDS = {
  light: {
    'surface-0': 'rgb(251 230 239 / 0.82)', 'surface-1': 'rgb(253 238 244 / 0.55)', 'surface-2': '#fffafc', 'surface-3': '#fff4f9',
    'page-bg': 'rgb(253 238 244 / 0.35)', 'surface-panel': 'rgb(253 238 244 / 0.94)', 'surface-popover': '#fffafc', 'surface-primary': '#fffafc',
    'bg-neutral': 'rgb(224 96 154 / 0.08)', 'bg-accent': 'rgb(224 96 154 / 0.14)', 'bg-danger': 'rgb(210 60 90 / 0.12)', 'bg-success': 'rgb(79 154 107 / 0.14)', 'bg-warning': 'rgb(217 133 59 / 0.14)',
    'text-primary': '#3a2231', 'text-secondary': '#5c3d50', 'text-muted': '#8f7183', 'text-accent': '#c2306f', 'text-danger': '#b3243f', 'text-success': '#2f7a4f', 'text-warning': '#a35a1a',
    'border': 'rgb(200 138 166 / 0.30)', 'border-strong': 'rgb(200 138 166 / 0.55)', 'border-stronger': 'rgb(176 122 149 / 0.75)',
    'border-accent': '#e0609a', 'border-danger': '#d23c5a', 'border-success': '#4f9a6b', 'border-warning': '#d9853b',
  },
  dark: {
    'surface-0': 'rgb(24 15 26 / 0.82)', 'surface-1': 'rgb(30 20 32 / 0.58)', 'surface-2': '#302234', 'surface-3': '#36273a',
    'page-bg': 'rgb(30 20 32 / 0.40)', 'surface-panel': 'rgb(39 27 42 / 0.95)', 'surface-popover': '#302234', 'surface-primary': '#302234',
    'bg-neutral': 'rgb(236 125 173 / 0.10)', 'bg-accent': 'rgb(236 125 173 / 0.18)', 'bg-danger': 'rgb(240 120 144 / 0.16)', 'bg-success': 'rgb(143 211 166 / 0.14)', 'bg-warning': 'rgb(243 178 122 / 0.14)',
    'text-primary': '#fbe9f3', 'text-secondary': '#e4cadb', 'text-muted': '#c0a3b7', 'text-accent': '#f59cc4', 'text-danger': '#ff9aae', 'text-success': '#8fd3a6', 'text-warning': '#f3b27a',
    'border': 'rgb(232 163 195 / 0.22)', 'border-strong': 'rgb(232 163 195 / 0.40)', 'border-stronger': 'rgb(232 163 195 / 0.60)',
    'border-accent': '#ec7dad', 'border-danger': '#f07890', 'border-success': '#8fd3a6', 'border-warning': '#f3b27a',
  },
}
// Each CDS colour goes by two names: --surface-1 and --cds-surface-1 (page-bg only as --cds-page-bg).
const cdsVars = mode => Object.entries(CDS[mode]).flatMap(([k, v]) =>
  (k === 'page-bg' ? [`--cds-${k}`] : [`--${k}`, `--cds-${k}`]).map(n => `    ${n}: ${v} !important;`)).join('\n')

const FONT_VAR = `    --font-sans: ${FONT} !important;\n    --font-ui: ${FONT} !important;`
const DARK = ':root:is([data-mode="dark"], [data-theme="dark"], .dark, [data-color-mode="dark"], :has(> body:is(.dark, [data-mode="dark"], [data-theme="dark"])))'
const AUTO = ':root:not([data-mode="light"], [data-theme="light"], .light):is([data-mode="auto"], [data-mode="system"], :not([data-mode]))'
const modeBlock = (sel, m) => `
  ${sel} {
${vars(m)}
${cdsVars(m)}
${FONT_VAR}
    --pastel-page: ${m === 'light' ? '#fdeef4' : '#1e1420'};
    --pastel-scene: ${m === 'light' ? 'var(--pastel-scene-light)' : 'var(--pastel-scene-dark)'};
    --pastel-user: ${K[m].user};
    --pastel-bot: ${K[m].bot};
    --pastel-ink: ${K[m].ink};
    --pastel-accent: ${K[m].accent};
    --pastel-link: ${K[m].link};
    --pastel-code: ${K[m].code};
    --cds-bg-user-message: ${m === 'light' ? '#fffbfd' : '#4a2442'} !important;
    --cds-bg-user-message-personal: ${m === 'light' ? '#fffbfd' : '#4a2442'} !important;
    --cds-text-user-message-personal: ${K[m].ink} !important;
    --pastel-veil: ${K[m].veil};
    --pastel-veil-tall: ${K[m].veilTall};
    color-scheme: ${m};
  }`

// How claude.ai marks messages. The user's: the old test id, or the newer feed bubble, which is
// painted with bg-[var(--cds-bg-user-message…)]. Claude's: test id, CDS attribute, old classes.
const USER = '[data-testid="user-message"], [class*="--cds-bg-user-message"]'
const BOT = '[data-testid="assistant-message"], [data-cds="AssistantMessage"], .font-claude-message, .font-claude-response'

// The look itself, shared by the extension and the userstyle. Fonts come separately.
const body = `
  /* ---------- Background scenes (light and dark) ---------- */
  html {
    --pastel-scene-light: ${uri(lightScene)};
    --pastel-scene-dark: ${uri(darkScene)};
  }

  /* ---------- Palette: SITE SELECTORS (claude.ai colour variables, old and CDS) ---------- */
${modeBlock(':root, :root *', 'light')}
${modeBlock(DARK + ', ' + DARK + ' *', 'dark')}
  @media (prefers-color-scheme: dark) {
${modeBlock(AUTO + ', ' + AUTO + ' *', 'dark').replace(/\n/g, '\n  ')}
  }

  /* ---------- Surfaces by class: SITE SELECTORS (CDS utility classes) ---------- */
  .bg-surface-0 { background-color: var(--surface-0) !important; }
  .bg-surface-1 { background-color: var(--surface-1) !important; }
  .bg-surface-2 { background-color: var(--surface-2) !important; }
  .bg-surface-3 { background-color: var(--surface-3) !important; }
  .text-primary { color: var(--text-primary) !important; }
  .text-secondary { color: var(--text-secondary) !important; }
  .text-muted { color: var(--text-muted) !important; }

  /* ---------- Animated background ---------- */
  html {
    background: var(--pastel-page) !important;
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
    background-image: linear-gradient(var(--pastel-veil), var(--pastel-veil)), var(--pastel-scene);
    background-size: 100% 100%;
    background-repeat: no-repeat;
  }
  @media (max-aspect-ratio: 9/10) {
    body::before {
      background-image: linear-gradient(var(--pastel-veil-tall), var(--pastel-veil-tall)), var(--pastel-scene);
    }
  }

  /* ---------- Rounded font ---------- */
  body, body *:not(code, pre, kbd, samp, code *, pre *, svg, svg *) {
    font-family: ${FONT} !important;
    letter-spacing: 0.01em;
  }
  code, pre, kbd, samp, pre *, code *, .font-mono {
    font-family: ${MONO} !important;
    letter-spacing: 0;
  }

  /* ---------- Messages as stitched keys: SITE SELECTORS ---------- */
  ${USER} {
    border: 2px solid transparent !important;
    border-image: var(--pastel-user) 32 fill / 26px / 0 round !important;
    background: none !important;
    padding: 18px 20px 14px !important;
    color: var(--pastel-ink) !important;
    filter: drop-shadow(0 3px 6px #d0709a30);
  }
  /* The bubble claude.ai draws around the user's message: the key replaces it. */
  [class*="bg-"]:has([data-testid="user-message"]):not([class*="--cds-bg-user-message"]):not(:has(${BOT})):not(html, body, main) {
    background: none !important;
    box-shadow: none !important;
    border-color: transparent !important;
  }
  ${BOT} {
    border: 2px solid transparent !important;
    border-image: var(--pastel-bot) 32 fill / 26px / 0 round !important;
    padding: 20px 22px 14px !important;
    color: var(--pastel-ink) !important;
    filter: drop-shadow(0 3px 6px #d0709a26);
  }
  /* Only the outer card when the old and new names are nested. */
  :is(${BOT}) :is(${BOT}), :is(${USER}) :is(${USER}) {
    border: 0 !important;
    border-image: none !important;
    padding: 0 !important;
    filter: none !important;
  }
  :is(${BOT}) :is(h1, h2, h3, h4) {
    color: var(--pastel-accent) !important;
    font-weight: 800 !important;
  }
  :is(${BOT}) a {
    color: var(--pastel-link) !important;
  }
  :is(${BOT}) pre {
    border-radius: 16px !important;
    background-color: var(--pastel-code) !important;
  }

  /* ---------- The band under the message box: SITE SELECTORS ----------
     The composer's outer wrapper (the child of the conversation column that holds the
     chat input but no messages) gets a solid page colour, so replies don't show through
     behind the model picker. */
  *:has(${USER}, ${BOT}) > *:has([data-testid="chat-input"], [data-chat-input-container]):not(:has(${USER}, ${BOT})) {
    background: linear-gradient(to bottom, transparent, var(--pastel-page) 22px) !important;
  }

  /* ---------- Rounded corners: SITE SELECTORS (Tailwind classes) ---------- */
  .rounded-lg { border-radius: 14px !important; }
  .rounded-xl { border-radius: 18px !important; }
  .rounded-2xl { border-radius: 24px !important; }
  .rounded-3xl { border-radius: 30px !important; }

  /* ---------- Details ---------- */
  ::selection { background: #ffc4da; color: #3a2231; }
  html { scrollbar-color: #e9a3c2 transparent; }
  ${DARK} { scrollbar-color: #a86a8e transparent; }
`

const NOTE = `/*
 * Font: M PLUS Rounded 1c, Copyright 2016 The Rounded M+ Project Authors,
 * under the SIL Open Font License 1.1 (themes/pastel-theme/fonts/OFL.txt).
 * Latin subset, weights 500 and 800, as "Pastel Rounded".
 *
 * claude.ai's class and variable names change over time: the sections marked
 * "SITE SELECTORS" are the ones to adjust when something stops applying.
 * Generated by tools/build-pastel.mjs: edit that, not this file.
 */`

// For the Atelier extension: no @font-face (the extension loads the fonts listed in theme.json).
const themeCss = `/* Pastel Theme ${VERSION} for claude.ai */\n${NOTE}\n${body.replace(/\n {2}/g, '\n').trim()}\n`
fs.writeFileSync(ROOT + '/themes/pastel-theme/theme.css', themeCss)

const userCss = `/* ==UserStyle==
@name         Pastel Theme for Claude
@namespace    github.com/lochcompile/claude-atelier-mods
@version      ${VERSION}
@description  Kawaii keyboard theme for claude.ai: pink gingham, polka dots, messages as stitched keys, a bunny, a kitten, hearts, stars and a rounded font.
@author       lochcompile
@homepageURL  https://github.com/lochcompile/claude-atelier-mods
@supportURL   https://github.com/lochcompile/claude-atelier-mods/issues
@updateURL    https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/userstyles/pastel-theme.user.css
==/UserStyle== */

${NOTE}

@-moz-document domain("claude.ai") {

${face(500, FONTS + 'mplus-500.woff2', 'https://fonts.gstatic.com/s/mplusrounded1c/v22/VdGBAYIAV6gnpUpoWwNkYvrugw9RuM1y56sNz-s.woff2')}

${face(800, FONTS + 'mplus-800.woff2', 'https://fonts.gstatic.com/s/mplusrounded1c/v22/VdGBAYIAV6gnpUpoWwNkYvrugw9RuM0m4qsNz-s.woff2')}
${body}}
`
fs.writeFileSync(ROOT + '/userstyles/pastel-theme.user.css', userCss)
console.log('theme.css', Buffer.byteLength(themeCss), 'user.css', Buffer.byteLength(userCss))
