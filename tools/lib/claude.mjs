// What every claude.ai theme shares: how the site names its colours and marks its messages.
// When claude.ai renames something, fix it here, then rebuild every theme
// (node tools/build-pastel.mjs && node tools/build-gothic.mjs && node tools/build-extension.mjs).

export const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}")`

// Hex to the "H S% L%" triplets claude.ai keeps in its older colour variables.
export const hsl = (hex, alpha) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  let h = 0, s = 0
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360 }
  const t = `${h.toFixed(1)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`
  return alpha === undefined ? t : `${t} / ${alpha}`
}

// Older variables: { 'bg-100': ['#hex', alpha?] } as triplets.
export const legacyVars = palette => Object.entries(palette).map(([k, [hex, a]]) => `    --${k}: ${hsl(hex, a)} !important;`).join('\n')
// CDS ("Claude Design System", html.cds-root) full colours. Each goes by two names:
// --surface-1 and --cds-surface-1 (page-bg only as --cds-page-bg).
export const cdsVars = palette => Object.entries(palette).flatMap(([k, v]) =>
  (k === 'page-bg' ? [`--cds-${k}`] : [`--${k}`, `--cds-${k}`]).map(n => `    ${n}: ${v} !important;`)).join('\n')

// SITE SELECTORS: the page's mode.
export const DARK = ':root:is([data-mode="dark"], [data-theme="dark"], .dark, [data-color-mode="dark"], :has(> body:is(.dark, [data-mode="dark"], [data-theme="dark"])))'
export const AUTO = ':root:not([data-mode="light"], [data-theme="light"], .light):is([data-mode="auto"], [data-mode="system"], :not([data-mode]))'

// SITE SELECTORS: messages. The user's: the old test id, or the newer feed bubble, painted with
// bg-[var(--cds-bg-user-message…)]. Claude's: test id, CDS attribute, old classes.
export const USER = '[data-testid="user-message"], [class*="--cds-bg-user-message"]'
export const BOT = '[data-testid="assistant-message"], [data-cds="AssistantMessage"], .font-claude-message, .font-claude-response'

export const MONO = `ui-monospace, "SFMono-Regular", "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace`

// The three palette blocks: light everywhere, dark when the page says so, dark when the page
// follows a dark device. modeBlock(selector, 'light' | 'dark') writes one block.
export const modes = modeBlock => `${modeBlock(':root, :root *', 'light')}
${modeBlock(DARK + ', ' + DARK + ' *', 'dark')}
  @media (prefers-color-scheme: dark) {
${modeBlock(AUTO + ', ' + AUTO + ' *', 'dark').replace(/\n/g, '\n  ')}
  }`

// SITE SELECTORS: CDS utility classes.
export const surfaceClasses = () => `  .bg-surface-0 { background-color: var(--surface-0) !important; }
  .bg-surface-1 { background-color: var(--surface-1) !important; }
  .bg-surface-2 { background-color: var(--surface-2) !important; }
  .bg-surface-3 { background-color: var(--surface-3) !important; }
  .text-primary { color: var(--text-primary) !important; }
  .text-secondary { color: var(--text-secondary) !important; }
  .text-muted { color: var(--text-muted) !important; }`

export const fontRules = (font, spacing = '0.01em') => `  body, body *:not(code, pre, kbd, samp, code *, pre *, svg, svg *) {
    font-family: ${font} !important;
    letter-spacing: ${spacing};
  }
  code, pre, kbd, samp, pre *, code *, .font-mono {
    font-family: ${MONO} !important;
    letter-spacing: 0;
  }`

// Messages drawn as nine-slice cards. p is the theme's variable prefix: --<p>-user and --<p>-bot
// hold the card images, --<p>-ink the text colour, --<p>-accent, -link and -code the details.
export const messageRules = (p, o = {}) => {
  const o2 = { slice: 32, width: '26px', userPad: '18px 20px 14px', botPad: '20px 22px 14px', userShadow: '#d0709a30', botShadow: '#d0709a26', headingWeight: 800, headingExtra: '', codeRadius: '16px', ...o }
  return `  ${USER} {
    border: 2px solid transparent !important;
    border-image: var(--${p}-user) ${o2.slice} fill / ${o2.width} / 0 round !important;
    background: none !important;
    padding: ${o2.userPad} !important;
    color: var(--${p}-ink) !important;
    filter: drop-shadow(0 3px 6px ${o2.userShadow});
  }
  /* The bubble claude.ai draws around the user's message: the card replaces it. */
  [class*="bg-"]:has([data-testid="user-message"]):not([class*="--cds-bg-user-message"]):not(:has(${BOT})):not(html, body, main) {
    background: none !important;
    box-shadow: none !important;
    border-color: transparent !important;
  }
  ${BOT} {
    border: 2px solid transparent !important;
    border-image: var(--${p}-bot) ${o2.slice} fill / ${o2.width} / 0 round !important;
    padding: ${o2.botPad} !important;
    color: var(--${p}-ink) !important;
    filter: drop-shadow(0 3px 6px ${o2.botShadow});
  }
  /* Only the outer card when the old and new names are nested. */
  :is(${BOT}) :is(${BOT}), :is(${USER}) :is(${USER}) {
    border: 0 !important;
    border-image: none !important;
    padding: 0 !important;
    filter: none !important;
  }
  :is(${BOT}) :is(h1, h2, h3, h4) {
    color: var(--${p}-accent) !important;
    font-weight: ${o2.headingWeight} !important;${o2.headingExtra}
  }
  :is(${BOT}) a {
    color: var(--${p}-link) !important;
  }
  :is(${BOT}) pre {
    border-radius: ${o2.codeRadius} !important;
    background-color: var(--${p}-code) !important;
  }`
}

// The band under the message box: the composer's outer wrapper (the child of the conversation
// column that holds the chat input but no messages) fades into a solid colour.
// inputs: the message boxes to look for (CODE_INPUT adds the claude.ai/code one).
export const CHAT_INPUT = '[data-testid="chat-input"], [data-chat-input-container]'
export const CODE_INPUT = '[data-testid="code-prompt-input"], [data-cds="ChatComposer"], fieldset[data-perf-region="composer"]'
export const composerBand = (colour, inputs = CHAT_INPUT) => `  *:has(${USER}, ${BOT}) > *:has(${inputs}):not(:has(${USER}, ${BOT})) {
    background: linear-gradient(to bottom, transparent, ${colour} 22px) !important;
  }`

// User-message bubble colours, for bubbles the card can't reach.
export const bubbleVars = (bg, ink) => `    --cds-bg-user-message: ${bg} !important;
    --cds-bg-user-message-personal: ${bg} !important;
    --cds-text-user-message-personal: ${ink} !important;`

export const fontFace = (family, weight, file, fs) => `@font-face {
  font-family: "${family}";
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format("woff2");
}`
