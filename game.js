// Help reports the loaded asset version, independent of the save format.
const gameVersion = new URL(document.currentScript.src).searchParams.get('v')
const $ = (id) => document.getElementById(id)
const paths = [
  'M4 4h16v13H4z M8 21h8 M12 17v4 M9 9v1 M15 9v1 M10 13h4',
  'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
  'M7 9h10v7l-3 4h-4l-3-4z M9 9V6h6v3 M9 6L6 3 M15 6l3-3 M3 9l4 2 M21 9l-4 2 M3 14h4 M21 14h-4 M3 20l4-4 M21 20l-4-4 M12 13v6',
  'M2 5h20v14H2z M6 12h.2 M18 12h.2 M10 9h4v6h-4z',
  'M2 6h20v13H2z M5 10h2m2 0h2m2 0h2m2 0h2 M5 13h2m2 0h2m2 0h2m2 0h2 M8 16h8',
  'M4 4h16v16H4z M7 12l4 4 7-8',
  'M12 1v6M9 2h6 M3 8h18v12H3z M7 12v3 M17 12v3 M10 17h4',
  'M4 8h16v12H4z M8 12v2 M16 12v2 M9 17h6 M9 5h12v11 M12 2h11v10',
  'M3 11l5-6v4h8l4 4v5 M21 13l-5 6v-4H8l-4-4V6',
]
function icon(i) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="' +
    [
      '#c8a4ff',
      '#95dafa',
      '#ff885f',
      '#82efbd',
      '#ffbb77',
      '#82efbd',
      '#95dafa',
      '#cca9ff',
      '#ff936c',
    ][i] +
    '" stroke-width="2"><path d="' +
    paths[i] +
    '"/></svg>'
  )
}
setupDock()
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const menu = $('menu')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false
})
function beep(freq, duration = 0.045) {
  if (!sound || !window.AudioContext) return
  context ??= new AudioContext()
  const osc = context.createOscillator(),
    gain = context.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  gain.gain.value = 0.12
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
  osc.connect(gain).connect(context.destination)
  osc.start()
  osc.stop(context.currentTime + duration)
}
const keys = {}
function makeRow(labels, codes) {
  const row = document.createElement('div')
  row.className = 'keys'
  labels.split(' ').forEach((label, i) => {
    let id =
      codes[i] || (label.match(/^[A-Z]$/) ? 'Key' + label : 'Digit' + label)
    const btn = document.createElement('button')
    btn.className =
      'key' +
      (label.length > 1 ? ' mod' : '') +
      (['Enter', 'Space'].includes(id) ? ' accent' : '')
    btn.style.setProperty(
      '--w',
      {
        Backspace: 2,
        Tab: 1.5,
        CapsLock: 1.8,
        Enter: 2.2,
        ShiftLeft: 2.4,
        ShiftRight: 2.6,
        Space: 7,
      }[id] || 1,
    )
    btn.textContent = label
    btn.tabIndex = -1
    btn.onpointerdown = (e) => {
      if (e.button === 0) {
        e.preventDefault()
        type(id)
      }
    }
    btn.onclick = (e) => {
      if (!e.detail) type(id)
    }
    keys[id] = btn
    row.append(btn)
  })
  $('keyboard').append(row)
}
makeRow('1 2 3 4 5 6 7 8 9 0 - = ⌫', {
  10: 'Minus',
  11: 'Equal',
  12: 'Backspace',
})
makeRow('Tab Q W E R T Y U I O P [ ] \\', {
  0: 'Tab',
  11: 'BracketLeft',
  12: 'BracketRight',
  13: 'Backslash',
})
makeRow("Caps A S D F G H J K L ; ' Enter", {
  0: 'CapsLock',
  10: 'Semicolon',
  11: 'Quote',
  12: 'Enter',
})
makeRow('Shift Z X C V B N M , . / Shift', {
  0: 'ShiftLeft',
  8: 'Comma',
  9: 'Period',
  10: 'Slash',
  11: 'ShiftRight',
})
makeRow('Ctrl Alt ⌘ Space ⌘ ← ↑ ↓ →', [
  'ControlLeft',
  'AltLeft',
  'MetaLeft',
  'Space',
  'MetaRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'ArrowRight',
])
keys.Space.insertAdjacentHTML('beforeend', '<span id="keyLevel"></span>')
const keyList = Object.values(keys)
function flash(id) {
  const btn = keys[id] || keyList[Math.floor(Math.random() * keyList.length)]
  btn.classList.add('down')
  clearTimeout(btn.timer)
  btn.timer = setTimeout(() => btn.classList.remove('down'), 130)
}
const key = 'linesOfWork2',
  dialog = $('modal')
let awaySince = 0,
  s = initial(),
  sound = true,
  context,
  tab = 0,
  dirty = false,
  storageOK = true
try {
  const data = JSON.parse(localStorage.getItem(key))
  if (data) {
    s = { ...initial(), ...data.s }
    if (!data.s.version) {
      // Existing saves keep their tools and progress. AI tiers now start later.
      s.up[2] = s.up[2] ? Math.max(1, s.up[2] - 5) : 0
      s.up[3] = s.up[3] ? Math.max(1, s.up[3] - 6) : 0
      s.up.push(0, 0)
    }
    if ((data.s.version ?? 0) < 4) {
      s.crew = Array.from({ length: s.up[4] }, (_, n) => recruit(n, n % 2))
      s.owned = research
        .map((r, i) => i)
        .filter((i) => i < 7 && s.stars >= research[i].stars[0])
      const old = s.history.filter((r) => !r.repeat)
      s.products = old.flatMap((r, i) =>
        r.retained ? [{ ...makeProduct(r), age: old.length - i - 1 }] : [],
      )
      if (s.phase === 'end') s.ending = 'replaced'
    }
    if (!data.s.perks || (data.s.version ?? 0) < 4) {
      s.perks = research.map((_, i) => Number(s.owned?.includes(i) ?? false))
      s.perks[0] = Math.max(s.perks[0], s.duck || 0)
    }
    s.perks[8] ??= 0
    s.letters = s.letters.filter((m) => m.id !== 'flags' && m.id !== 'profiler')
    delete s.queue
    delete s.autoRepeat
    if (s.endingLog.includes('acquired')) s.offerRead = true
    s.up[7] ??= 0
    s.skills[3] ??= 0
    awaySince = data.awaySince || 0
    s.version = data.s.version ?? 1
    delete s.owned
    delete s.duck
    if (data.s.keepRights == null)
      s.keepRights = !!(
        s.license || s.history.findLast((r) => !r.repeat)?.retained
      )
    if (data.s.riskSum != null && s.repeatId != null && s.phase === 'review')
      s.done = activeJob(s).target
    migrateBuild(s)
    if (data.s.playSeconds == null)
      s.playSeconds = s.history.reduce((sum, r) => sum + (r.seconds || 0), s.seconds || 0)
    const oldRoles = s.staff.flatMap((count, i) => Array(count).fill(i))
    s.crew.forEach((c, i) => (c.role ??= oldRoles[i] ?? 0))
    migrateSales(s)
    if (s.leader === 1 && s.done && !s.startRoles)
      s.startRoles = s.crew.map(c => c.role)
    delete s.riskSum
    sound = data.sound ?? sound
  }
} catch {
  storageOK = false
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ s, sound, awaySince }))
    dirty = false
  } catch {
    storageOK = false
  }
}
function workOpen() {
  return (
    !resetDialog.open &&
    !menu.open &&
    !dialog.open &&
    (s.phase === 'build' || (s.phase === 'review' && s.bugs > 0))
  )
}
function leaveDesk() {
  if (!awaySince && workOpen() && (s.up[4] || s.up[3])) awaySince = Date.now()
  save()
}
function resumeDesk() {
  if (!awaySince || document.hidden) return
  const before = s.seconds
  advanceAway(s, (Date.now() - awaySince) / 1000)
  s.playSeconds += s.seconds - before
  awaySince = 0
  samples = []
  prev = performance.now()
  save()
  render()
}
window.addEventListener('pagehide', leaveDesk)
window.addEventListener('pageshow', resumeDesk)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leaveDesk()
  else resumeDesk()
})
const fmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const short = (n) =>
  n >= 1e4
    ? n.toLocaleString('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1,
      })
    : fmt(n)
const currency = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
  roundingMode: 'trunc',
})
const money = (n) => '$' + (Math.abs(n) < 10000 ? fmt(n) : currency.format(n))
const pc = (n) => fmt(n * 100) + '%'
const pair = (a, b, cls = '') =>
  '<div class="row ' + cls + '"><span>' + a + '</span><b>' + b + '</b></div>'
const btn = (id, label, style = '', off = false) =>
  '<button class="small ' +
  style +
  '" id="' +
  id +
  '" ' +
  (off ? 'disabled' : '') +
  '>' +
  label +
  '</button>'
const on = (id, fn) =>
  ($(id).onclick = (e) => {
    e.currentTarget.blur()
    fn()
  })
const clock = (n) => Math.floor(n / 60) + 'm ' + Math.floor(n % 60) + 's'
// Pause the monitor and keyboard only. Desk tools stay inspectable.
function fitDialogs() {
  const bounds = $('crt').getBoundingClientRect()
  const root = document.documentElement.style
  for (const prop of ['left', 'top', 'width', 'height'])
    root.setProperty('--crt-' + prop, bounds[prop] + 'px')
}
new ResizeObserver(fitDialogs).observe($('crt'))
window.addEventListener('resize', fitDialogs)
window.addEventListener('scroll', fitDialogs)
function show(html, escape = false) {
  fitDialogs()
  dialog.innerHTML = html
  dialog.oncancel = (e) => {
    if (!escape) e.preventDefault()
  }
  if (!dialog.open) {
    $('monitor').inert = $('keyboard').inert = true
    dialog.show()
  }
  dialog.scrollTop = 0
  dialog.tabIndex = -1
  dialog.focus()
}
function closeModal() {
  $('monitor').inert = $('keyboard').inert = false
  dialog.close()
  dialog.replaceChildren()
  document.activeElement.blur()
}
s.policy ??= [0, 0, 0]
let flashText = '',
  expires = 0
