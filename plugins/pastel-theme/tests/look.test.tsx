import { expect, test } from 'claude-code/testing'

const RUN = { command: 'pastel-theme', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

const drawn = { value: { isDrawn: true, requestId: 'backdrop' } } as const

test('the look is set at session start, and /pastel-theme turns it off and on', async ($, on) => {
  const store = new Map<string, unknown>()
  let sets = 0
  let clears = 0
  on('command.register', () => ({ value: { command: 'pastel-theme' } }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => (store.set(e.key, e.value), { value: undefined }))
  on('theme.set', () => (sets++, drawn))
  on('theme.clear', () => (clears++, { value: { isDrawn: false, reason: 'cleared' } }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets).toBe(1)

  const off = await $.command.run(RUN)
  expect(clears).toBe(1)
  expect(JSON.stringify(off)).toContain('desligada')

  const back = await $.command.run(RUN)
  expect(sets).toBe(2)
  expect(JSON.stringify(back)).toContain('ligada')
})

test('the backdrop draws the pastel scene on desktop and mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'pastel-theme',
      component: 'Backdrop',
      requestId: 'backdrop',
      surface,
      props: { scene: 'kawaii-keyboard', plugin: 'pastel-theme', glass: { blur: 22, opacity: 0.55 } },
    })
    expect(await ui.find({ type: 'Svg' })).toBeTruthy()
    await ui.unmount()
  }
})
