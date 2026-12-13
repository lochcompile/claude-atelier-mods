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
- **Typography:** the system sans font at medium weight, with airier letter spacing and line height. Claude themes only accept generic font families, so a custom font can't be embedded in the app theme. The Firefox version below includes a rounded font.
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

## Android, tablets and the browser (Firefox)

The Claude mobile apps don't draw plugin themes yet. To use the theme on Android, there is a version for **claude.ai in Firefox**, with the same account and the same conversations as the app:
[`userstyles/pastel-theme.user.css`](userstyles/pastel-theme.user.css).

![Preview on a phone, light mode](docs/firefox-phone-light.png)
![Preview on a computer, dark mode](docs/firefox-desktop-dark.png)

*Previews on a test page that mimics claude.ai; some details may need adjusting on the real site.*

**Installing on Android (phone or tablet):**

1. Install **Firefox** from the Play Store.
2. In Firefox, open the **⋮** menu → **Extensions** → search for **Stylus** → **Add**.
3. Open this link in Firefox:
   `https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/userstyles/pastel-theme.user.css`
   and tap **Install style**. If the install screen doesn't open, open Stylus from **⋮** → **Extensions** → **Stylus** → **Manage** → **Import**, and paste the file's contents.
4. Open **claude.ai**, sign in, and use **⋮** → **Add to Home screen** to get an icon like an app's.

Stylus checks for updates on its own and downloads new versions from this repository. To turn the theme off, tap the Stylus icon in the extensions menu.

**On a computer:** the same installation works in Firefox and Chrome with the Stylus extension.

**What the Firefox version includes:** the same kawaii keyboard scene, messages as stitched keys, the pink and lilac palette in light and dark modes, and the rounded font **M PLUS Rounded 1c** embedded (SIL Open Font License 1.1, in [`userstyles/OFL-M-PLUS-Rounded-1c.txt`](userstyles/OFL-M-PLUS-Rounded-1c.txt)).

## Where the themes show

Plugin themes are drawn by the Claude apps that support them: today, for certain, the **desktop app**.
The terminal and code editors don't draw themes. In apps that don't draw plugin themes yet,
the theme is kept and shows up once the app supports them, with nothing to reinstall.

Accessibility settings (larger text, high contrast) take precedence, and in those cases the app uses its own style for messages.

## Structure

```
.claude-plugin/marketplace.json   the library's catalog
plugins/<theme>/                  one plugin per theme
userstyles/                       browser versions (Stylus)
docs/                             preview images
```

To add a theme, create `plugins/<name>/` and add an entry to `.claude-plugin/marketplace.json`.