function notice(text) {
  flashText = text
  expires = Date.now() + 2200
}
function outputFeedback(before, bugs, ai) {
  const lines = s.total - before,
    added = s.bugs - bugs
  if (lines <= 0) return
  const p = document.createElement('span')
  p.className = 'pop'
  const gain = document.createElement('b')
  gain.textContent =
    (s.ai > ai ? 'AI ' : '') +
    '+' +
    short(lines) +
    (lines === 1 ? ' line' : ' lines')
  p.append(gain)
  if (added > 0) {
    const defects = document.createElement('b')
    defects.textContent = '+' + short(added) + (added === 1 ? ' bug' : ' bugs')
    p.append(defects)
  }
  $('editor').querySelector('.pop')?.remove()
  $('editor').append(p)
  setTimeout(() => p.remove(), 770)
}
// Keep the impact, particles and replacement sprite on the same origin.
function squash(count) {
  const clean = s.phase === 'review' && !s.bugs
  const badge = $('bugIcon')
  const burst = document.createElement('span')
  burst.className = 'impact'
  const amount = document.createElement('b')
  amount.textContent = '−' + short(count)
  burst.append(amount)
  $('swarm').replaceChildren(burst)
  setTimeout(() => burst.remove(), 550)
  if (sound) beep(clean ? 1050 : 520, clean ? 0.19 : 0.075)
  if (reducedMotion.matches) return
  const duration = clean ? 470 : 290
  const sprite = badge.querySelector('.beetle')
  sprite.getAnimations().forEach((a) => a.cancel())
  sprite.animate(
    [
      { transform: 'scale(.88,1.12)', opacity: 1 },
      { transform: 'scale(1.5,.16)', opacity: 1, offset: 0.21 },
      { transform: 'scale(.08)', opacity: 0, offset: 0.36 },
      { transform: 'scale(.08)', opacity: 0, offset: 0.55 },
      { transform: 'scale(1.17)', opacity: clean ? 0 : 1, offset: 0.86 },
      { transform: 'scale(1)', opacity: clean ? 0 : 1 },
    ],
    { duration, easing: 'ease-out' },
  )
  if (clean)
    badge.querySelector('.check').animate(
      [
        { opacity: 0, transform: 'scale(0)' },
        { opacity: 1, transform: 'scale(1.4)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { delay: 95, duration: 290, fill: 'backwards' },
    )
  $('bugs').animate(
    [{ color: '#fff', textShadow: '0 0 8px #afffc7' }, { textShadow: 'none' }],
    { duration },
  )
  for (let i = 0; i < 12; i++) {
    const spark = document.createElement('i')
    burst.append(spark)
    const angle = (i * Math.PI) / 6
    const radius = (clean ? 2.45 : 1.75) * (i % 2 ? 0.65 : 1)
    spark.animate(
      [
        { transform: 'scale(0)', opacity: 1 },
        { transform: 'scale(1)', opacity: 1, offset: 0.14 },
        {
          transform:
            'translate(' +
            Math.cos(angle) * radius +
            'em,' +
            Math.sin(angle) * radius +
            'em) scale(.25)',
          opacity: 0,
        },
      ],
      {
        delay: 45,
        duration: clean ? 440 : 285,
        fill: 'both',
        easing: 'ease-out',
      },
    )
  }
}
function type(id) {
  if (s.phase === 'end') {
    if ($('denied'))
      $('denied').textContent =
        s.ending === 'independent'
          ? '> New support ticket.'
          : '> Permission denied.'
    return
  }
  if (dialog.open || s.phase === 'choose' || (s.phase === 'review' && !s.bugs))
    return
  menu.open = false
  if (!$('apps').hidden) home()
  flash(id)
  beep(255 + Math.random() * 180)
  const before = s.total,
    bugs = s.bugs,
    ai = s.ai
  tap(s)
  if (s.bugs < bugs) squash(bugs - s.bugs)
  outputFeedback(before, bugs, ai)
  if (s.taps % 8 === 0 && s.up[2] && s.bugs) beep(690, 0.12)
  update()
}
// A second dialog leaves any promotion, licensing or ending decision intact on cancel.
const resetDialog = $('resetDialog')
function askReset() {
  fitDialogs()
  if (!resetDialog.open) resetDialog.showModal()
}
on('cancelReset', () => resetDialog.close())
on('confirmReset', () => {
  resetDialog.close()
  restart([])
  showTitle()
})
document.addEventListener('keydown', (e) => {
  if (resetDialog.open) return
  if (dialog.open && e.key === 'Escape') {
    e.preventDefault()
    if (dialog.dispatchEvent(new Event('cancel', { cancelable: true })))
      closeModal()
    return
  }
  if (menu.open && e.key === 'Escape') {
    menu.open = false
    return
  }
  if (e.key === 'Escape' && !dialog.open && !$('apps').hidden) {
    home()
    return
  }
  if (
    e.repeat ||
    e.isComposing ||
    e.key === 'Tab' ||
    e.key === 'Escape' ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    /^F\d+$/.test(e.key)
  )
    return
  if (
    (e.key === 'Enter' || e.code === 'Space') &&
    document.activeElement.matches('button:focus-visible,summary:focus-visible')
  )
    return
  if (s.phase === 'choose' || (dialog.open && s.phase !== 'end')) return
  e.preventDefault()
  type(e.code)
})
// A few handwritten comments on first contracts only.
const sourceNotes = new Map([
  ['Café Menu Page', 'soup is hardcoded'],
  ['Lost & Found Board', 'TODO explain this'],
  ['Shift Planner', 'TODO handle Sundays'],
  ['Parking Meter', 'round up. always.'],
  ['Meeting Summarizer', 'return "no decision"'],
  ['Cloud Drive', 'backup of backup'],
  ['Cozy Farm', 'do not round cows'],
  ['Open World RPG', 'door is load-bearing'],
  ['Robot Warehouse', 'forklift has admin'],
  ['Robot Parliament', 'await majority()'],
  ['Mars Habitat', 'do not pause on blur'],
  ['Human Override', 'deprecated'],
])
function editor(j) {
  const fn = j.name.replace(/[^A-Za-z]/g, '')
  const written = s.done + (s.phase === 'review' ? s.found - s.bugs : 0)
  const nouns = [
    'session',
    'draft',
    'user',
    'build',
    'config',
    'token',
    'item',
    'client',
    'page',
    'order',
    'queue',
    'report',
    'result',
  ]
  let html = ''
  for (let i = Math.max(0, written - 24); i <= written; i++) {
    const seed = Math.imul(i + 1, 2654435761) >>> 0
    const name = nouns[(seed >>> 8) % nouns.length]
    const method = [
      'sync',
      'fetch',
      'load',
      'save',
      'check',
      'render',
      'parse',
      'queue',
    ][(seed >>> 15) % 8]
    const id = seed % 997
    const samples = [
      'const ' + name + ' = ' + method + '(' + id + ');',
      '  if (!' + name + ') return;',
      'await ' + name + '.' + method + '();',
      '  cache.set(' + id + ', ' + name + ');',
      'function ' + method + '_' + id + '() {',
      '  return ' + name + '.map(run);',
      '} // ' + fn + ' #' + id,
      '  log("' + method + ' ' + name + '");',
      'async function ' + method + '(' + name + ') {',
      '  flags.enable("' + name + '");',
      '  assert(' + name + '.ready);',
      '  return await ' + method + '(' + name + ');',
      '  ' + name + '.push(task' + id + ');',
      '  // TODO remove ' + name + ' v' + id,
    ]
    let str =
      i === 0
        ? 'function build' + fn + '() {'
        : i >= s.done && s.phase === 'review'
          ? 'test("fix #' + (i - s.done + 1) + '", ' + method + ');'
          : samples[(seed >>> 13) % samples.length]
    if (i === 1 && (s.phase !== 'review' || s.done > i)) {
      if (s.repeatId == null && sourceNotes.has(j.name)) str = '// ' + sourceNotes.get(j.name)
      if (s.repeatId != null && s.history.length && !s.history.some(r => r.repeat))
        str = '// git blame: you'
    }
    if (i === written)
      str = str.slice(
        0,
        Math.ceil(str.length * (s.phase === 'review' ? s.repair : s.part)),
      )
    html +=
      '<i>' +
      String(i + 1).padStart(2, '0') +
      '</i>' +
      str
        .replace(/function|const|return|if/g, '<b>$&</b>')
        .replace(/".*?"/g, '<span>$&</span>') +
      (i === written ? '<em class="cursor"></em>' : '\n')
  }
  if (!s.done && !s.part) {
    html = '<i>01</i>// Type to start<em class="cursor"></em>'
  }
  $('editor').classList.toggle('active', !!(s.done || s.part))
  $('code').innerHTML = html
  $('code').scrollTop = $('code').scrollHeight
  $('face').setAttribute(
    'd',
    s.phase === 'review' && !s.bugs
      ? 'M10 9V7h4v2h-1V8h-2v1zM20 9V7h4v2h-1V8h-2v1zM14 11h1v1h4v-1h1v2h-6z'
      : 'M11 7h2v3h-2zm10 0h2v3h-2zm-6 4h4v1h-4z',
  )
}
const buttons = track.map((title, i) => {
  const b = document.createElement('button')
  b.className = 'buy'
  b.id = 'tool' + i
  b.innerHTML =
    icon([4, 5, 6, 7, 0, 1, 2, 3][i]) +
    '<div>' +
    title +
    '<small></small></div><div class="cost"></div>'
  b.onclick = () => {
    b.blur()
    if (i === 4) return interview()
    if (!buy(s, i)) return
    beep(630, 0.15)
    notice(title + ' upgraded')

    render()
    save()
  }
  $('shop').append(b)
  return b
})
function shop() {
  buttons.forEach((b, i) => {
    const n = s.up[i],
      price = shopPrice(s, i),
      next = { ...s, up: s.up.slice() }
    next.up[i]++
    const showOutput = lateProjectScale(s) > 0 && [0, 5, 7].includes(i)
    const autoGain = i === 0 || i === 5 || showOutput ? passive(next) - passive(s) : 0
    const automatic =
      autoGain > 0
        ? ' · +' + short(autoGain) + ' auto lines/s'
        : s.up[4]
          ? ' · Faster team builds'
          : ''
    const effects = [
      'Base ' +
        short(manualBase(s)) +
        ' → ' +
        short(manualBase(next)) +
        ' lines/press' +
        automatic,
      '−6% bug risk' + (!n ? ' · +' + testLines + ' test lines/press' : '') +
        ([4, 10].includes(n) ? ' · +1★ quality' : ''),
      '+' + short(burstSize(next) - burstSize(s)) + ' lines / 8 presses',
      '+' + short(passive(next) - passive(s)) + ' lines/sec',
      '+' +
        short(engineerRate(s)) +
        ' lines/s · ' +
        pc(wage(s, 1)) +
        '–' +
        pc(wage(s, 0)) +
        ' payroll',
      'Keyboard ×' + editorBoost(n) + ' → ×' + editorBoost(n + 1) + automatic,
      '+12% base fixing power',
      'Lines written ×' +
        fmt(serverBoost(n)) +
        ' → ×' +
        fmt(serverBoost(n + 1)) +
        ' · +5% automatic lines after 5s idle',
    ]
    const effect = showOutput
      ? short(tapSize(s)) + ' → ' + short(tapSize(next)) + ' lines/press' + automatic +
        (i === 7 ? ' · +5% idle output' : '')
      : effects[i]
    // Compare with the first quote seen for this exact tier, including AI repricing.
    if (Number.isFinite(price) && eligible(s, i) && s.listPrices[i]?.tier !== n)
      s.listPrices[i] = { tier: n, price }
    const full = s.listPrices[i]?.price
    const locked = !eligible(s, i)
    b.disabled = locked || s.cash < price || (i === 4 && s.phase === 'review')
    b.style.order = [0, 1, 5, 6, 4, 2, 3, 7][i]
    b.hidden = locked && (!n || (i === 4 && s.job < unlock[4][0]))
    const maxed = !Number.isFinite(price)
    const waitForJob = i === 4 && s.phase === 'review'

    b.classList.toggle('ready', !b.disabled)
    b.style.setProperty(
      '--saved',
      locked ? '0%' : Math.min(100, (s.cash / price) * 100) + '%',
    )
    b.querySelector('small').textContent = maxed
      ? 'Fully upgraded'
      : waitForJob
        ? 'Hire after shipping'
        : effect
    if (maxed && b.parentElement !== $('installed')) $('installed').append(b)
    if (!maxed && b.parentElement !== $('shop')) $('shop').append(b)
    b.lastChild.innerHTML = maxed
      ? 'Max'
      : (full > price ? '<del>' + money(full) + '</del> ' : '') + money(price)
    b.lastChild.title = maxed ? '' : '$' + fmt(price)
    b.querySelector('div').firstChild.textContent =
      track[i] + (n ? ' · Lv ' + n + (!locked ? ' → ' + (n + 1) : '') : '')
  })

  for (const b of $('specials').querySelectorAll('button')) {
    if (!Number.isFinite(priceOf(s, Number(b.id.slice(4)))))
      $('installed').append(b)
  }
  $('maxed').hidden = !$('installed').childElementCount
}
function home() {
  highlighted.clear()
  $('apps').hidden = true
  $('projectApp').hidden = false
  $('home').classList.remove('notify')
  $('home').classList.add('selected')
  $('home').setAttribute('aria-current', 'page')
  for (const b of $('tabs').children) b.removeAttribute('aria-current')
  for (const button of $('tabs').children) button.classList.remove('selected')
}
on('home', home)
function indicators() {
  $('tabs').children[3].classList.toggle('notify', unused(s) > 0 && planning(s))
  $('home').classList.toggle(
    'notify',
    s.phase === 'review' && !$('apps').hidden,
  )
  const inbox = $('tabs').children[4]
  const mail = !!(
    $('letters').childElementCount ||
    $('news').childElementCount ||
    $('issue').childElementCount ||
    (!$('offer').hidden && !s.offerRead)
  )
  if (mail) s.inboxSeen = true
  inbox.hidden = false
  $('tabs').children[2].classList.toggle('notify',
    s.products.some(p => rent(p) < 0 || (primeSale(p) && cycle(p) === 5)))
  $('emptyInbox').hidden = mail || !$('offer').hidden
  $('tabs').children[0].classList.toggle(
    'notify',
    !!document.querySelector(
      '#shop button:not([hidden]):enabled,#specials button:enabled',
    ),
  )
  inbox.classList.toggle('notify', mail)

  if (!$('apps').hidden && $('tabs').children[tab].hidden) home()
}
function selectTab(i) {
  tab = i
  ;['tools', 'studio', 'lab', 'skills', 'inbox', 'awards'].forEach((id, n) => {
    $(id).hidden = n !== tab
    $('tabs').children[n].classList.toggle(
      'selected',
      !$('apps').hidden && n === tab,
    )
  })
  if (i === 1) studio()
  if (i === 2) portfolio()
  if (i === 3) skillTree()
  if (i === 5 && !$('apps').hidden) $('unlocks').replaceChildren()
  if (i === 4) {
    updateOffer()
    if (!$('apps').hidden) $('requests').replaceChildren()
    issueKey = null
    issue()
  }
  highlightOptions()
}
Array.from($('tabs').children).forEach(
  (b, i) =>
    (b.onclick = () => {
      b.blur()
      if (!$('apps').hidden && tab === i) return home()
      $('projectApp').hidden = true
      $('apps').hidden = false
      $('home').classList.remove('selected')
      $('home').removeAttribute('aria-current')
      for (const button of $('tabs').children)
        button.removeAttribute('aria-current')
      b.setAttribute('aria-current', 'page')
      $('apps').scrollTop = 0
      selectTab(i)
      indicators()
      // Bring the first new control into view, even on a short phone screen.
      const first = [...$('apps').querySelectorAll('.justUnlocked')]
        .find(el => el.getClientRects().length)
      first?.scrollIntoView({ block: 'nearest' })
    }),
)
// The dock marks unvisited options. Keep their outlines through redraws
// while the player reads the panel, including mobile branch switches.
let openPanel = -1
const highlighted = new Set()
function highlightOptions() {
  const panel = $('apps').hidden ? -1 : tab
  if (panel !== openPanel) highlighted.clear()
  openPanel = panel
  const options = Array.from($('tabs').children, () => [])
  const add = (i, key, selector) => options[i].push([key, selector])
  buttons.forEach((_, i) => {
    if (eligible(s, i)) add(0, 'tool' + i, '#tool' + i)
  })
  research.forEach((_, i) => {
    if (offered(s, i)) add(0, 'perk' + i + '-' + s.perks[i], '#perk' + i)
  })
  for (const c of combos)
    if (s.synergies[c.id]) add(0, 'combo-' + c.id, '#combos')
  for (const i of [1, 2])
    if (has(s, i + 2)) add(1, 'mode' + i, '#mode' + i)
  if (has(s, 8)) add(1, 'bot' + s.perks[8], '#botClock')
  if (s.leader != null && s.up[4]) add(1, 'leader', '#teamStatus')
  s.crew.forEach((c, i) => {
    if (!c.training) add(1, 'train' + i, '#course' + i)
  })
  if (s.up[4] && s.skills[3]) {
    add(1, 'orders', '#inboxOrders')
    if (delegated(s)) add(1, 'reviews', '#keepReviews')
    if (slots(s) === 2) add(1, 'secondSlot', '.rulePanel')
    for (const id of availableRules())
      add(1, 'rule-' + id, '[data-rule="' + id + '"]')
  }
  for (const p of s.products) {
    if (p.outage || p.updates < 3)
      add(2, (p.outage ? 'restore' : 'grow') + p.id, '#update' + p.id)
    if (p.age >= 3) add(2, 'sell' + p.id, '#sell' + p.id)
  }
  for (let i = 0; i < (s.up[4] ? 4 : 3); i++)
    for (let j = 0; j < visibleTiers(s); j++)
      add(3, 'skill' + i + '-' + j,
        '[data-track="' + i + '"],[data-branch="' + i + '"][data-tier="' + j + '"]')
  if (!$('offer').hidden) add(4, 'offer', '#offer')
  for (const button of $('letters').querySelectorAll('[data-combo]'))
    add(4, 'mail-' + button.dataset.combo, '[data-combo="' + button.dataset.combo + '"]')
  for (const trophy of $('trophies').children)
    add(5, 'badge-' + trophy.dataset.badge, '[data-badge="' + trophy.dataset.badge + '"]')

  // Existing saves start with familiar options read. Preserve pending
  // Studio news and surface the new fourth bot level on migration.
  if (!s.seenOptions) {
    highlighted.clear()
    s.seenOptions = options.flatMap((group, i) =>
      i === 1 && s.studioNews ? [] : group.map(([key]) => key).filter(key => key !== 'perk8-3'))
    delete s.studioNews
    dirty = true
  }
  const seen = new Set(s.seenOptions)
  for (const el of $('apps').querySelectorAll('.justUnlocked'))
    el.classList.remove('justUnlocked')
  options.forEach((group, i) => {
    const button = $('tabs').children[i]
    const pending = group.some(([key]) => !seen.has(key))
    button.classList.toggle('hasNew', pending && panel !== i)
    button.dataset.label ??= button.title
    button.title = button.dataset.label + (pending && panel !== i ? ' · New' : '')
    button.setAttribute('aria-label', button.title)
    if (panel !== i) return
    for (const [key, selector] of group) {
      if (!seen.has(key)) {
        highlighted.add(key)
        s.seenOptions.push(key)
      }
      if (highlighted.has(key))
        for (const el of $('apps').querySelectorAll(selector)) el.classList.add('justUnlocked')
    }
    if (pending) save()
  })
}
function availableRules() {
  return Object.keys(ruleLevels).filter(id =>
    ruleLevels[id] <= s.skills[3] && (id !== 'batch' || s.up[2]))
}
function rulePanel() {
  const current = activeRules(s)
  const labels = {
    bid: [
      'Minimum bonus',
      'Take extra lines instead of a bonus below ' + s.rushFloor + '%.',
    ],
    guard: [
      'Bugs first',
      'Override orders and audit at about 1 bug per ' +
        fmt(Math.round(1 / (density(s) * 0.65))) + ' lines or worse.',
    ],
    release: [
      'Faster repairs',
      'An engineer doubles automatic fixes after coding.',
    ],
    batch: [
      'Double AI prompts',
      'Get twice the lines from automatic prompts when bug risk is below ' +
        pc(density(s) * 0.35) + '.',
    ],
  }
  return (
    '<div class="rulePanel">' +
    pair('Policies', current.length + ' of ' + slots(s) + ' on') +
    '<small>' + (current.length === slots(s)
      ? 'Turn one off to switch policies.'
      : 'Tap a policy to turn it on.') + '</small>' +
    availableRules()
      .map(id => [id, labels[id]])
      .map(([id, [name, desc]]) => {
        const selected = current.includes(id)
        const inactive =
          id === 'bid' && ![2, 3].includes(s.orders)
            ? 'Choose Fees or Stars first to use this.'
            : id === 'guard' && s.orders === -1
              ? 'Switch off Manual to use this.'
              : id === 'release' && !s.staff[0]
                ? 'Assign someone to Engineering.'
                : ''
        return (
          '<button data-rule="' +
          id +
          '" aria-pressed="' +
          selected +
          '" ' +
          (!selected && current.length >= slots(s) ? 'disabled' : '') +
          '><b>' +
          (selected ? '✓ ' : '') +
          name +
          '</b><small>' +
          desc +
          (inactive ? ' ' + inactive : '') +
          '</small></button>' +
          (id === 'bid' && selected
            ? '<div class="switch orders">' +
              [...new Set([24, 30, 36, 42, s.rushFloor])]
                .sort((a, b) => a - b)
                .map(
                  (n) =>
                    '<button data-floor="' +
                    n +
                    '" aria-pressed="' +
                    (s.rushFloor === n) +
                    '" class="' +
                    (s.rushFloor === n ? 'selected' : '') +
                    '">' +
                    n +
                    '%</button>',
                )
                .join('') +
              '</div>'
            : '')
        )
      })
      .join('') +
    '</div>'
  )
}
function ordersPanel() {
  if (!s.up[4]) return ''
  const note =
    '<p>Your team works across tabs and for up to 2 hours away. You decide when to ship.</p>'
  if (!s.skills[3])
    return (
      '<p>Unlock Delegation in Specializations to automate Inbox requests.</p>' +
      note
    )
  const idle = { ...s, phase: 'build', idle: 6, boost: 0, coaching: 0 }
  const rate = passive(idle) + (s.skills[3] >= 3 ? idleBurst(s) / 6 : 0)
  const descriptions = [
    'Choose each request yourself.',
    s.skills[0] >= 2
      ? 'Favor extra lines. Reused code has normal bug risk.'
      : 'Favor extra lines. Some shortcuts cost money.',
    'Always audit. The first audit can add 1★.',
    'Take the cash bonus whenever possible.',
    'Audit if it adds 1★. Otherwise take the cash bonus.',
  ]
  return (
    pair('After 5s idle', short(rate) + ' lines/s avg.') +
    (s.skills[3] >= 3 && s.up[2]
      ? pair('Auto-prompt', short(idleBurst(s)) + ' lines / 6s')
      : '') +
    (coverage(s) && s.up[3]
      ? pair('Team leads', '+' + pc(coverage(s)) + ' agent speed')
      : '') +
    '<p>Inbox replies · <span id="handled">' +
    s.orderResults.length +
    '</span> handled</p><div class="switch orders" id="inboxOrders">' +
    ['Manual', 'Speed', 'Quality', 'Fees', 'Stars first']
      .map(
        (label, i) =>
          '<button id="order' +
          i +
          '" aria-pressed="' +
          (s.orders === i - 1) +
          '" class="' +
          (s.orders === i - 1 ? 'selected' : '') +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div><p>' +
    descriptions[s.orders + 1] +
    '</p>' +
    (delegated(s) ? '<button class="small" id="keepReviews">' +
      (s.keepReviews ? '☑' : '☐') + ' Answer code reviews myself</button>' : '') +
    rulePanel() +
    note
  )
}
function studio() {
  $('studio').innerHTML =
    pair('<h2>Studio</h2>', s.up[4] + ' staff') +
    '<p>' +
    (s.up[4]
      ? 'Payroll ' +
        pc(payrollRate(s)) +
        (s.skills[3] >= 2 ? ' (30% off)' : '') +
        ' · <span id="salesStatus"></span>'
      : 'No employees') +
    '</p>' +
    ordersPanel() +
    (has(s, 3) || has(s, 4)
      ? '<p>Build mode</p><div class="switch">' +
        modes
          .map((name, i) =>
            i && !has(s, i + 2)
              ? ''
              : '<button id="mode' +
                i +
                '" class="' +
                (s.mode === i ? 'selected' : '') +
                '" ' +
                (i && !has(s, i + 2) ? 'disabled' : '') +
                '>' +
                name +
                '</button>',
          )
          .join('') +
        '</div>' +
        '<p>' +
        [
          'Normal speed and risk.',
          perkText(3, s.perks[3] || 1),
          perkText(4, s.perks[4] || 1),
        ][s.mode] +
        '</p>'
      : '') +
    (has(s, 8)
      ? pair(
          'Maintenance bot Lv ' + s.perks[8] + ' · +' + s.maintenanceStars + '★',
          '<span id="botClock"></span>',
        ) +
        '<small>Replays every ' + botInterval(s) + 's · Earns stars only' +
        (s.lastMaintained
          ? ' · Last ' +
            jobs[s.lastMaintained.id].name +
            ' +' +
            s.lastMaintained.gain +
            '★'
          : '') +
        '</small>'
      : '') +
    (s.leader != null ? '<small class="mint" id="teamStatus"></small>' : '') +
    '<div id="roster"></div>' +
    pair(
      'Human contribution',
      '<span id="studioHuman">' + pc(human(s) / 100) + '</span>',
    ) +
    (s.leader != null ? '<p><b>' + leadership[s.leader].join('</b> · ') + '</p>' : '') +
    policies
      .map(([name, perk], i) =>
        s.policy[i] ? '<p><b>' + name + (s.policy[i] > 1 ? ' × ' + s.policy[i] : '') + '</b> · ' + perk + '</p>' : '',
      )
      .join('')
  modes.forEach(
    (name, i) =>
      $('mode' + i) &&
      on('mode' + i, () => {
        s.mode = i
        render()
        save()
      }),
  )
  if (s.skills[3])
    for (let i = 0; i < 5; i++)
      on('order' + i, () => {
        s.orders = i - 1
        selectTab(1)
        save()
      })
  for (const button of $('studio').querySelectorAll('[data-rule],[data-floor]'))
    button.onclick = () => {
      if (button.dataset.rule) toggleRule(s, button.dataset.rule)
      else s.rushFloor = Number(button.dataset.floor)
      selectTab(1)
      save()
    }
  if ($('keepReviews')) {
    $('keepReviews').setAttribute('aria-pressed', String(s.keepReviews))
    on('keepReviews', () => {
      s.keepReviews = !s.keepReviews
      selectTab(1)
      issue()
      save()
    })
  }
  updateBotClock()
  employees()
  updateTeamStatus()
}
function briefChoice(id, label, effects = [], outcome = '', disabled = false) {
  return (
    '<button type="button" class="choice" id="' + id + '"' +
    (disabled ? ' disabled>' : '>') +
    '<span class="choiceCopy"><strong>' + label + '</strong>' +
    (effects.length
      ? '<span class="choiceEffects">' +
        effects.map((effect) => '<small>' + effect + '</small>').join('') +
        '</span>'
      : '') +
    '</span>' + outcome +
    '<span class="choiceArrow" aria-hidden="true">›</span></button>'
  )
}
function briefOutcome(stars, net, best = 0) {
  return (
    '<span class="briefStats choiceOutcome"><span class="briefRating">' +
    stars + '★' + (best && stars > best ? ' (+' + (stars - best) + '★)' : '') +
    '</span><span class="briefPayout">' + money(net) + '</span></span>'
  )
}
function briefProjectName() {
  const job = activeJob(s)
  return projectIcons[s.repeatId ?? s.job] + '<span>' + job.name + '</span>'
}
function briefProjectStats() {
  const job = activeJob(s)
  return [
    short(s.done) + ' / ' + short(job.target) + ' lines',
    short(s.bugs) + (s.bugs === 1 ? ' bug' : ' bugs'),
  ]
}
function briefProject() {
  const [lines, bugs] = briefProjectStats()
  return (
    '<div class="briefProject"><div class="briefProjectName">' +
    briefProjectName() +
    '</div><div class="briefStats"><span class="projectLines">' + lines +
    '</span><span class="projectBugs">' + bugs +
    '</span><span class="briefPayout">' + money(invoice(s).net) +
    ' now</span></div></div>'
  )
}
function showQuestion(q) {
  const name = activeJob(s).name
  const perks = '+' + money(q.reward) + ' on delivery · +' + short(q.lines) +
    (q.lines === 1 ? ' bug-free line' : ' bug-free lines') + (s.audited ? '' : ' · Free audit')
  const heading = '<div class="row briefHead"><h2>Code review</h2>' +
    btn('laterBrief', 'Close', 'secondary') + '</div>'
  show(
    heading + briefProject() + '<p class="briefPrompt">' + q.prompt + '</p>' +
    '<p class="briefNote">Correct answer earns ' + perks + '. No penalty for a miss.</p>' +
    '<div class="briefChoices">' +
    q.choices.map((choice, i) => briefChoice('answer' + i, choice)).join('') +
    '</div>',
    true,
  )
  on('laterBrief', closeModal)
  q.choices.forEach((choice, i) => on('answer' + i, () => {
    const id = 'review-' + s.history.length + '-' + s.cancelled
    const result = decision(s, i)
    if (!result) return closeModal()
    const title = result.correct
      ? 'Correct'
      : 'No change to your fee'
    const solution = q.choices[q.correct]
    letter(id, name + ' · Code review', q.prompt + ' ' + solution + '. ' +
      q.explanation + ' ' + (result.correct ? perks : title) + '.', true)
    mailroom()
    update()
    save()
    if (result.correct) beep(800)
    show('<div class="row briefHead"><h2>' + title + '</h2></div>' +
      (result.correct ? '<small>' + perks + '</small>' : '') +
      '<p><b class="mint">' + solution + '</b></p><p>' + q.explanation + '</p>' +
      btn('doneReview', 'Back to work', 'primary'), true)
    on('doneReview', () => { closeModal(); home() })
  }))
}
// Same decisions, different clients. Keep the options and their effects literal.
const clientLines = [
  {
    0: '“Could it work on the bus? We get one bar by the cemetery.”',
    2: '“I clicked twice. The second time was to show you what happened the first time.”',
    5: '“Can you finish by Monday? I have to explain how I made it.”',
    7: '“I hit Save six times. Is it thinking or do I own six now?”',
  },
  {
    0: '“We lose Wi-Fi every time the microwave starts. Lunch is our busiest hour.”',
    1: '“Could you make the totals bigger? We’ve been using the security camera to zoom in.”',
    3: '“We put the mockup on the flyers. Please don’t move anything.”',
    6: '“Can you put the old menu back? The instructions are laminated.”',
  },
  {
    1: '“Can we hide my visits from the visitor count? We just celebrated 100.”',
    3: '“The mockup sold. How much to make the buttons work?”',
    4: '“Could you put AI on the button? That’s the budget we have left.”',
    5: '“Small scheduling issue. The launch party has started.”',
  },
  {
    0: '“Why do I need the internet to lose to my own computer?”',
    2: '“Double-clicking duplicates items. Players have asked us to take our time.”',
    6: '“Players think Buy is Back. Sales would like a second opinion.”',
    7: '“By the time the tip loads I’m already dead.”',
  },
  {
    1: '“The mayor wants a live map. Could his street be a bit greener?”',
    2: '“We pressed Dispatch twice. How do we wave the second one off?”',
    4: '“The AI told a resident to put the pothole in a bag and bring it in.”',
    6: '“Please move the big red button away from Print.”',
  },
  {
    0: '“We lose signal behind the Moon. Apparently it does that every orbit.”',
    3: '“All twelve countries signed off on the screenshot. Including the typo.”',
    5: '“We have nine minutes before we lose the satellite. Sorry, this sat in Drafts.”',
    7: '“It said four minutes remaining when we left Earth.”',
  },
]
const requestLabels = [
  'Offline access', 'Dashboard changes', 'Double-click bug', 'Approve the prototype',
  'Add an AI option', 'Rush delivery', 'Menu changes', 'Loading screen',
]
function clientSubject(state, brief = options(state)) {
  const kind = state.requests?.[state.event]?.kind ?? 0
  const local = clientLines[activeJob(state).rank][kind]
  const showLocal = kind !== 4 || revealedTool(state, 3)
  for (const line of [showLocal && local, brief.title])
    if (line && !state.letters.some(m => m.subject.endsWith(' · ' + line))) return line
  return kind === 4 && !revealedTool(state, 2) ? 'Update the help page' : requestLabels[kind]
}
let issueKey = ''
function issue() {
  const ready = available(s)
  const requestId = [s.history.length, s.repeatId, s.cancelled, s.event].join()
  const key = ready ? [requestId, delegated(s), s.keepReviews].join() : ''
  const stats = () => {
    const briefStats = $('briefStats')
    if (!key || !briefStats) return
    const values = briefProjectStats()
    for (const [i, pill] of Array.from(briefStats.children).entries())
      if (pill.textContent !== values[i]) pill.textContent = values[i]
  }
  if (key === issueKey) return stats()
  issueKey = key
  if (!key) {
    $('requests').replaceChildren()
    $('issue').innerHTML = ''
    return
  }
  const question = questionFor(s)
  const brief = question || options(s)
  const title = question ? question.prompt : clientSubject(s, brief)
  const choices = brief.choices
  if (s.notifiedRequest !== requestId && (question || !delegated(s))) {
    s.notifiedRequest = requestId
    if ($('apps').hidden || tab !== 4)
      corner('requests', (question ? 'Code review · ' : 'New request · ') + activeJob(s).name,
        question ? 'Pick an answer for a bonus. No penalty for a miss.' : title, () => {
        $('tabs').children[4].click()
        $('brief')?.click()
      })
  }
  $('issue').innerHTML =
    '<button type="button" id="brief" class="small briefEntry" aria-haspopup="dialog">' +
    '<span class="briefEntryHeader"><span class="briefProjectName">' +
    briefProjectName() + '</span><span aria-hidden="true">↗</span></span>' +
    '<strong class="briefEntryTitle">' + title + '</strong>' +
    '<span class="briefStats" id="briefStats"><span class="projectLines"></span>' +
    '<span class="projectBugs"></span></span></button>'
  stats()
  on('brief', () => {
    if (!available(s)) return
    if (question) return showQuestion(questionFor(s))
    const { lines, reuseRisk, audit, cut, premium, cost, shield, cleanDeal } =
      options(s)
    const baseline = forecast(s)
    const forecasts = choices.map((_, i) => forecast(s, i))
    const best = s.repeatId == null ? 0 : bestRating(s, s.repeatId)
    const fixed = s.bugs - Math.floor(s.bugs * (1 - audit / 100))
    const expected = Math.round(lines * reuseRisk)
    const remaining = activeJob(s).target - s.done
    const savedPercent = Math.round(100 * lines / remaining)
    const auditEffects = [
      s.skills[0] >= 4 && !s.audited ? 'Overclock +45% at normal risk' : '',
      shield ? '−' + shield + '% risk on new lines' : '',
      fixed ? 'Fix ' + short(fixed) + (fixed === 1 ? ' bug' : ' bugs') : '',
      forecasts[1].stars > baseline.stars
        ? best
          ? 'Boost rating'
          : '+' + (forecasts[1].stars - baseline.stars) + '★'
        : '',
    ].filter(Boolean)
    const effects = [
      [
        '+' + short(lines) + (lines === 1 ? ' line (' : ' lines (') + savedPercent + '% of remaining work)',
        reuseRisk === 0
          ? 'No new bugs'
          : expected
            ? 'May add about ' + short(expected) + (expected === 1 ? ' bug' : ' bugs')
            : 'May add bugs',
        ...(cost ? ['−' + cost + '% fee'] : []),
      ],
      [
        ...(auditEffects.length ? auditEffects : ['Review the build']),
        cut ? '−' + cut + '% fee' : 'Free',
      ],
      cleanDeal
        ? ['+' + premium + '% fee only if bug-free']
        : [
            '+' + (premium + (s.synergies.rush && !s.pressure ? 7 : 0)) + '% fee',
            '+' + rushRiskPercent(s) + '% bug risk on new lines',
          ],
    ]
    show(
      '<div class="row briefHead"><h2>Client request</h2>' +
        btn('laterBrief', 'Close', 'secondary') +
        '</div>' + briefProject() + '<p class="briefPrompt">' + title +
        '</p><p class="briefNote">Projections assume all bugs are fixed' +
        (best ? ' · Your record ' + best + '★' : '') +
        '</p><div class="briefChoices">' +
        choices.map((name, i) =>
          briefChoice('pick' + i, name, effects[i],
            briefOutcome(forecasts[i].stars, forecasts[i].net, best)),
        ).join('') +
        '</div><div class="briefBaseline"><span>Without changes</span>' +
        briefOutcome(baseline.stars, baseline.net) + '</div>',
      true,
    )
    on('laterBrief', closeModal)
    choices.forEach((name, i) =>
      on('pick' + i, () => {
        const before = s.bugs,
          linesBefore = s.total
        letter(
          'brief' + s.history.length + '-' + s.event + '-' + s.cancelled,
          activeJob(s).name + ' · ' + title,
          'You chose ' + name + '. ' + effects[i].join(' · '),
          true,
        )
        decision(s, i)
        mailroom()
        closeModal()
        home()
        outputFeedback(linesBefore, before, s.ai)
        if (s.bugs < before) squash(before - s.bugs)
        beep(530)
        corner('actionFeedback', 'Request handled', name + ' · ' + effects[i][0])
        update()
        save()
      }),
    )
  })
}
let samples = [],
  lastPaint = ''
function benchmark() {
  return (
    2 * tapSize(s) * (has(s, 7) ? 1 + (macroPower(s) - 1) / effect(s, 7) : 1) +
    (burstSize(s) / 4) * (has(s, 1) ? 1 + 1 / effect(s, 1) : 1) +
    passive(s)
  )
}
on('reward', () => {
  if (!['build', 'review'].includes(s.phase)) return
  const bill = shippingQuote(s)
  const { practice, tests, skills } = qualitySources(s)
  const repeatBonus =
    bill.potential - Number(!!bill.betaStar) - bill.auditStar - quality(s)
  const appliedPractice = Math.min(practice, 4 - tests - skills)
  show(
    '<h2>Project rating</h2>' +
      pair('Starting rating', '1★') +
      (appliedPractice
        ? pair('Bug-free deliveries', '+' + appliedPractice + '★')
        : '') +
      (tests ? pair('Test suite', '+' + tests + '★') : '') +
      (skills ? pair('Quality skills', '+' + skills + '★') : '') +
      (repeatBonus ? pair('Replay bonus', '+' + repeatBonus + '★') : '') +
      (bill.auditStar ? pair('Audit', '+1★') : '') +
      (bill.betaStar
        ? pair('Beta testers', '+1★', 'mint')
        : bill.betaPossible != null
          ? pair('Beta testers', '1 in 3 chance of +1★')
          : '') +
      pair('With all bugs fixed', bill.potential + '★', 'mint') +
      (bill.potential > bill.stars ? pair('Open bugs', '−1★', 'orange') : '') +
      pair('Current rating', bill.stars + '★ · +' + money(bill.bonus), 'mint') +
      (s.job >= 16
        ? '<p>After 5★, each bug-free five-star replay adds one star up to your rank limit of '
        : '<p>Current rating limit ') +
      ratingCap(s) +
      '★. Each extra star pays ' + (bill.term === 3 ? 20 : 10) +
      '% of the base fee. Beating your record on a replay pays another ' +
      (s.synergies.royalties ? 55 : 30) + '%.</p>' +
      termLabel(s.repeatId) +
      btn('ok', 'Close'),
    true,
  )
  on('ok', closeModal)
})
function ratingText(n) {
  return n > 5 ? n + '★' : '★'.repeat(n) + '☆'.repeat(5 - n)
}
function setMeter(id, fraction) {
  const meter = $(id)
  const percent = Math.max(0, Math.min(1, fraction)) * 100
  meter.style.setProperty('--completion', percent + '%')
  meter.setAttribute('aria-valuenow', Math.floor(percent))
}
function dashboard() {
  const j = activeJob(s),
    bill = shippingQuote(s)
  $('bugs').textContent = short(s.bugs) + ' bug' + (s.bugs === 1 ? '' : 's')
  $('cash').textContent = money(s.cash)
  $('cash').title =
    '$' + fmt(s.cash) + ' · ' + money(perMinute(s)) + '/min from your portfolio'
  if (s.phase === 'choose') {
    $('rate').textContent = passive(s) ? short(passive(s)) + ' auto/s' : ''
    $('live').textContent = ''
    $('keyboard').classList.remove('turbo')
    issue()
    indicators()
    return
  }
  $('progress').textContent = short(s.done) + ' / ' + short(j.target) + ' lines'
  const ready = s.phase === 'review'
  $('reward').textContent = ready
    ? ratingText(bill.stars)
    : money(bill.net) + (bill.net < 10000 ? ' payout' : '')
  $('reward').setAttribute(
    'aria-label',
    $('reward').textContent + ' · Show rating details',
  )
  $('patchBar').hidden = !ready
  setMeter('lineMeter', ready ? 1 : (s.done + s.part + s.botPart) / j.target)
  $('bugMeter').hidden = !ready
  setMeter(
    'bugMeter',
    ready ? (s.found ? (s.found - s.bugs + s.repair) / s.found : 1) : 0,
  )
  if ($('project').textContent !== j.name)
    $('project').innerHTML = projectIcons[s.repeatId ?? s.job] + j.name
  $('bugIcon').classList.toggle('clean', ready && !s.bugs)
  $('bugIcon').style.setProperty('--remaining', 1 - s.repair * 0.45)
  $('bugIcon').parentElement.classList.toggle('debugging', ready && s.bugs > 0)
  $('bugIcon').parentElement.classList.toggle('cleared', ready && !s.bugs)
  if (ready) {
    $('reviewNote').textContent = s.bugs
      ? s.bugs === 1 && s.found > 1
        ? 'Keep typing · last bug'
        : 'Keep typing to fix bugs'
      : 'Ready to ship'
    $('reviewShip').textContent = 'Ship ' + money(bill.net)
  }
  $('rate').textContent = passive(s) ? short(passive(s)) + ' auto/s' : ''
  $('keyboard').classList.toggle('turbo', (s.boost > 0 || s.coaching > 0) && (!ready || s.bugs > 0))
  const now = performance.now()
  if (samples.at(-1)?.[1] !== s.total) samples.push([now, s.total])
  while (samples.length > 1 && samples[1][0] < now - 3000) samples.shift()
  const speed = (s.total - samples[0][1]) / 3
  s.peak = Math.max(s.peak, speed)
  $('live').textContent =
    s.phase === 'review' && !$('apps').hidden
      ? s.bugs
        ? short(s.bugs) + ' bugs'
        : 'Ready to ship'
      : Date.now() < expires
        ? flashText
        : !ready && speed > 0
          ? (managing(s) ? 'Idle · ' : '') + short(speed) + ' lines/s'
          : ''
  if (
    lastPaint !==
    [
      s.job,
      s.done,
      s.part,
      s.phase,
      s.bugs,
      Math.floor(s.repair * 24),
      risk(s),
    ].join()
  ) {
    lastPaint = [
      s.job,
      s.done,
      s.part,
      s.phase,
      s.bugs,
      Math.floor(s.repair * 24),
      risk(s),
    ].join()
    editor(j)
  }
  if (tab === 1 && !$('apps').hidden) {
    updateSales()
    updateTeamStatus()
  }
  if ($('handled')) $('handled').textContent = s.orderResults.length
  if ($('studioHuman')) $('studioHuman').textContent = pc(human(s) / 100)
  issue()
  indicators()
}
function termLabel(id) {
  const text = terms[clientTerm(s, id)]
  return text ? '<small style="display:block;color:inherit">' + text + '</small>' : ''
}
function playerRepeat(id) {
  const preview = repeatPreview(s, id)
  const candidate = {
    ...s,
    repeatId: id,
    revisionTarget: preview.job.target,
    bugs: 0,
    audited: false,
    license: false,
  }
  const chance = betaChance(candidate, preview.stars)
  if (s.betaMisses >= 2 && s.skills[1] >= 2) {
    const { stars, net } = shippingQuote(candidate)
    return { ...preview, stars, net, chance }
  }
  return { ...preview, chance }
}
function pickRepeat(selected, select) {
  const comebacks = new Set(s.products.filter(p => !p.outage && cycle(p) > 5).map(p => p.id))
  const rows = jobs
    .slice(0, s.job)
    .map((_, i) => playerRepeat(i))
    .reverse()
  show(
    '<div class="historyHead"><div class="row"><h2>Choose a past project</h2>' +
      btn('ok', 'Close') +
      '</div></div><small class="replayHelp">Replay a shipped project for another payout. ' +
      'Beat your record to earn the extra stars and ' + (s.synergies.royalties ? 55 : 30) +
      '% more base pay. Your record never drops.</small><div id="repeatList"></div>',
    true,
  )
  on('ok', closeModal)
  $('repeatList').innerHTML = rows
    .map(
      ({ id, job, best, stars, net, chance, audited }) =>
        '<button data-job="' +
        id +
        '" aria-pressed="' +
        (selected === id) +
        '">' +
        projectIcons[id] +
        '<span>' +
        job.name +
        '<small>' +
        short(job.target) +
        ' lines · Your record ' + best + '★</small><small>' +
        'If bug-free ' + stars + '★' +
        (best >= ratingCap(s)
          ? ' · Rank limit reached'
          : chance === 1 ? ' · Beta bonus included'
          : chance ? ' · 1 in 3 chance of +1★'
          : audited > stars && audited > best ? ' · ' + audited + '★ with audit'
          : stars <= best ? ' · No extra stars yet' : '') +
        '</small>' + (comebacks.has(id) && best < ratingCap(s)
          ? '<small class="mint">Beat your record with no bugs to win back users and reopen the premium sale</small>' : '') +
        termLabel(id) + '</span><b>' +
        money(net) +
        (stars > best
          ? '<small class="mint">+' + (stars - best) + '★</small>'
          : '') +
        '</b></button>',
    )
    .join('')
  $('repeatList').onclick = (e) => {
    const button = e.target.closest('button[data-job]')
    if (!button) return
    select(Number(button.dataset.job))
    closeModal()
    $('repeat').focus({ preventScroll: true })
  }
}
function board() {
  const r = s.history.at(-1)
  const upcoming = jobs[s.job]
  const nextBill = invoice({ ...s, license: s.keepRights && canLicense(s) })
  const selected = Number($('older')?.value ?? r.job)
  let id = selected < s.job ? selected : r.job
  const newPoint = milestones.some(
    (m) => s.stars >= m && s.stars - (r.earnedStars ?? 0) < m,
  )
  const unlocked = research.filter(
    (item, i) =>
      offered(s, i) &&
      s.stars - (r.earnedStars ?? r.stars) < item.stars[s.perks[i]],
  )
  $('board').innerHTML =
    '<div class="releaseNews">' +
    (r.betaStar ? '<small class="mint">Beta testers +1★</small>' : '') +
    (newPoint && unused(s)
      ? '<button id="spendPoint">+1 skill point ↗</button>'
      : '') +
    (unlocked.length
      ? '<small class="mint">Unlocked ' +
        unlocked.map((t) => t.name).join(', ') +
        '</small>'
      : '') +
    '</div><div class="offers"><button id="next"><span class="label">New contract</span><b>' +
    projectIcons[s.job] +
    upcoming.name +
    '</b>' +
    short(upcoming.target) +
    ' lines · Est. ' +
    money(nextBill.net) +
    ' · ' +
    nextBill.stars +
    '★' + termLabel(null) +
    (referenceReady(s) ? '<small style="display:block;color:inherit">Reference · +75% output</small>' : '') +
    '</button>' +
    '<button id="older" aria-haspopup="dialog"></button><button id="repeat"></button></div>'
  const refresh = (chosen) => {
    id = chosen
    const { job, best, stars, net, chance, audited } = playerRepeat(id)
    $('older').value = id
    $('older').innerHTML =
      projectIcons[id] + '<span><small>Past project</small>' + job.name +
      '</span><strong aria-hidden="true">▾</strong>'
    $('older').setAttribute(
      'aria-label',
      'Choose a past project. Selected: ' + job.name,
    )
    const repeat = $('repeat')
    repeat.setAttribute('aria-label', 'Replay ' + job.name)
    repeat.setAttribute('aria-describedby', 'repeatQuote repeatRating')
    repeat.innerHTML =
      '<b><span aria-hidden="true">↻</span> Replay project</b>' +
      '<span id="repeatQuote"><span>' + short(job.target) +
      ' lines</span> <span>Est. payout ' + money(net) +
      '</span></span><small id="repeatRating">Record ' + best + '★' +
      (stars > best
        ? ' · +' + (stars - best) + '★ if bug-free'
        : best >= ratingCap(s)
          ? ' · Rank limit reached'
          : chance ? ' · 1 in 3 for +1★ if bug-free'
          : audited > best ? ' · Audit + no bugs for +' + (audited - best) + '★'
          : ' · No extra stars yet') +
      '</small>' + termLabel(id)
  }
  on('older', () => pickRepeat(id, refresh))
  refresh(id)
  const open = (id) => {
    if (!start(s, id)) return
    expires = 0
    lastPaint = ''
    samples = [[performance.now(), s.total]]
    $('editor').querySelector('.pop')?.remove()
    $('board').replaceChildren()
    $('projectApp').scrollTop = 0
    render()
    save()
  }
  if ($('spendPoint')) on('spendPoint', () => $('tabs').children[3].click())
  on('next', () => open(s.job))
  on('repeat', () => open(id))
}
function render() {
  $('sound').textContent = sound ? 'Sound on' : 'Sound off'
  if (s.phase === 'end') return
  $('tabs').children[5].hidden = !s.badges.length
  $('tabs').children[3].hidden = !points(s)
  $('tabs').children[1].hidden =
    !s.up[4] && !has(s, 3) && !has(s, 4) && !has(s, 8)
  $('tabs').children[2].hidden =
    !s.products.length && !s.history.some((r) => r.retained)
  if ($('tabs').children[tab].hidden) {
    tab = 0
    home()
  }
  $('abandon').hidden = !s.job || s.phase === 'choose'
  $('offer').hidden = !endings(s).includes('acquired')
  updateOffer()
  room()
  $('installed')
    .querySelectorAll('[id^=perk]')
    .forEach((el) => el.remove())
  perks()
  news()
  mailroom()
  const choosing = s.phase === 'choose'
  $('board').hidden = !choosing
  $('work').inert = choosing
  $('work').setAttribute('aria-hidden', choosing)
  if (choosing) {
    $('patchBar').hidden = true
    board()
    $('projectApp').scrollTop = 0
  }
  shop()
  selectTab(tab)
  dashboard()
}
function update() {
  dirty = true
  if (s.phase === 'review' && $('patchBar').hidden) {
    save()
    beep(880, 0.3)
    shop()
  }
  dashboard()
}
function orderSummary(results = []) {
  if (!results?.length) return ''
  return (
    '<div class="orderSummary">' +
    results
      .map(({ choice, lines, fixed, feeChange, guarantee }) => {
        if (choice === 0)
          return pair(
            'Extra lines',
            '+' + short(lines) + (feeChange ? ' · ' + feeChange + '% fee' : ''),
          )
        if (choice === 1)
          return pair(
            'Delegated audit',
            (fixed ? short(fixed) + (fixed === 1 ? ' bug fixed' : ' bugs fixed') : 'Code checked') +
              (feeChange ? ' · −' + Math.abs(feeChange) + '%' : ''),
          )
        if (guarantee) return ''
        return pair('Delegated rush', '+' + feeChange + '% fee')
      })
      .join('') +
    '</div>'
  )
}
function billHtml(r, preview = false) {
  return (
    '<div class="bill">' +
    (r.betaStar
      ? pair('Beta testers', '+1★ included', 'mint')
      : r.betaPossible != null
        ? pair('1 in 3 chance of +1★', '+' + money(r.betaPossible), 'mint')
        : '') +
    pair('Gross fee', '$' + fmt(r.gross)) +
    (r.reviewBonus ? pair('Code review', '+$' + fmt(r.reviewBonus), 'mint') : '') +
    (r.salesBonus
      ? pair('Sales bonus', '+$' + fmt(r.salesBonus), 'mint')
      : '') +
    (r.cleanBonus
      ? pair(
          'Bug-free bonus',
          r.bugs ? 'Needs zero bugs' : 'Included · +' + pc(r.cleanBonus),
        )
      : '') +
    pair(
      short(r.bugs) + (r.bugs === 1 ? ' bug' : ' bugs') + (r.term === 2 ? ' · Half penalty' : ''),
      (r.penalty ? '−' : '') + '$' + fmt(r.penalty),
      r.bugs ? 'orange' : '',
    ) +
    (r.payroll ? pair('Team payroll', '−$' + fmt(r.payroll)) : '') +
    (r.improvement ||
    (preview && s.repeatId != null && r.potential > bestRating(s, s.repeatId))
      ? pair('Rating improvement', '+$' + fmt(r.improvement), 'mint')
      : '') +
    (r.income ? pair('Portfolio revenue', '+$' + fmt(r.income), 'mint') : '') +
    pair(
      r.term === 3 ? 'Quality bonus ×2' : r.certified ? 'Certification bonus' : 'Quality bonus',
      '+$' + fmt(r.bonus),
      'mint',
    ) +
    (r.retained || (preview && canLicense(s))
      ? pair('Rights retained', r.retained ? '−$' + fmt(r.retained) : '$0')
      : '') +
    (r.royalties ? pair('Royalties', '+$' + fmt(r.royalties)) : '') +
    (r.deliveryBonus ? pair('Rush delivery bonus', '+$' + fmt(r.deliveryBonus), 'mint') : '') +
    orderSummary(r.orderResults) +
    pair('Take home', '<strong>$' + fmt(r.net) + '</strong>', 'net mint') +
    '</div>'
  )
}
on('abandon', () =>
  confirmChoice(
    'Abandon ' + activeJob(s).name + '?',
    'Discard this build and return to contracts. You keep your tools, staff and cash. No invoice or review is issued.',
    'Abandon',
    () => {
      abandon(s)
      commitChange()
    },
  ),
)
on('offer', () => {
  s.offerRead = true
  indicators()
  save()
  confirmEnding('acquired')
})
on('reviewShip', openShipping)
function openShipping() {
  if (s.phase !== 'review' || dialog.open) return
  const id = s.repeatId ?? s.job
  show(
    '<section id="shipping" aria-label="Shipping invoice">' +
      '<div class="row shippingHead"><h2>' +
      projectIcons[id] +
      activeJob(s).name +
      '</h2><b class="mint">' +
      ratingText(shippingQuote(s).stars) +
      '</b></div>' +
      '<div class="invoiceMeta">Invoice · ' +
      short(s.done) +
      ' lines · ' +
      clock(s.seconds) +
      '</div><div id="estimate"></div>' +
      (canLicense(s)
        ? '<div class="rightsRow"><button id="terms"></button><span id="deal"></span></div>'
        : '') +
      '<div class="shipActions">' +
      btn('returnWork', s.bugs ? 'Keep fixing' : 'Back', 'secondary') +
      btn('ship', 'Ship', 'primary') +
      '</div></section>',
    true,
  )
  function refreshInvoice() {
    const bill = shippingQuote(s)
    $('estimate').innerHTML = billHtml(
      { ...bill, orderResults: s.orderResults },
      true,
    )
    $('ship').textContent = 'Ship · ' + money(bill.net)
    if (!canLicense(s)) return
    $('terms').title =
      'Trade 25% of this payout for subscriptions. Premium sale offers start after three new releases.'
    $('terms').setAttribute('aria-pressed', String(s.license))
    $('terms').textContent = s.license ? '☑ Keep rights' : '☐ Keep rights'
    $('deal').textContent =
      '−' +
      money(Math.round((bill.net + bill.retained - bill.deliveryBonus) * 0.25)) +
      ' now · +' +
      money(rent(makeProduct(bill))) +
      '/min'
  }
  if (canLicense(s))
    on('terms', () => {
      s.license = !s.license
      refreshInvoice()
      dashboard()
      save()
    })
  on('returnWork', closeModal)
  on('ship', confirmShipping)
  refreshInvoice()
}
function confirmShipping() {
  if (s.phase !== 'review') return
  closeModal()
  const j = activeJob(s)
  const oldHuman = human(s)
  collect(s)
  const report = ship(s, null)
  if (s.phase !== 'end') {
    customerFeedback(report)
    if (report.returningUsers)
      corner('actionFeedback', j.name + ' · Comeback', '+' + fmt(report.returningUsers) + ' users · Premium offer reopened')
  }
  achievements()
  save()
  beep(960, 0.24)
  if (s.phase === 'end') return ending()
  samples = [[performance.now(), s.total]]
  expires = 0
  render()
  if (j.finale) {
    // Persist the choice as pending so reloading cannot lose a promotion.

    return promotion(j.rank)
  }
  memo(oldHuman)
}
function promotion(rank) {
  const choices = rank === 1 ? leadership : policies
  show(
    '<div class="label">Promotion · Level ' +
      (rank + 2) +
      '</div><h2>' +
      ranks[rank + 1] +
      '</h2><p>' +
      [
        'Campus IT bought your social network. Your first support ticket is from the dean. He wants to know who made the poll.',
        'You can now hire developers in Upgrades. HR has issued you a second calendar.',
        'You bought a game studio. Your first dungeon has 12 rooms, 11 skeletons and a battle pass.',
        'The central bank wants your game economist. Bread has cost three gold for 400 years.',
        'The city now runs itself. Someone clicked “Apply to all”. You’re going to space.',
      ][rank] +
      '</p><p>Replays can now earn ' +
      ratingCap(s) +
      (rank === 1 ? '★. Choose your permanent leadership style.</p>' : '★. Choose a permanent studio bonus.</p>') +
      choices
        .map(
          ([name, perk], i) =>
            '<button class="buy policy" id="policy' +
            i +
            '">' +
            icon([4, 5, 3][i]) +
            '<span>' +
            name +
            '</span><b class="mint">' +
            perk +
            '</b></button>',
        )
        .join(''),
  )
  choices.forEach((_, i) =>
    on('policy' + i, () => {
      promote(s, rank, i)
      delete s.promoted
      closeModal()
      save()
      render()
      memo(human(s))
    }),
  )
}
function memo(oldHuman) {
  const milestone = [75, 50, 25, 5]
    .filter((n) => oldHuman <= n && !s['memo' + n])
    .at(-1)
  if (milestone) {
    for (const n of [75, 50, 25, 5]) if (oldHuman <= n) s['memo' + n] = true
    save()
    show(
      '<div class="label">Management memo · ' +
        fmt(oldHuman) +
        '% human</div><h2>' +
        {
          75: 'Great productivity!',
          50: s.up[2] || s.up[3] ? 'AI supervisor' : 'New responsibilities',
          25: 'Calendar update',
          5: 'Quick sync',
        }[milestone] +
        '</h2><p>' +
        {
          75: 'Keep it up. Your output is becoming completely independent of your presence.',
          50: s.up[3]
            ? 'An agent opened a pull request, reviewed it and approved it. Could you click Merge? We need a name for the incident report.'
            : 'Your team now writes most of the code. Your new job is to explain why it takes so long.',
          25: 'We removed you from engineering meetings to give you more focus time.',
          5: 'Please invite HR to your next performance review. No preparation needed.',
        }[milestone] +
        '</p>' +
        btn('ok', 'Back to work'),
      true,
    )
    on('ok', closeModal)
  }
}
function restart(endingLog) {
  awaySince = 0
  s = { ...initial(), endingLog }
  $('unlocks').replaceChildren()
  $('requests').replaceChildren()
  tab = 0
  selectedBranch = 0
  home()
  menu.open = false
  lastPaint = issueKey = flashText = ''
  samples = []
  expires = 0

  $('issue').replaceChildren()
  $('board').replaceChildren()
  $('editor').querySelector('.pop')?.remove()
  for (const b of keyList) b.classList.remove('down')
  closeModal()
  render()
  save()
  window.scrollTo(0, 0)
}
function ending() {
  if (!s.ending) return finaleMenu()
  if (s.ending === 'acquired') {
    show(
      '<div class="label">Acquisition</div><h2>Studio acquired</h2>' +
        scoreHtml(s.offerCard ?? scorecard(s)) +
        '<p>The buyer has renamed your studio a “family” and changed the locks. You can return with your career and balance unchanged.</p>' +
        btn('backEnding', 'Continue career', 'primary'),
    )
    on('backEnding', () => {
      s.ending = null
      s.phase = 'choose'
      commitChange()
    })
    return
  }
  const story = stories[s.ending]
  const seen = s.endingLog.filter((id) => id !== 'acquired').length
  show(
    '<div class="label">Career complete · ' +
      seen +
      (seen === 1 ? ' ending' : ' endings') +
      ' seen</div><h2>' +
      story[1] +
      '</h2><p>' +
      story[3] +
      '</p>' +
      scoreHtml(scorecard(s)) +
      '<div class="credits">' +
      pair('You', fmt(s.total - s.auto - s.ai - s.team)) +
      pair('Team', fmt(s.team)) +
      pair('AI prompts', fmt(s.ai)) +
      pair('Agents', fmt(s.auto)) +
      (s.products.length || s.passiveCash
        ? pair('Portfolio income', money(s.passiveCash))
        : '') +
      pair('Bug deductions', '$' + fmt(s.lost)) +
      pair('Final balance', money(s.cash)) +
      '</div><p id="denied"></p>' +
      btn('backEnding', 'Revisit decision', 'secondary') +
      '<p></p><div class="row">' +
      btn('past', 'History', 'secondary') +
      btn('endHelp', 'Help', 'secondary') +
      '</div>',
  )
  on('backEnding', () => {
    s.ending = null
    save()
    ending()
  })
  on('past', historyScreen)
  on('endHelp', showHelp)
}
on('log', historyScreen)
function historyScreen() {
  const time = s.history.reduce((sum, r) => sum + r.seconds, 0) + s.seconds
  show(
    '<div class="row historyHead"><h2>History</h2>' +
      btn('ok', 'Close') +
      '</div><p>' +
      s.history.length +
      ' shipped · ' +
      clock(time) +
      ' building · ' +
      s.stars +
      ' ★ from your best client ratings</p>' +
      '<details><summary>Career stats</summary>' +
      pair('Level ' + (level(s.job) + 1), ranks[level(s.job)]) +
      pair('Time played', clock(s.playSeconds)) +
      (s.reviewHits ? pair('Correct reviews', s.reviewHits) : '') +
      pair('Lifetime lines', fmt(s.total)) +
      pair('Current speed', short(benchmark() / (2 * keyboard(0))) + '× starting speed') +
      pair('Base per press', Number(tapSize(s).toPrecision(4)) + ' lines') +
      (s.phase === 'end' ? '' : pair('Bug risk', pc(risk(s)))) +
      pair(
        'Café menu at 2 taps/sec',
        '24s → ' +
          (6 / benchmark() < 0.01 ? '&lt;0.01' : fmt(6 / benchmark())) +
          's',
      ) +
      (s.cancelled
        ? pair('Abandoned work', short(s.cancelled) + ' lines')
        : '') +
      pair('Best 3-second average', short(s.peak) + ' lines/s') +
      pair('Human-written', short(s.total - s.auto - s.ai) + ' lines') +
      (s.up[2] ? pair('AI prompts', short(s.ai) + ' lines') : '') +
      (s.up[3] ? pair('Agents', short(s.auto) + ' lines') : '') +
      (s.products.length || s.passiveCash
        ? pair('Portfolio income', money(s.passiveCash))
        : '') +
      pair('Bug deductions', '$' + fmt(s.lost), 'orange') +
      '</details><h3>Invoices</h3><div id="archive">' +
      s.history
        .slice()
        .reverse()
        .map(
          (r) =>
            '<details class="entry"><summary>' +
            projectIcons[r.job] +
            jobs[r.job].name +
            (r.repeat ? ' (repeat)' : '') +
            ' · ' +
            r.stars +
            ' ★ · ' +
            money(r.net) +
            '<br><small>' +
            fmt(r.lines ?? jobs[r.job].target) +
            ' lines · ' +
            fmt(r.bugs) +
            ' bugs shipped · ' +
            clock(r.seconds) +
            '</small><br><small>' +
            (r.shippedAt
              ? new Date(r.shippedAt).toLocaleString()
              : 'Date unavailable') +
            '</small></summary>' +
            billHtml(r) +
            '</details>',
        )
        .join('') +
      '</div>',
    true,
  )
  on('ok', s.phase === 'end' ? ending : closeModal)
  if (s.phase === 'end')
    dialog.oncancel = (e) => {
      e.preventDefault()
      ending()
    }
}
on('help', showHelp)
function showHelp() {
  show(
    '<h2>Workstation</h2><p>Type or tap the keyboard to write lines. Keep typing to fix bugs or select Ship to review your pay.</p>' +
      '<p>Two presses a second give full output. Short bursts work too. After a pause, your next key does more. The editor multiplies keyboard output. Tests reduce bug risk.</p>' +
      (lateProjectScale(s) > 0
        ? '<p>Large batches take extra time to integrate and test. Upgrades still help. Type alongside your team to finish builds and fix bugs sooner.</p>'
        : '') +
      '<p>Open bugs reduce pay and cost one star, down to 1★. Each star above the first adds 10% of the base fee. Select your payout for details.</p>' +
      (s.job
        ? '<p>On replays, only stars above your record count. Each bug-free release helps your next attempt. Beat your record for ' + (s.synergies.royalties ? 55 : 30) + '% extra pay. The first four different projects you improve each bring equipment discounts one contract closer.</p>'
        : '') +
      '<p>Progress ' +
      (storageOK ? 'saves locally.' : 'cannot be saved in this browser.') +
      ' Menus pause coding. Your score rewards faster deliveries. Planning and background work count toward time played. Work continues across tabs. Choose Work or press Escape to return. Gold highlights show new options. Orange dots flag affordable upgrades, unspent points, portfolio alerts and unread mail.</p>' +
      '<div class="row">' +
      btn('resetHelp', 'Reset progress', 'secondary') +
      btn('ok', 'Got it') +
      '</div><small id="gameVersion"></small>',
    true,
  )
  $('gameVersion').textContent = 'Lines of Work · ' + (gameVersion ? 'v' + gameVersion : 'Development build')
  on('resetHelp', askReset)
  on('ok', s.phase === 'end' ? ending : closeModal)
  if (s.phase === 'end')
    dialog.oncancel = (e) => {
      e.preventDefault()
      ending()
    }
}
on('sound', () => {
  sound = !sound
  beep(600)
  render()
  save()
})
let prev = performance.now(),
  saved = prev
setInterval(() => {
  const now = performance.now(),
    dt = Math.min(0.5, (now - prev) / 1000)
  prev = now
  // Foreground planning counts from the first press through the last shipment.
  if (!document.hidden && s.phase !== 'end' && (s.taps || s.total)) {
    const second = Math.floor(s.playSeconds)
    s.playSeconds += dt
    if (second !== Math.floor(s.playSeconds)) {
      if (menu.open || tab === 4) updateOffer()
      if (second % 10 === 9) save()
    }
  }
  const lastRun = s.lastMaintained
  const paid = collect(s)
  updateBotClock()
  if (lastRun !== s.lastMaintained) {
    const { id, gain } = s.lastMaintained
    notice(jobs[id].name + ' · ' + (gain ? '+' + gain + '★' : 'Practice'))
    if (s.phase !== 'end') render()
    save()
  }
  if (paid) {
    updateOffer()
    $('cash').textContent = money(s.cash)
    shop()
    for (const button of $('specials').children) {
      const i = Number(button.id.slice(4))
      button.disabled = !offered(s, i) || s.cash < priceOf(s, i)
    }
    s.crew.forEach((c, i) => {
      if ($('course' + i)) $('course' + i).disabled = s.cash < trainingFee(s)
    })
    if (
      tab === 2 &&
      !$('apps').hidden &&
      s.products.some(
        (p) =>
          (p.outage || p.updates < 3) &&
          s.cash >= upkeep(p) &&
          $('update' + p.id)?.disabled,
      )
    )
      selectTab(2)
    indicators()
    save()
  }
  if (
    document.hidden ||
    resetDialog.open ||
    menu.open ||
    dialog.open ||
    s.phase === 'end' ||
    s.phase === 'choose'
  )
    return
  if (s.phase === 'review' && !s.bugs) {
    if (dirty) save()
    dashboard()
    return
  }
  const before = s.total,
    bugs = s.bugs,
    ai = s.ai
  const couldPlan = planning(s)
  tick(s, dt)
  if (tab === 3 && !$('apps').hidden && couldPlan !== planning(s)) selectTab(3)
  // Let a manual hit stay visible over the next few background ticks.
  if ($('apps').hidden && (!lateProjectScale(s) || s.idle >= 0.5 || (bugs && !s.bugs))) {
    outputFeedback(before, bugs, ai)
    if (bugs > s.bugs) squash(bugs - s.bugs)
  }
  if (before !== s.total || bugs > s.bugs) flash()
  update()
  if (dirty && now - saved > 1000) {
    save()
    saved = now
  }
}, 150)
resumeDesk()
if (collect(s)) save()
render()
if (!s.taps && !s.total && !s.job && !s.history.length && s.phase === 'build') showTitle()
if (s.promoted != null) promotion(s.promoted)
if (s.phase === 'end') ending()

new ResizeObserver(room).observe(document.querySelector('.station'))
