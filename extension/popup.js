const api = globalThis.browser ?? globalThis.chrome
const t = (key, sub) => api.i18n.getMessage(key, sub) || key
const $ = id => document.getElementById(id)
const send = msg => api.runtime.sendMessage(msg)
const CLAUDE = { origins: ['https://claude.ai/*'] }
const lang = (api.i18n.getUILanguage?.() || 'en').replace('-', '_')

if (matchMedia('(pointer: coarse)').matches || innerWidth > 600) document.body.classList.add('full')
for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n)
$('allow').textContent = t('allow')

let state = null
let probe = null

const ago = ms => {
  if (!ms) return t('never')
  const m = Math.round((Date.now() - ms) / 60000)
  if (m < 1) return t('justNow')
  if (m < 60) return t('minutesAgo', String(m))
  if (m < 60 * 24) return t('hoursAgo', String(Math.round(m / 60)))
  return t('daysAgo', String(Math.round(m / 1440)))
}
const describe = meta => {
  const d = meta.description
  if (!d || typeof d === 'string') return d ?? ''
  return d[lang] ?? d[lang.split('_')[0]] ?? d.en ?? Object.values(d)[0] ?? ''
}

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v
    else if (k === 'style') Object.assign(e.style, v)
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else e.setAttribute(k, v)
  }
  for (const kid of kids) if (kid != null) e.append(kid)
  return e
}

function renderThemes() {
  const box = $('themes')
  box.replaceChildren()
  const { library, settings, previews, fresh } = state
  $('count').textContent = t(library.themes.length === 1 ? 'themesOne' : 'themesMany', String(library.themes.length))
  if (!library.themes.length) { box.append(el('div', { class: 'empty' }, t('empty'))); return }
  for (const meta of library.themes) {
    const on = settings.active === meta.id
    const preview = el('div', { class: 'preview' })
    if (previews[meta.id]) preview.style.backgroundImage = `url("${previews[meta.id]}")`
    else if (meta.colors?.length) preview.style.backgroundImage = `linear-gradient(135deg, ${meta.colors.join(', ')})`
    if (fresh.includes(meta.id)) preview.append(el('span', { class: 'badge' }, t('new')))
    const button = el('button', {
      class: 'use', 'aria-pressed': String(on),
      onclick: async () => {
        if (state.settings.active === meta.id && state.settings.enabled) return
        state.settings = (await send({ type: 'atelier:set', settings: { active: meta.id, enabled: true } })).settings
        state.fresh = state.fresh.filter(id => id !== meta.id)
        render(); setTimeout(checkTab, 300)
      },
    }, on ? t('active') : t('use'))
    box.append(el('article', { class: 'theme' + (on ? ' on' : '') },
      preview,
      el('div', { class: 'body' },
        el('div', { class: 'head' },
          el('div', {}, el('div', { class: 'name' }, meta.name), el('div', { class: 'meta' }, `${t('by', meta.author ?? '?')} · ${t('version', meta.version)}`)),
          button),
        el('p', { class: 'desc' }, describe(meta)),
        meta.colors?.length ? el('div', { class: 'swatches' }, ...meta.colors.map(c => el('i', { style: { background: c } }))) : null)))
  }
}

function setStatus(kind, text, allow = false) {
  $('status').dataset.kind = kind
  $('statusText').textContent = text
  $('allow').hidden = !allow
}

async function checkTab() {
  if (!state.settings.enabled) return setStatus('idle', t('statusOff'))
  let granted = true
  try { granted = await api.permissions.contains(CLAUDE) } catch { }
  if (!granted) return setStatus('warn', t('statusNoAccess'), true)
  let tab
  try { [tab] = await api.tabs.query({ active: true, currentWindow: true }) } catch { }
  if (!tab?.url?.startsWith('https://claude.ai/')) return setStatus('idle', t('statusNotClaude'))
  try {
    probe = await api.tabs.sendMessage(tab.id, { type: 'atelier:probe' })
    $('probe').textContent = JSON.stringify(probe, null, 1)
    setStatus(probe?.applied ? 'ok' : 'warn', probe?.applied ? t('statusApplied') : t('statusReload'))
  } catch {
    setStatus('warn', t('statusReload'))
  }
}

function render() {
  $('enabled').checked = state.settings.enabled
  $('autoUpdate').checked = state.settings.autoUpdate
  $('checked').textContent = t('updatedAgo', ago(state.library.checkedAt))
  $('refreshText').textContent = state.refreshing ? t('updating') : t('update')
  $('refresh').disabled = state.refreshing
  const failed = !!(state.library.failedAt && state.library.failedAt > (state.library.checkedAt ?? 0))
  $('error').hidden = !failed
  $('checked').hidden = failed
  $('error').textContent = t('updateFailed')
  renderThemes()
}

$('enabled').addEventListener('change', async e => {
  state.settings = (await send({ type: 'atelier:set', settings: { enabled: e.target.checked } })).settings
  render(); setTimeout(checkTab, 300)
})
$('autoUpdate').addEventListener('change', async e => {
  state.settings = (await send({ type: 'atelier:set', settings: { autoUpdate: e.target.checked } })).settings
})
$('refresh').addEventListener('click', async () => {
  state.refreshing = true; render()
  await send({ type: 'atelier:refresh' })
  state = await send({ type: 'atelier:state' }); render(); checkTab()
})
$('allow').addEventListener('click', async () => {
  try { if (await api.permissions.request(CLAUDE)) setStatus('warn', t('statusReload')) } catch { }
})
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('probe').textContent); $('copy').textContent = t('copied') } catch { }
})

;(async () => {
  state = await send({ type: 'atelier:state' })
  render()
  await checkTab()
  setTimeout(() => send({ type: 'atelier:seen' }), 4000)
})()
