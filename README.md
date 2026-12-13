# Claude Atelier Mods

A library of themes and visual mods for Claude. Each theme is an official Claude plugin: it doesn't modify the app, needs no patched APK, and can be turned on or off at any time.

## Themes

| Theme | Description | Shortcut |
| --- | --- | --- |
| [`pastel-theme`](plugins/pastel-theme) | Kawaii keyboard look: pink gingham, polka dots, messages as stitched keys with stickers, and an original bunny and kitten. Light and dark modes. | `/pastel-theme` |

### pastel-theme

![pastel-theme preview, light mode](docs/pastel-theme-light.png)
![pastel-theme preview, dark mode](docs/pastel-theme-dark.png)

*Approximate previews rendered outside the app; the final colors come from the theme's palette.*

- **Animated background:** pink gingham with polka dots, a "candidate bar" across the top, and stitched keys along the sides with a bunny, a kitten, a `(•ω•)` kaomoji, a strawberry, a bow, a paw, a swirl candy, a milk carton, a cloud, cherries and stars. The keys float slowly and the sparkles twinkle.
- **Upright screens (phones, tablets in portrait):** a compact version of the scene that keeps the text clear.
- **Messages:** each message is a key with a stitched border and a sticker in one corner (a bow, a star, a heart or a sparkle). Yours are pink or lilac; Claude's are pinkish white.
- **Typography:** the system sans font at medium weight, with airier letter spacing and line height. Claude themes only accept generic font families, so a custom font can't be embedded in the app theme. The browser version below includes a rounded font.
- **App colors:** pink-tinted surfaces with pink, lilac and peach accents; red, green and amber keep their meaning of error, success and warning.
- **Dark mode:** a "lilac night" version, not a plain inversion.
- **Sounds (optional):** soft chimes when you send a message and when a reply finishes, only after you turn on the speaker in the title bar.
- **Shortcut:** `/pastel-theme` turns the theme on or off, and the choice is remembered.

All characters and motifs are original drawings made for this repository.

## Installation

**In the Claude desktop app (Mac or Windows):** click **+** next to the message box, then
**Plugins** → **Add marketplace**, type `lochcompile/claude-atelier-mods`, then **Add plugin** on the theme you want.

**In a terminal, at the Claude Code prompt:**

```
/plugin install pastel-theme --marketplace lochcompile/claude-atelier-mods
```

Answer `y` to add the library and pick a scope (the first one, *user*, applies to every conversation).

**From a shell:**

```
claude plugin install pastel-theme --marketplace lochcompile/claude-atelier-mods
```

## In the browser: the Atelier extension (Firefox, Chrome and their forks)

**Atelier** is a small browser extension that keeps a library of themes for **claude.ai**. You pick a theme in it, and themes added to this repository later arrive in it by themselves. It uses your normal claude.ai account and conversations, and changes nothing but how the page looks.

![The Atelier library](docs/atelier-popup.png)
![Pastel Theme on claude.ai, light](docs/atelier-phone-light.png)
![Pastel Theme on claude.ai, dark](docs/atelier-phone-dark.png)

*The page screenshots come from a test page built from claude.ai's own markup; the real site can differ in places.*

- **Library:** every theme in [`themes/`](themes) shows up with a preview, its colors and an **Use** button. New themes get a **New** badge.
- **Updates on their own:** Atelier checks this repository every 6 hours (or when you tap **Check for new themes**), adds new themes and updates the ones you have. Turn this off with **Get new themes automatically**.
- **Works offline:** the themes are stored in the browser; the Pastel Theme ships inside the extension.
- **On and off:** the switch at the top turns themes off everywhere at once.
- **English and Portuguese**, following the browser's language.
- **Details for fixing a theme:** when claude.ai renames its colors or classes, this panel shows what the page uses now, so the theme can be updated.

### Themes in the library

| Theme | Look |
| --- | --- |
| **Pastel Theme** | Kawaii keyboard: pink gingham, polka dots, messages as stitched keys, a bunny, a kitten, hearts and stars, and a rounded font. |
| **Nocturne Gothic** | Lace and ink: pure black and bright white, high contrast. Damask, baroque scrollwork, a rosary, roses, a candelabrum, lace for your messages and a reliquary frame for Claude's, EB Garamond text and blackletter headings. Always dark. |

![Nocturne Gothic on claude.ai](docs/nocturne-gothic-phone.png)

Every theme has its own id and version. A new theme joins the library next to the others, and an update replaces only that theme.

### Installing

