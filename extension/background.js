// Atelier: keeps a library of claude.ai themes, updates it from GitHub, and applies the chosen one.
// Runs as a service worker in Chrome and as an event page in Firefox, so it keeps nothing in memory
// that it cannot rebuild from storage.

const api = globalThis.browser ?? globalThis.chrome
const LIBRARY_URL = 'https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/themes/'
const BUNDLED_URL = api.runtime.getURL('library/')
const REFRESH_MINUTES = 360
const CLAUDE = 'https://claude.ai/*'
const DEFAULT_THEME = 'pastel-theme'
const IS_FIREFOX = typeof globalThis.browser !== 'undefined' && /Firefox\//.test(navigator.userAgent)

// ---------- storage ----------
const local = api.storage.local
const memory = new Map() // used only where storage.session is missing
const session = api.storage.session ?? {
  get: async k => ({ [k]: memory.get(k) }),
  set: async o => { for (const [k, v] of Object.entries(o)) memory.set(k, v) },
  remove: async k => { memory.delete(k) },
}
const get = async (key, fallback) => (await local.get(key))[key] ?? fallback
const settings = () => get('settings', { enabled: true, active: DEFAULT_THEME, autoUpdate: true })

// ---------- downloading ----------
const toBase64 = buf => {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
const fetchOk = async url => {
  const r = await fetch(url, { cache: 'no-store' })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r
}
const mimeOf = file => ({ webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml' })[file.split('.').pop()] ?? 'application/octet-stream'

// Downloads one theme (its CSS, fonts and preview) from a library folder.
async function download(meta, base) {
  const dir = base + meta.id + '/'
  const css = await (await fetchOk(dir + meta.css)).text()
  const fonts = []
  for (const f of meta.fonts ?? []) {
    const buf = await (await fetchOk(dir + f.file)).arrayBuffer()
    fonts.push({ family: f.family, weight: f.weight ?? 'normal', style: f.style ?? 'normal', data: toBase64(buf) })
  }
  let preview = null
  if (meta.preview) {
    try { preview = `data:${mimeOf(meta.preview)};base64,` + toBase64(await (await fetchOk(dir + meta.preview)).arrayBuffer()) } catch { }
  }
  return { meta, css, fonts, preview }
}

// Brings the stored library in line with a catalog: new themes are added, changed ones updated.
async function sync(base, markNew = true) {
  const index = await (await fetchOk(base + 'index.json')).json()
  const library = await get('library', { themes: [] })
  const known = new Map(library.themes.map(t => [t.id, t]))
  const fresh = await get('fresh', [])
  const errors = []
  for (const meta of index.themes) {
    const have = known.get(meta.id)
    if (have && have.version === meta.version) continue
    try {
      await local.set({ ['theme:' + meta.id]: await download(meta, base) })
      if (!have && markNew) fresh.push(meta.id)
    } catch (e) {
      errors.push(meta.id + ': ' + e.message)
      if (!have) continue
    }
  }
  // Themes taken out of the catalog leave the library, unless one is in use.
  const { active } = await settings()
  const ids = new Set(index.themes.map(t => t.id))
  for (const t of library.themes) {
    if (!ids.has(t.id) && t.id !== active) await local.remove('theme:' + t.id)
  }
  const kept = library.themes.filter(t => !ids.has(t.id) && t.id === active)
  const stored = []
  for (const meta of [...index.themes, ...kept]) {
    const t = (await local.get('theme:' + meta.id))['theme:' + meta.id]
    if (t) stored.push(t.meta)
  }
  await local.set({ library: { themes: stored, checkedAt: Date.now(), errors }, fresh: [...new Set(fresh)].filter(id => stored.some(t => t.id === id)) })
  return errors
}

let refreshing = null
async function refresh() {
  refreshing ??= (async () => {
    try { return { ok: true, errors: await sync(LIBRARY_URL) } }
    catch (e) {
      const library = await get('library', { themes: [] })
      await local.set({ library: { ...library, failedAt: Date.now(), error: e.message } })
      return { ok: false, error: e.message }
    } finally { refreshing = null; await applyAll() }
  })()
  return refreshing
}

// The first run works offline: the themes shipped inside the extension go in first.
async function seed() {
  const library = await get('library', null)
  if (library?.themes?.length) return
  await sync(BUNDLED_URL, false)
}

// ---------- applying ----------
async function current() {
  const s = await settings()
  if (!s.enabled || !s.active) return { css: '', fonts: [], id: null }
  const t = (await local.get('theme:' + s.active))['theme:' + s.active]
  if (!t) return { css: '', fonts: [], id: null }
  const mark = `:root{--atelier-theme:"${t.meta.id}@${t.meta.version}"}\n`
  // The content script loads the fonts from bytes. In Firefox these rules are a second way in:
  // there an extension's stylesheet may load data: fonts. Chrome would refuse them on claude.ai.
  const faces = !IS_FIREFOX ? '' : t.fonts.map(f => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-style:${f.style};font-display:swap;src:url(data:font/woff2;base64,${f.data}) format("woff2")}`).join('\n')
  return { css: mark + faces + '\n' + t.css, fonts: t.fonts, id: t.meta.id }
}

// One change at a time per tab: two at once could both insert, and one copy would never come out.
const queues = new Map()
function applyTo(tabId, now, fresh = false) {
  const run = (queues.get(tabId) ?? Promise.resolve()).then(() => applyNow(tabId, now, fresh))
  const tail = run.catch(() => { })
  queues.set(tabId, tail)
  tail.then(() => { if (queues.get(tabId) === tail) queues.delete(tabId) })
  return run
}

// A page that just loaded has nothing applied yet (fresh); an open page keeps what it has if nothing changed.
async function applyNow(tabId, now, fresh) {
  const key = 'applied:' + tabId
  const before = (await session.get(key))[key]
  if (!fresh && before === now.css) return false
  if (before) await api.scripting.removeCSS({ target: { tabId }, css: before }).catch(() => { })
  if (now.css) await api.scripting.insertCSS({ target: { tabId }, css: now.css })
  if (now.css) await session.set({ [key]: now.css }); else await session.remove(key)
  return true
}

async function applyAll() {
  const now = await current()
  let tabs = []
  try { tabs = await api.tabs.query({ url: CLAUDE }) } catch { }
  for (const tab of tabs) {
    try {
      if (await applyTo(tab.id, now)) await api.tabs.sendMessage(tab.id, { type: 'atelier:fonts', fonts: now.fonts })
    } catch { }
  }
}

// ---------- events ----------
api.runtime.onInstalled.addListener(async () => {
  await seed().catch(() => { })
  api.alarms.create('refresh', { periodInMinutes: REFRESH_MINUTES, delayInMinutes: 1 })
  refresh()
})
api.runtime.onStartup.addListener(() => {
  api.alarms.create('refresh', { periodInMinutes: REFRESH_MINUTES, delayInMinutes: 1 })
})
api.alarms.onAlarm.addListener(async a => {
  if (a.name === 'refresh' && (await settings()).autoUpdate) refresh()
})
api.tabs.onRemoved.addListener(id => { session.remove('applied:' + id) })

const handlers = {
  // A claude.ai page has just loaded: give it the theme.
  async 'atelier:hello'(msg, sender) {
    await seed()
    const now = await current()
    if (sender.tab?.id !== undefined && sender.frameId === 0) await applyTo(sender.tab.id, now, true)
    return { fonts: now.fonts, id: now.id }
  },
  async 'atelier:state'() {
    await seed().catch(() => { })
    const [s, library, fresh] = await Promise.all([settings(), get('library', { themes: [] }), get('fresh', [])])
    const previews = {}
    for (const t of library.themes) previews[t.id] = (await local.get('theme:' + t.id))['theme:' + t.id]?.preview ?? null
    return { settings: s, library, fresh, previews, refreshing: !!refreshing }
  },
  async 'atelier:set'(msg) {
    const s = { ...(await settings()), ...msg.settings }
    await local.set({ settings: s })
    if ('active' in msg.settings) await local.set({ fresh: (await get('fresh', [])).filter(id => id !== msg.settings.active) })
    await applyAll()
    return { settings: s }
  },
  async 'atelier:seen'() { await local.set({ fresh: [] }); return {} },
  async 'atelier:refresh'() { return refresh() },
}

api.runtime.onMessage.addListener((msg, sender, reply) => {
  const h = handlers[msg?.type]
  if (!h) return false
  h(msg, sender).then(reply, e => reply({ error: e.message }))
  return true
})
