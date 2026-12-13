// Builds the theme library and the Atelier extension packages.
//   themes/index.json          the catalog the extension reads from GitHub
//   extension/library/         the same themes, shipped inside the extension for the first run
//   dist/atelier-chromium.zip  for Chrome, Chromium, Edge, Brave, Thorium (load unpacked)
//   dist/atelier-firefox.xpi   for Firefox, LibreWolf, Floorp, Waterfox (and for Mozilla signing)
// Run: node tools/build-extension.mjs   (after node tools/build-pastel.mjs when the Pastel Theme changed)
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const THEMES = ROOT + '/themes'
const EXT = ROOT + '/extension'

// Every folder in themes/ with a theme.json is a theme.
const themes = fs.readdirSync(THEMES, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(`${THEMES}/${d.name}/theme.json`))
  .map(d => JSON.parse(fs.readFileSync(`${THEMES}/${d.name}/theme.json`, 'utf8')))
  .sort((a, b) => (a.id === 'pastel-theme' ? -1 : b.id === 'pastel-theme' ? 1 : a.name.localeCompare(b.name)))

for (const t of themes) {
  const dir = `${THEMES}/${t.id}/`
  for (const f of [t.css, ...(t.fonts ?? []).map(x => x.file), ...(t.preview ? [t.preview] : [])])
    if (!fs.existsSync(dir + f)) throw new Error(`${t.id}: ${f} is missing`)
}
const index = { schema: 1, themes }
fs.writeFileSync(THEMES + '/index.json', JSON.stringify(index, null, 2) + '\n')

// Ship the library inside the extension.
fs.rmSync(EXT + '/library', { recursive: true, force: true })
fs.mkdirSync(EXT + '/library')
fs.copyFileSync(THEMES + '/index.json', EXT + '/library/index.json')
for (const t of themes) fs.cpSync(`${THEMES}/${t.id}`, `${EXT}/library/${t.id}`, { recursive: true })

// One package works in both families of browsers; two names so each is easy to find.
const manifest = JSON.parse(fs.readFileSync(EXT + '/manifest.json', 'utf8'))
fs.mkdirSync(ROOT + '/dist', { recursive: true })
for (const name of ['atelier-chromium.zip', 'atelier-firefox.xpi']) {
  const out = `${ROOT}/dist/${name}`
  fs.rmSync(out, { force: true })
  execFileSync('zip', ['-q', '-r', '-X', out, '.', '-x', '.*'], { cwd: EXT })
}
console.log(`Atelier ${manifest.version}: ${themes.length} theme(s):`, themes.map(t => `${t.id}@${t.version}`).join(', '))
