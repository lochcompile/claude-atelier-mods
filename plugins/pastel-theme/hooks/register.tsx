import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// ʚ♡ɞ Rosinha Fofa: baby pink, lilac and peach, by day and by night.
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

// A rounded card, 96 units square, cut in nine so it frames a reply of any size.
const CARD = 'M24 0H72A24 24 0 0 1 96 24V72A24 24 0 0 1 72 96H24A24 24 0 0 1 0 72V24A24 24 0 0 1 24 0Z'
// A little heart in the top right corner, and a sparkle in the top left.
const HEART = 'M82 18C76.5 14.5 74 11.4 74 8.6C74 6.5 75.7 5 77.6 5C79.3 5 80.8 6 82 7.6C83.2 6 84.7 5 86.4 5C88.3 5 90 6.5 90 8.6C90 11.4 87.5 14.5 82 18Z'
const SPARKLE = 'M14 3Q15.2 10.8 23 12Q15.2 13.2 14 21Q12.8 13.2 5 12Q12.8 10.8 14 3Z'

const reply = (ornament: string, color: 'fill-accent' | 'fill-pro'): ThemeMessageRule => ({
  color: 'text-primary',
  backgroundColor: 'surface-2',
  paddingX: 18,
  paddingTop: 22,
  paddingBottom: 14,
  shadow: { y: 3, blur: 12, color: '#e0609a22' },
  fill: {
    vector: {
      viewBox: 96,
      slice: 28,
      paths: [
        { d: CARD, color: 'surface-2' },
        { d: ornament, color },
      ],
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'nuvem-rosa', glass: { blur: 22, opacity: 0.55 } },
  style: {
    Text: { fontFamily: ['sans'], lineHeight: 24 },
    Heading: { color: 'text-accent', fontWeight: 'bold' },
    UserMessage: {
      color: 'text-primary',
      backgroundColor: 'bg-accent',
      fill: { gradient: { stops: ['bg-accent', 'bg-pro', 'bg-warning'], angle: 120 } },
      radius: [26, 26, 8, 26],
      paddingX: 18,
      paddingY: 12,
      borderColor: 'border-accent',
      borderWidth: 1,
      shadow: { y: 4, blur: 14, color: '#b996f233' },
    },
    AssistantMessage: [reply(HEART, 'fill-accent'), reply(SPARKLE, 'fill-pro')],
    ToolUse: {
      color: 'text-secondary',
      backgroundColor: 'surface-1',
      radius: 18,
      paddingX: 12,
      paddingY: 4,
      borderColor: 'border',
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'nuvem-rosa') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Nuvens pastel em rosa, lilás e pêssego com coraçõezinhos e estrelinhas flutuando" />
  })
}
