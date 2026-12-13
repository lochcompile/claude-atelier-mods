// Atelier, on claude.ai: asks for the theme, loads its fonts, and answers the popup's check.
// The stylesheet itself is put in by the background script (scripting.insertCSS), which the
// page's Content-Security-Policy cannot block. Fonts are loaded from bytes for the same reason.

(() => {
  const api = globalThis.browser ?? globalThis.chrome
  let faces = []

  const bytes = b64 => {
    const s = atob(b64)
    const out = new Uint8Array(s.length)
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
    return out.buffer
  }

  async function setFonts(list) {
    for (const f of faces) document.fonts.delete(f)
    faces = []
    for (const f of list ?? []) {
      try {
        const face = new FontFace(f.family, bytes(f.data), { weight: String(f.weight), style: f.style, display: 'swap' })
        await face.load()
        document.fonts.add(face)
        faces.push(face)
      } catch { }
    }
  }

  // What the popup shows under "Details": enough to fix a theme when claude.ai renames things.
  function probe() {
    const html = document.documentElement
    const cs = getComputedStyle(html)
    const tokens = ['--surface-0', '--surface-1', '--surface-2', '--text-primary', '--border', '--bg-100', '--text-100', '--accent-brand']
    const names = new Set()
    for (const sheet of document.styleSheets) {
      let rules
      try { rules = sheet.cssRules } catch { continue }
      for (const r of rules ?? []) {
        if (!r.style || !/^(:root|html|\[data-|\.cds-root|body)/.test(r.selectorText ?? '')) continue
        for (const p of r.style) if (p.startsWith('--') && !p.startsWith('--pastel') && names.size < 400) names.add(p)
      }
    }
    return {
      applied: cs.getPropertyValue('--atelier-theme').trim().replace(/"/g, ''),
      url: location.pathname,
      html: { class: html.className, mode: html.dataset.mode ?? '', theme: html.dataset.theme ?? '', colorVersion: html.dataset.colorVersion ?? '' },
      body: { class: document.body?.className ?? '' },
      found: {
        userMessage: !!document.querySelector('[data-testid="user-message"]'),
        claudeMessage: !!document.querySelector('.font-claude-message, .font-claude-response'),
        surfaces: [0, 1, 2, 3].filter(n => document.querySelector('.bg-surface-' + n)),
      },
      tokens: Object.fromEntries(tokens.map(t => [t, cs.getPropertyValue(t).trim().slice(0, 40)])),
      variables: [...names].sort(),
      fonts: faces.length,
    }
  }

  api.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg?.type === 'atelier:fonts') { setFonts(msg.fonts); return false }
    if (msg?.type === 'atelier:probe') { reply(probe()); return false }
    return false
  })

  api.runtime.sendMessage({ type: 'atelier:hello' }).then(r => setFonts(r?.fonts), () => { })
})()
