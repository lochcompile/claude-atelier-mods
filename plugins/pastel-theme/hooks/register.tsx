import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'
import { BODY, ORNAMENTS, STITCH } from './keycap.js'
import { SCENE } from './scene.js'

// Pastel theme: a kawaii keyboard look in baby pink, lilac and peach, by day and by night.
const { theme, problems } = makeColors({
  label: 'Rosinha Fofa',
  roles: { accent: '#e0609a', danger: '#d23c5a', success: '#4f9a6b', warning: '#d9853b', pro: '#9a6bd1' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbe6ef',
        'surface-1': '#fdeef4',
        'surface-2': '#fff6fa',
        'text-primary': '#3a2231',
        'text-secondary': '#5c3d50',
        'text-muted': '#76566a',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1e1420',
        'surface-1': '#271b2a',
        'surface-2': '#302234',
        'surface-3': '#36273a',
        'text-primary': '#fbe9f3',
        'text-secondary': '#e4cadb',
        'text-muted': '#c0a3b7',
      },
    },
  },
})

type Ink = ThemeMessageRule['color']

// A message drawn as a stitched keycap with a sticker in one corner.
const keycap = (body: Ink, stitch: Ink, ornament: string, ornamentColor: Ink): ThemeMessageRule => ({
  color: 'text-primary',
  backgroundColor: body,
  paddingX: 20,
  paddingTop: 24,
  paddingBottom: 18,
  shadow: { y: 4, blur: 14, color: '#d0709a2e' },
  fill: {
    vector: {
      viewBox: 96,
      slice: 32,
      repeat: true,
      paths: [
        { d: BODY, color: body },
        { d: BODY, color: 'border-accent', strokeWidth: 2 },
        { d: STITCH, color: stitch, strokeWidth: 1.6 },
        { d: ornament, color: ornamentColor },
        { d: ornament, color: 'border-accent', strokeWidth: 1.2 },
      ],
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'kawaii-keyboard', glass: { blur: 18, opacity: 0.5 } },
  style: {
    Text: { fontFamily: ['sans'], fontWeight: 'medium', fontSize: 15, lineHeight: 25, letterSpacing: 0.3 },
    Heading: { color: 'text-accent', fontWeight: 'bold', letterSpacing: 0.6 },
    UserMessage: [
      keycap('bg-accent', 'surface-2', ORNAMENTS.bowL, 'fill-accent'),
      keycap('bg-pro', 'surface-2', ORNAMENTS.star, 'fill-warning'),
    ],
    AssistantMessage: [
      keycap('surface-2', 'border', ORNAMENTS.heart, 'fill-accent'),
      keycap('surface-2', 'border', ORNAMENTS.sparkle, 'fill-pro'),
      keycap('surface-2', 'border', ORNAMENTS.bowR, 'fill-accent'),
    ],
    ToolUse: {
      color: 'text-secondary',
      fontFamily: ['sans'],
      backgroundColor: 'surface-1',
      radius: 16,
      paddingX: 12,
      paddingY: 5,
      borderColor: 'border-accent',
      borderWidth: 1,
    },
  },
}

// Tiny bell chimes, only if the person turns the theme's sound on.
const SOUND: ThemeSound = {
  cues: {
    send: { layers: [{ wave: 'bell', notes: ['E6'], gain: 0.25, release: 0.6 }] },
    done: { layers: [{ wave: 'bell', notes: ['C6', 'E6', 'G6'], step: 0.09, gain: 0.25, release: 0.8 }], reverb: 0.3 },
    ask: { layers: [{ wave: 'bell', notes: ['G6', 'E6'], step: 0.12, gain: 0.2, release: 0.6 }] },
    click: { layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], gain: 0.2, release: 0.7 }] },
  },
}

// Sets the whole look, stepping back when the app refuses the sound or the style.
const apply = async ($: EngineInterface) => {
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }

  for (const look of [{ ...LOOK, sound: SOUND }, LOOK, { colors: theme, backdrop: LOOK.backdrop }]) {
    try {
      return await $.theme.set(look)
    } catch (error) {
      $.ui.log('pastel-theme: ' + String(error), { to: 'debug' })
    }
  }

  return undefined
}

const isOff = async ($: EngineInterface) => (await $.store.get('off')) === true

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'pastel-theme',
      description: 'Liga ou desliga o tema pastel (Rosinha Fofa)',
    })

    if (!(await isOff($))) {
      const set = await apply($)

      if (set?.isDrawn) {
        $.ui.toast('ʚ♡ɞ Rosinha Fofa ativada ✧')
      }
    }

    return next(e)
  })

  // The shortcut: /pastel-theme turns the look off, and on again.
  on('command.run', { command: 'pastel-theme' }, async $ => {
    if (await isOff($)) {
      await $.store.set('off', false)
      const set = await apply($)

      return {
        text: set?.isDrawn
          ? 'ʚ♡ɞ Rosinha Fofa ligada ✧'
          : 'ʚ♡ɞ Rosinha Fofa ligada, mas este app ainda não desenha temas: ' + (set?.reason ?? 'o app recusou o tema'),
      }
    }

    await $.store.set('off', true)
    await $.theme.clear()

    return { text: 'Rosinha Fofa desligada. Digite /pastel-theme para ligar de novo.' }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'kawaii-keyboard') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Teclado kawaii pastel: xadrez rosa, bolinhas, teclas costuradas com coelhinho, gatinho, corações e estrelas" />
  })
}