| Browser | How |
| --- | --- |
| **Chrome, Chromium, Edge, Brave, Opera, Vivaldi, Thorium** (computer) | Download [`dist/atelier-chromium.zip`](dist/atelier-chromium.zip) and unzip it. Open the extensions page (`chrome://extensions`), turn on **Developer mode**, click **Load unpacked** and pick the unzipped folder. |
| **LibreWolf, Firefox Developer Edition, Nightly, ESR** | In `about:config`, set `xpinstall.signatures.required` to `false`. Then in `about:addons`, click the gear ⚙ → **Install Add-on From File** and pick [`dist/atelier-firefox.xpi`](dist/atelier-firefox.xpi). |
| **Firefox** (regular, computer) | Until Atelier is signed by Mozilla: `about:debugging` → **This Firefox** → **Load Temporary Add-on** → pick the `.xpi`. It stays until Firefox closes. |
| **Firefox for Android** | Firefox for Android only installs extensions signed by Mozilla, so Atelier needs to be published on addons.mozilla.org first. Until then, use the Stylus version below. |
| **Chrome for Android** | Chrome on Android doesn't run extensions. Use Firefox. |

In Firefox, if the top of Atelier says it needs permission, tap **Allow on claude.ai**.

### Adding a theme to the library

1. Create `themes/<id>/` with a `theme.json` (copy [`themes/pastel-theme/theme.json`](themes/pastel-theme/theme.json)), a `theme.css`, and optionally fonts and a `preview.webp`.
2. Run `node tools/build-extension.mjs`. It rebuilds `themes/index.json`, the library inside the extension and the packages in `dist/`.
3. Merge into `main`. Every Atelier picks the new theme up on its next check.

A theme's CSS is plain CSS for claude.ai, with no `@-moz-document` wrapper. Fonts listed in `theme.json` are loaded by Atelier, so the CSS needs no `@font-face`.

The themes here are generated: [`tools/build-pastel.mjs`](tools/build-pastel.mjs) (from the same art as the desktop plugin) and [`tools/build-gothic.mjs`](tools/build-gothic.mjs). How claude.ai names its colours and marks its messages lives in one place, [`tools/lib/claude.mjs`](tools/lib/claude.mjs): when the site renames something, fix it there and rebuild every theme.

## Stylus version (works on Firefox for Android today)

Each theme is also a userstyle: [`userstyles/pastel-theme.user.css`](userstyles/pastel-theme.user.css) and [`userstyles/nocturne-gothic.user.css`](userstyles/nocturne-gothic.user.css). Turn on only one at a time.

1. Install **Firefox** from the Play Store.
2. In Firefox, open the **⋮** menu → **Extensions** → search for **Stylus** → **Add**.
3. Open this link in Firefox:
   `https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/userstyles/pastel-theme.user.css`
   (or `nocturne-gothic.user.css`) and tap **Install style**. If the install screen doesn't open, open Stylus from **⋮** → **Extensions** → **Stylus** → **Manage** → **Import**, and paste the file's contents.
4. In Stylus's **Options** → **Advanced**, turn on **Patch CSP to allow style assets**, so the rounded font can load.
5. Open **claude.ai**, sign in, and use **⋮** → **Add to Home screen** to get an icon like an app's.

Stylus checks for updates on its own. The rounded font is **M PLUS Rounded 1c** (SIL Open Font License 1.1, in [`themes/pastel-theme/fonts/OFL.txt`](themes/pastel-theme/fonts/OFL.txt)).

## Where the themes show

Plugin themes are drawn by the Claude apps that support them: today, for certain, the **desktop app**.
The terminal and code editors don't draw themes. In apps that don't draw plugin themes yet,
the theme is kept and shows up once the app supports them, with nothing to reinstall.

Accessibility settings (larger text, high contrast) take precedence, and in those cases the app uses its own style for messages.

## Structure

```
.claude-plugin/marketplace.json   the plugin catalog (Claude desktop app)
plugins/<theme>/                  one Claude plugin per theme
themes/                           the browser theme library read by Atelier (index.json + one folder per theme)
extension/                        the Atelier extension (Manifest V3, Firefox and Chromium)
dist/                             ready-to-install Atelier packages
userstyles/                       Stylus versions
tools/                            build scripts
docs/                             preview images
```

To add a desktop theme, create `plugins/<name>/` and add an entry to `.claude-plugin/marketplace.json`. To add a browser theme, see *Adding a theme to the library* above.

The Inter font in the extension's own screens is under the SIL Open Font License 1.1 ([`extension/fonts/OFL-Inter.txt`](extension/fonts/OFL-Inter.txt)). Atelier is unofficial and not affiliated with Anthropic.
