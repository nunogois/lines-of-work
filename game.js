// The model plate follows the installed release, independently of the save format.
const gameVersion = new URL(document.currentScript.src).searchParams.get('v')
const $ = (id) => document.getElementById(id)
document.querySelector('.trim .model').textContent = 'LW-' + (gameVersion?.split('.').pop() || 'DEV')
$('brandName').innerHTML = brandWordmark()
function promotionIcon(i) {
  const paths = [
    'M2 6h20v13H2z M5 10h2m2 0h2m2 0h2m2 0h2 M5 13h2m2 0h2m2 0h2m2 0h2 M8 16h8',
    'M4 4h16v16H4z M7 12l4 4 7-8',
    'M2 5h20v14H2z M6 12h.2 M18 12h.2 M10 9h4v6h-4z',
  ]
  const color = ['#ffbb77','#82efbd','#82efbd'][i]
  return '<svg viewBox="0 0 24 24" fill="none" stroke="' + color +
    '" stroke-width="2" aria-hidden="true"><path d="' + paths[i] + '"/></svg>'
}
setupDock()
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)')
const prefs = { music: 0, musicLast: 55, volumeLast: 100, motion: null, popups: true }
const reduceMotion = () => prefs.motion ?? systemMotion.matches
const menu = $('menu')
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) || e.target.closest('button')) menu.open = false
})
function ensureAudio() {
  if (!context) {
    context = new AudioContext()
    masterGain = context.createGain()
    masterGain.gain.value = (volume / 100) ** 2
    masterGain.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume()
}
function beep(freq, duration = 0.045) {
  if (!volume || !window.AudioContext) return
  ensureAudio()
  const osc = context.createOscillator(),
    gain = context.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  gain.gain.value = 0.12
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
  osc.connect(gain).connect(masterGain)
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
        type(id, e.pointerType)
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
  volume = 100,
  masterGain,
  context,
  tab = 0,
  dirty = false,
  storageOK = true
try {
  const data = JSON.parse(localStorage.getItem(key))
  if (data) {
    s = { ...initial(), ...data.s }
    if (s.orders === 3) s.orders = 1 // Retired Stars focus becomes Quality.
    delete s.rules
    delete s.rushFloor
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
    // Specialties are matched by name. Older saves also store rendered mail.
    for (const member of s.crew) if (member.name === 'Ines') member.name = 'Inês'
    for (const message of [...s.letters, ...s.callbacks]) {
      for (const field of ['subject', 'body']) {
        if (typeof message[field] === 'string')
          message[field] = message[field].replace(/\bInes\b/g, 'Inês')
      }
    }
    delete s.queue
    delete s.autoRepeat
    migrateEndings(s)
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
    volume = Number.isFinite(data.volume)
      ? Math.max(0, Math.min(100, Math.round(data.volume)))
      : data.sound === false ? 0 : 100
    prefs.volumeLast = volume || 100
    for (const id of Object.keys(prefs)) {
      const value = data.prefs?.[id]
      if (id === 'motion' || id === 'popups') {
        if (typeof value === 'boolean') prefs[id] = value
      } else if (Number.isInteger(value) && value > 0 && value <= 100) prefs[id] = value
    }
  }
} catch {
  storageOK = false
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ s, volume, prefs, awaySince }))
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
function closeBar(id = 'ok', action = '') {
  return '<footer class="dialogFoot">' + action + btn(id, 'Close', 'secondary') + '</footer>'
}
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
function outputFeedback(before, bugs, ai, sprint = false) {
  const lines = s.total - before,
    added = s.bugs - bugs
  if (lines <= 0) return
  const p = document.createElement('span')
  p.className = 'pop'
  const gain = document.createElement('b')
  gain.textContent =
    (sprint ? 'Sprint ' : s.ai > ai ? 'AI ' : '') +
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
  beep(clean ? 1050 : 520, clean ? 0.19 : 0.075)
  if (reduceMotion()) return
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
// Only offer the tip when the first three gameplay inputs are desktop mouse clicks.
const desktopMouse = matchMedia('(min-width: 1000px) and (min-height: 600px) and (hover: hover) and (pointer: fine)')
function type(id, pointerType) {
  if (s.phase === 'end') return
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
  if (s.taps <= 3 && pointerType === 'mouse' && desktopMouse.matches && navigator.maxTouchPoints === 0) {
    s.mouseTaps = (s.mouseTaps ?? 0) + 1
    if (s.mouseTaps === 3) {
      letter(
        'physicalKeyboard',
        'IT Support · Friendly reminder',
        'If you have a physical keyboard, you can press random keys to write code.\n\nThis is how software was made before AI.',
      )
      mailroom()
      save()
    }
  }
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
  if (e.target.type === 'range') return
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
  if (s.phase === 'choose' || dialog.open) return
  e.preventDefault()
  type(e.code)
})
function highlightSource(source) {
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  return source.replace(/\/\/.*|"(?:\\.|[^"\\])*"?|\b(?:function|return|if|const|let|true|false|null|new)\b|[&<>]/g, token => {
    if (token.startsWith('//')) return '<span class="codeNote">' + escape(token) + '</span>'
    if (token.startsWith('"')) return '<span>' + escape(token) + '</span>'
    if (token.length === 1) return escape(token)
    return '<b>' + token + '</b>'
  })
}

let openFile
function editor(j) {
  const replay = s.repeatId != null
  const key = j.name + ':' + replay
  if (openFile?.key !== key) {
    openFile = { key, ...editorFile(j.name, replay, j.target <= 6) }
    if (replay && s.history.length && !s.history.some(r => r.repeat))
      openFile.build = '// git blame: you\n' + openFile.build
  }
  const { build, review } = openFile
  const progress = (s.done + s.part + s.botPart) / j.target
  let source = progress ? build.slice(0, Math.ceil(build.length * progress)) : '// Type to start'
  if (s.phase === 'review') {
    const fixed = s.found ? (s.found - s.bugs + s.repair) / s.found : 0
    source = build + review.slice(0, Math.ceil(review.length * Math.max(0, fixed)))
  }
  const html = source.split('\n').map((line, i, lines) => {
    const caret = i === lines.length - 1 ? '<em class="cursor"></em>' : ''
    return '<span class="codeLine"><i>' + String(i + 1).padStart(2, '0') + '</i>' +
      highlightSource(line) + caret + '</span>'
  }).join('')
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
  b.innerHTML =
    toolIcons[i] +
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
    const showOutput = [0, 5, 7].includes(i)
    const autoGain = showOutput ? passive(next) - passive(s) : 0
    const automatic =
      autoGain > 0
        ? ' · +' + short(autoGain) + ' auto lines/s'
        : s.up[4]
          ? ' · Faster team builds'
          : ''
    const effect = showOutput
      ? short(tapSize(s)) + ' → ' + short(tapSize(next)) + ' lines/press' + automatic +
        (i === 7 ? ' · +5% idle output' : '')
      : {
          1: '−6% bug risk' + (!n ? ' · Faster coding' : '') +
            ([4, 10].includes(n) ? ' · +1★ quality' : ''),
          2: '+' + short(burstSize(next) - burstSize(s)) + ' lines / 8 presses',
          3: '+' + short(passive(next) - passive(s)) + ' lines/sec',
          4: '+' + short(engineerRate(s)) + ' lines/s · ' +
            pc(wage(s, 1)) + '–' + pc(wage(s, 0)) + ' payroll',
          6: '+20% base fixing power',
        }[i]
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
    (s.returnClient && !s.returnClient.read) ||
    $('letters').childElementCount ||
    $('news').childElementCount ||
    $('issue').childElementCount ||
    s.invitations.some(id => !s.readInvitations.includes(id))
  )
  if (mail) s.inboxSeen = true
  inbox.hidden = false
  $('tabs').children[2].classList.toggle('notify',
    s.products.some(p => p.outage ? s.cash >= upkeep(p) :
      (rent(p) < 0 && p.age >= 3) || (primeSale(p) && cycle(p) === 5)))
  $('emptyInbox').hidden = mail || !!s.returnClient || !$('endingMail').hidden
  $('tabs').children[0].classList.toggle(
    'notify',
    !!document.querySelector(
      '#shop button:not([hidden]):enabled,#specials button:enabled',
    ),
  )
  inbox.classList.toggle('notify', mail)

  if (!$('apps').hidden && $('tabs').children[tab].hidden) home()
}
const tabIds = ['tools', 'studio', 'lab', 'skills', 'inbox', 'awards']
function selectTab(i) {
  tab = i
  const buttons = $('tabs').children
  // On first load, existing saves already know the tabs they can see.
  if (!s.seenTabs) {
    s.seenTabs = tabIds.filter((_, n) => !buttons[n].hidden)
    dirty = true
  }
  // Rendering also selects the last tab behind Work. Only a visible visit counts.
  if (!$('apps').hidden && !buttons[i].hidden && !s.seenTabs.includes(tabIds[i])) {
    s.seenTabs.push(tabIds[i])
    save()
  }
  tabIds.forEach((id, n) => {
    buttons[n].classList.toggle('newTab', !buttons[n].hidden && !s.seenTabs.includes(id))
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
    if (!$('apps').hidden) $('requests').replaceChildren()
    issueKey = null
    issue()
  }
  studioAlerts()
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
      if (i === 4) $('endingArchive').open = false
      selectTab(i)
      indicators()
    }),
)
// Only new choices that need a visit to Studio get a one-time dot.
// Keep the original save keys so existing players don't see repeat alerts.
function studioAlerts() {
  const choices = []
  if (s.up[4]) choices.push('train0')
  if (s.up[4] && s.skills[3]) choices.push('orders')
  if (has(s, 3)) choices.push('mode1')
  if (has(s, 4)) choices.push('mode2')
  if (!s.seenOptions) {
    s.seenOptions = s.studioNews ? [] : choices.slice()
    delete s.studioNews
    dirty = true
  }
  const pending = choices.filter(key => !s.seenOptions.includes(key))
  const visiting = tab === 1 && !$('apps').hidden
  $('tabs').children[1].classList.toggle('notify', !visiting && pending.length > 0)
  if (visiting && pending.length) {
    s.seenOptions.push(...pending)
    save()
  }
}
function studioSection(id, label, value, body) {
  return `<details id="${id}" class="studioPanel">
    <summary><b>${label}</b><span>${value}</span></summary>
    <div class="studioBody">${body}</div></details>`
}

function studioSwitch(labels, prefix, selected, group) {
  return `<div class="switch" role="group" aria-label="${group}">${labels.map((label, i) =>
    label ? `<button id="${prefix + i}" aria-pressed="${selected === i}"
      class="${selected === i ? 'selected' : ''}">${label}</button>` : ''
  ).join('')}</div>`
}

function ordersPanel() {
  if (!s.up[4]) return ''
  if (!s.skills[3]) return studioSection('focusPanel', 'Project focus', 'Manual',
    'You answer requests. Unlock Delegation under Management to let your team reply.')
  const labels = ['Manual', 'Speed', 'Quality', 'Cash']
  const descriptions = [
    'You choose how to reply.',
    'Finish sooner. Some shortcuts cost money.',
    'Test for extra stars and fewer bugs.',
    'Take the bonus. Some deals require zero bugs.',
  ]
  return studioSection('focusPanel', 'Project focus', labels[s.orders + 1],
    studioSwitch(labels, 'order', s.orders + 1, 'Project focus') +
    '<p>' + descriptions[s.orders + 1] + '</p>' +
    (delegated(s) ? '<button class="small" id="keepReviews">' +
      '<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8l3 3 7-7"/></svg>' +
      'Let me answer coding questions</button>' : ''))
}

function modePanel() {
  if (!has(s, 3) && !has(s, 4)) return ''
  const choices = modes.map((name, i) => !i || has(s, i + 2) ? name : '')
  const effectText = [
    'Normal speed and bug risk',
    effect(s, 3) + '% more lines · 65% higher bug risk',
    effect(s, 4) + '% lower bug risk · Normal speed',
  ][s.mode]
  return studioSection('modePanel', 'Build mode', modes[s.mode],
    studioSwitch(choices, 'mode', s.mode, 'Build mode') + '<p>' + effectText + '</p>')
}

function botPanel() {
  if (!has(s, 8)) return ''
  const last = s.lastMaintained
  return studioSection('botPanel', 'Maintenance bot', '<span id="botClock"></span>',
    pair('Level ' + s.perks[8], '+' + s.maintenanceStars + '★ earned') +
    '<p>Replays an old project every ' + botInterval(s) + 's. Earns stars only.</p>' +
    (last ? pair('Last replay · ' + jobs[last.id].name, last.gain ? '+' + last.gain + '★' : 'Practice') : ''))
}

function bonusPanel() {
  const bonuses = policies.map(([name, perk], i) => s.policy[i]
    ? '<p><b>' + name + (s.policy[i] > 1 ? ' × ' + s.policy[i] : '') + '</b><br>' + perk + '</p>'
    : '').join('')
  if (s.leader == null && !bonuses) return ''
  const leader = leadership[s.leader]
  return studioSection('bonusPanel', 'Bonuses', leader?.[0] ?? '',
    (leader ? '<p>' + leader[1] + '</p>' : '') +
    '<div class="mint" id="teamStatus"></div>' + bonuses)
}

function studio() {
  const panel = $('studio')
  // Mode switches, assignments and background updates rebuild this view.
  const expanded = [...panel.querySelectorAll('details[open]')].map(el => el.id)
  const firstView = !panel.childElementCount
  const team = s.up[4] ? `<div class="studioTeam">
    ${pair('Team · ' + s.up[4], 'Wages · ' + pc(payrollRate(s)) + ' of base pay', 'teamHeading')}
    <small id="salesStatus"></small><div id="roster"></div></div>` : ''
  const jump = team ? btn('jumpTeam', 'Team · ' + s.up[4] + ' ↓') : ''
  panel.innerHTML = '<div class="row studioTitle"><h2>Studio</h2>' + jump + '</div><div class="studioGrid">' +
    '<div class="studioControls">' + ordersPanel() + modePanel() + botPanel() +
    bonusPanel() + '</div>' + team + '</div>'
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
    for (let i = 0; i < 4; i++)
      on('order' + i, () => {
        s.orders = i - 1
        selectTab(1)
        issue()
        indicators()
        save()
      })
  if ($('keepReviews')) {
    $('keepReviews').setAttribute('aria-pressed', String(s.keepReviews))
    on('keepReviews', () => {
      s.keepReviews = !s.keepReviews
      selectTab(1)
      issue()
      indicators()
      save()
    })
  }
  updateBotClock()
  if (team) employees()
  updateTeamStatus()
  if (team) on('jumpTeam', () => {
    const top = panel.querySelector('.studioTeam').getBoundingClientRect().top
    $('apps').scrollTop += top - $('apps').getBoundingClientRect().top
  })
  if (firstView && panel.clientWidth >= 640 && s.skills[3]) expanded.push('focusPanel')
  for (const id of expanded) {
    if ($(id)) $(id).open = true
  }
  // Reveal controls on a short screen without moving the entire page.
  for (const section of panel.querySelectorAll('details')) {
    section.querySelector('summary').onclick = () => requestAnimationFrame(() => {
      if (!section.open || !section.isConnected || $('apps').hidden || panel.hidden) return
      const bounds = section.getBoundingClientRect()
      const view = $('apps').getBoundingClientRect()
      if (bounds.bottom > view.bottom)
        $('apps').scrollTop += Math.min(bounds.top - view.top, bounds.bottom - view.bottom)
    })
  }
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
  const heading = '<div class="briefHead"><h2>Code review</h2></div>'
  show(
    heading + briefProject() + '<p class="briefPrompt">' + q.prompt + '</p>' +
    '<p class="briefNote">Correct answer earns ' + perks + '. No penalty for a miss.</p>' +
    '<div class="briefChoices">' +
    q.choices.map((choice, i) => briefChoice('answer' + i, choice)).join('') +
    '</div>' + closeBar('laterBrief'),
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
    0: ['Offline on a bus?', '“Could it work on the bus? We get one bar by the cemetery.”'],
    2: ['I clicked twice.', '“I clicked twice. The second time was to show you what happened the first time.”'],
    5: ['Done by Monday?', '“Can you finish by Monday? I have to explain how I made it.”'],
    7: ['I hit Save 6×!', '“I hit Save six times. Is it thinking or do I own six now?”'],
  },
  {
    0: ['Wi-Fi is down!', '“We lose Wi-Fi every time the microwave starts. Lunch is our busiest hour.”'],
    1: ['Bigger totals?', '“Could you make the totals bigger? We’ve been using the security camera to zoom in.”'],
    3: ['No layout edits!', '“We put the mockup on the flyers. Please don’t move anything.”'],
    6: ['Old menu, please.', '“Can you put the old menu back? The instructions are laminated.”'],
  },
  {
    1: ['Hide my visits?', '“Can we hide my visits from the visitor count? We just celebrated 100.”'],
    3: ['The mockup sold.', '“The mockup sold. How much to make the buttons work?”'],
    4: ['Add an AI button?', '“Could you put AI on the button? That’s the budget we have left.”'],
    5: ['Launch is now!', '“Small scheduling issue. The launch party has started.”'],
  },
  {
    0: ['Play offline?', '“Why do I need the internet to lose to my own computer?”'],
    2: ['Duplicate items!', '“Double-clicking duplicates items. Players have asked us to take our time.”'],
    6: ['Buy or Back?', '“Players think Buy is Back. Sales would like a second opinion.”'],
    7: ['Tips load late!', '“By the time the tip loads I’m already dead.”'],
  },
  {
    1: ['A greener map?', '“The mayor wants a live map. Could his street be a bit greener?”'],
    2: ['Dispatched twice!', '“We pressed Dispatch twice. How do we wave the second one off?”'],
    4: ['AI vs. potholes', '“The AI told a resident to put the pothole in a bag and bring it in.”'],
    6: ['Move that button!', '“Please move the big red button away from Print.”'],
  },
  {
    0: ['Signal lost!', '“We lose signal behind the Moon. Apparently it does that every orbit.”'],
    3: ['Typo approved!', '“All twelve countries signed off on the screenshot. Including the typo.”'],
    5: ['Nine minutes left', '“We have nine minutes before we lose the satellite. Sorry, this sat in Drafts.”'],
    7: ['Still loading?', '“It said four minutes remaining when we left Earth.”'],
  },
]
const requestLabels = [
  'Offline access', 'Dashboard changes', 'Double-click bug', 'Approve the prototype',
  'Add an AI option', 'Rush delivery', 'Menu changes', 'Loading screen',
]
const requestPreviews = [
  'Offline demo?', 'Fix the chart?', 'Paid twice!', 'Make it work?',
  'AI replies?', 'Due this Friday!', 'Move Delete?', 'Stuck at 99%!',
]
function clientRequest(state, brief) {
  const kind = state.requests?.[state.event]?.kind ?? 0
  const local = clientLines[activeJob(state).rank][kind]
  const help = kind === 4 && !revealedTool(state, 2)
  const preview = help ? 'Fix Help?' : requestPreviews[kind]
  const used = line => state.letters.some(m => m.subject.endsWith(' · ' + line))
  if (local && (kind !== 4 || revealedTool(state, 3)) && !used(local[1]))
    return { title: local[1], preview: local[0] }
  if (!used(brief.title)) return { title: brief.title, preview }
  const title = help ? 'Update the help page' : requestLabels[kind]
  return { title, preview: title.length <= 17 ? title : preview }
}
let issueKey = ''
function issue() {
  const open = available(s)
  const question = open ? questionFor(s) : null
  const ready = open && (!delegated(s) || question)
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
  const brief = question || options(s)
  const { title, preview } = question
    ? { title: question.prompt, preview: 'Code review' }
    : clientRequest(s, brief)
  const choices = brief.choices
  if (s.notifiedRequest !== requestId && (question || !delegated(s))) {
    s.notifiedRequest = requestId
    if ($('apps').hidden || tab !== 4)
      corner('requests', preview, activeJob(s).name, () => {
        if ($('apps').hidden || tab !== 4) $('tabs').children[4].click()
        $('brief')?.click()
      })
  }
  $('issue').innerHTML =
    '<button type="button" id="brief" class="small briefEntry" aria-haspopup="dialog">' +
    '<span class="briefEntryHeader"><span class="briefProjectName">' +
    briefProjectName() + '</span></span>' +
    '<strong class="briefEntryTitle">' + title + '</strong>' +
    '<span class="briefStats" id="briefStats"><span class="projectLines"></span>' +
    '<span class="projectBugs"></span></span></button>'
  stats()
  on('brief', () => {
    if (!available(s)) return
    if (question) return showQuestion(questionFor(s))
    const { lines, reuseRisk, audit, cut, premium, cost, shield, cleanDeal, cleanTip } =
      options(s)
    const baseline = forecast(s)
    const forecasts = choices.map((_, i) => forecast(s, i))
    const best = s.repeatId == null ? 0 : bestRating(s, s.repeatId)
    const fixed = s.bugs - Math.floor(s.bugs * (1 - audit / 100))
    const expected = Math.round(lines * reuseRisk)
    const remaining = activeJob(s).target - s.done
    const savedPercent = Math.round(100 * lines / remaining)
    const effects = [
      [
        savedPercent === 100 ? 'Finish coding now' : 'Skip ' + savedPercent + '% of what’s left',
        ...(!s.shortcut ? ['+50% speed this job'] : []),
        ...(cost ? ['−' + cost + '% fee'] : []),
        reuseRisk === 0 ? 'Bug-free code' : expected
          ? 'About ' + short(expected) + (expected === 1 ? ' new bug' : ' new bugs')
          : 'May add bugs',
      ],
      [
        cleanTip ? '+' + cleanTip + '% fee if bug-free' : '+' + (forecasts[1].stars - baseline.stars) + '★',
        ...(fixed ? ['Fix ' + short(fixed) + (fixed === 1 ? ' bug' : ' bugs')] : []),
        '−' + shield + '% bug risk',
        ...(cut ? ['−' + cut + '% fee'] : []),
        ...(s.skills[0] >= 4 && !s.audited ? ['Safer Overclock at +45%'] : []),
      ],
      cleanDeal
        ? ['+' + premium + '% fee only if bug-free']
        : [
            '+' + (premium + (s.synergies.rush && !s.pressure ? 7 : 0)) + '% fee',
            '+' + rushRiskPercent(s) + '% bug risk',
          ],
    ]
    const focus = ['Speed', 'Quality', 'Cash']
    show(
      briefProject() + '<p class="briefPrompt">' + title +
        '</p><p class="briefNote">If you ship bug-free' +
        (best ? ' · Best ' + best + '★' : '') +
        '</p><div class="briefChoices">' +
        choices.map((name, i) =>
          briefChoice('pick' + i, '<span class="focusLabel">' + focus[i] + '</span>' + name, effects[i],
            briefOutcome(forecasts[i].stars, forecasts[i].net, best)),
        ).join('') +
        '</div>' + closeBar('laterBrief', '<div class="briefBaseline">No change' +
          briefOutcome(baseline.stars, baseline.net) + '</div>'),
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
on('reward', () => {
  if (!['build', 'review'].includes(s.phase)) return
  const bill = shippingQuote(s)
  const clean = shippingQuote({ ...s, bugs: 0 })
  show(
    '<h2>Project rating</h2>' +
    pair('Current rating', bill.stars + '★') +
    pair('Estimated pay', money(bill.net), 'mint') +
    (s.bugs ? pair('With all bugs fixed', clean.stars + '★ · ' + money(clean.net), 'mint') : '') +
    (s.repeatId != null ? pair('Your record', bestRating(s, s.repeatId) + '★') : '') +
    termLabel(s.repeatId) + closeBar(), true,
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
    $('reviewNote').textContent = bill.expressBonus
      ? (s.bugs ? Math.ceil(bill.expressLeft) + 's · ' : 'Express ') + '+' + money(bill.expressBonus)
      : s.bugs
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
  const perfect = rows.filter(r => r.best === 10)
  const open = rows.filter(r => r.best < 10)
  const atTopRank = ratingCap(s) === 10
  if (atTopRank) open.sort((a, b) => a.best - b.best)
  const hint = atTopRank && open.length ? 'Lowest ratings first.' :
    'Replay a shipped project for another payout. Your best rating stays on record.'
  show(
    '<h2>Choose a past project</h2><small class="replayHelp">' +
      hint + '</small><div id="repeatList"></div>' + closeBar(), true,
  )
  on('ok', closeModal)
  const rowsHtml = entries => entries.map(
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
        ' lines · Your record ' + best + '★</small>' +
        (best === 10 ? '' : '<small>If bug-free ' + stars + '★' +
        (best >= ratingCap(s)
          ? ' · Rank limit reached'
          : chance === 1 ? ' · Beta bonus included'
          : chance ? ' · 1 in 3 chance of +1★'
          : audited > stars && audited > best ? ' · ' + audited + '★ with audit'
          : stars <= best ? ' · No extra stars yet' : '') +
        '</small>') + (comebacks.has(id) && best < ratingCap(s)
          ? '<small class="mint">Beat your record with no bugs to win back users and reopen the premium sale</small>' : '') +
        termLabel(id) + '</span><b>' +
        money(net) +
        (stars > best
          ? '<small class="mint">+' + (stars - best) + '★</small>'
          : '') +
        '</b></button>',
    )
    .join('')
  $('repeatList').innerHTML = rowsHtml(open) +
    (perfect.length ? '<details id="perfectProjects"><summary>10★ projects · ' +
      perfect.length + '</summary><div>' + rowsHtml(perfect) + '</div></details>' : '')
  $('repeatList').onclick = (e) => {
    const button = e.target.closest('button[data-job]')
    if (!button) return
    select(Number(button.dataset.job))
    closeModal()
    $('repeat').focus({ preventScroll: true })
  }
}
function openProject(id) {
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
function board() {
  const r = s.history.at(-1)
  const upcoming = jobs[s.job]
  const nextBill = upcoming && invoice({ ...s, license: s.keepRights && canLicense(s) })
  const selected = Number($('older')?.value ?? r.job)
  let id = selected < s.job ? selected : r.job
  if (!upcoming && bestRating(s, id) === 10 && selected === r.job) {
    // When a replay reaches 10★, offer another unfinished job.
    const next = jobs.findIndex((_, i) => bestRating(s, i) < 10)
    if (next !== -1) id = next
  }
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
    (r.okr ? '<small class="mint">Payroll · +' + money(r.okr) + '</small>' : '') +
    (r.clientBonus ? '<small class="mint">Returning client +' + money(r.clientBonus) + (r.clientStar ? ' · +1★' : '') + '</small>' : '') +
    (r.betaStar ? '<small class="mint">Beta testers +1★</small>' : '') +
    (newPoint && unused(s)
      ? '<button id="spendPoint">+1 skill point ↗</button>'
      : '') +
    (unlocked.length
      ? '<small class="mint">Unlocked ' +
        unlocked.map((t) => t.name).join(', ') +
        '</small>'
      : '') +
    '</div><div class="offers"><button id="next">' +
    (upcoming ? '<span class="label">New contract</span><b>' +
    projectIcons[s.job] +
    upcoming.name +
    '</b>' +
    short(upcoming.target) +
    ' lines · Est. ' +
    money(nextBill.net) +
    ' · ' +
    nextBill.stars +
    '★' + termLabel(null) +
    (referenceReady(s) ? '<small style="display:block;color:inherit">Reference · +75% output</small>' : '')
    : '<span class="label">Earth saved!</span><b>View endings</b>Open Inbox') +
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
          ? (best === 10 ? ' · Perfect!' : ' · Rank limit reached')
          : chance ? ' · 1 in 3 for +1★ if bug-free'
          : audited > best ? ' · Audit + no bugs for +' + (audited - best) + '★'
          : ' · No extra stars yet') +
      '</small>' + termLabel(id)
  }
  on('older', () => pickRepeat(id, refresh))
  refresh(id)
  if ($('spendPoint')) on('spendPoint', () => $('tabs').children[3].click())
  on('next', () => {
    if (upcoming) return openProject(s.job)
    $('tabs').children[4].click()
    const archive = $('endingArchive')
    archive.open = !archive.hidden
    const target = $('endingMail').hidden ? archive : $('endingMail')
    $('apps').scrollTop += target.getBoundingClientRect().top - $('apps').getBoundingClientRect().top
  })
  on('repeat', () => openProject(id))
}
function render() {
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
  room()
  $('installed')
    .querySelectorAll('[id^=perk]')
    .forEach((el) => el.remove())
  perks()
  news()
  mailroom()
  endingMail()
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
            'Shortcut',
            '+' + short(lines) + (feeChange ? ' · ' + feeChange + '% fee' : ''),
          )
        if (choice === 1)
          return pair(
            'Delegated audit',
            (fixed ? short(fixed) + (fixed === 1 ? ' bug fixed' : ' bugs fixed') : 'Code checked') +
              (guarantee ? ' · +' + guarantee + '% if bug-free' : '') +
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
  const clean = preview && r.bugs ? shippingQuote({ ...s, bugs: 0, reviewSeconds: Infinity }) : null
  return (
    '<div class="bill">' +
    (r.betaStar
      ? pair('Beta testers', '+1★ included', 'mint')
      : r.betaPossible != null
        ? pair('1 in 3 chance of +1★', '+' + money(r.betaPossible), 'mint')
        : '') +
    (clean ? pair(r.expressBonus ? 'Clean after deadline' : 'Bug-free',
      clean.stars + '★ · ' + money(clean.net)) : '') +
    (r.expressBonus ? pair(r.forgiven ? 'Express · rating kept' : 'Express delivery', '+' + money(r.expressBonus), 'mint') : '') +
    pair('Gross fee', '$' + fmt(r.gross)) +
    (r.reviewBonus ? pair('Code review', '+$' + fmt(r.reviewBonus), 'mint') : '') +
    (r.salesBonus
      ? pair(r.retained && r.launchReach ? 'Sales · extra users' : 'Sales bonus', '+$' + fmt(r.salesBonus), 'mint')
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
    (r.clientBonus ? pair('Returning client' + (r.clientStar ? ' +1★' : ''), '+$' + fmt(r.clientBonus), 'mint') : '') +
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
    (r.okr ? pair('Paid separately by Payroll',
      '+' + money(r.okr), 'mint') : '') +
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
      (s.bugs && shippingQuote(s).expressBonus ? 'Timer paused' : clock(s.seconds)) +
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
      { ...bill, ...payday(s), orderResults: s.orderResults },
      true,
    )
    $('ship').textContent = 'Ship · ' + money(bill.net)
    if (!canLicense(s)) return
    const alternative = shippingQuote({ ...s, license: !s.license })
    const retained = s.license ? bill : alternative
    const cash = s.license ? alternative : bill
    $('terms').title = cash.salesBonus
      ? 'Keep rights for subscriptions. Half the Sales bonus attracts more users.'
      : 'Trade 25% of your project pay for subscriptions.'
    $('terms').setAttribute('aria-pressed', String(s.license))
    $('terms').textContent = s.license ? '☑ Keep rights' : '☐ Keep rights'
    $('deal').textContent =
      '−' +
      money(cash.net - retained.net) +
      ' now · +' +
      money(rent(makeProduct(retained))) +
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
  customerFeedback(report)
  shipmentSurprise(report)
  if (report.returningUsers)
    corner('actionFeedback', j.name + ' · Comeback', '+' + fmt(report.returningUsers) + ' users · Premium offer reopened')
  achievements()
  save()
  if (s.job === jobs.length && !report.repeat) {
    // A short final chord, with no delay before the next choice.
    beep(523, 0.35)
    beep(659, 0.42)
    beep(784, 0.55)
  } else if (report.stars === 10 && report.earnedStars) {
    beep(784, 0.18)
    beep(1175, 0.3)
  } else if (report.okr) {
    beep(659, 0.14)
    setTimeout(() => beep(988, 0.22), 90)
  } else beep(960, 0.24)
  samples = [[performance.now(), s.total]]
  expires = 0
  render()
  if (s.promoted != null) {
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
        'Campus IT bought your social network. Your first support ticket is from the dean. He wants to know who made the poll. You can now hire developers in Upgrades.',
        'Choose how you’ll lead your team. HR has issued you a second calendar.',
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
            promotionIcon(i) +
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
      '<div class="label">Management memo</div><h2>' +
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
        closeBar(),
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
  $('crt').querySelectorAll('.confetti,.danceBot').forEach(el => el.remove())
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
// A tiny stage in the monitor. All positions are whole pixels, including the dance steps.
function curtainCall(id) {
  const stage = $('curtain')
  const draw = endingScene(stage.getContext('2d'), id)
  let frame = 0
  function paint() {
    if (!stage.isConnected) return
    draw(frame++)
    if (!reduceMotion()) setTimeout(paint, 155)
  }
  paint()
}

// The credits animate this scene. The souvenir card captures one fixed pose.
function endingScene(ctx, id) {
  const ink = '#17182f', gold = '#ffdb77', mint = '#85ffcb', pink = '#ff829a', sky = '#84dafa'
  const palette = [mint, pink, gold, sky, '#bea0ff']
  const rect = (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(x,y,w,h)
  }
  function disk(x,y,r,color) {
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r*r - dy*dy))
      rect(x-dx,y+dy,dx*2+1,1,color)
    }
  }
  function guest(x,y,i,robot,step) {
    const color = palette[i % 5]
    const skin = robot ? '#d2f3ff' : ['#ffc48f','#c77854','#ffe2b7'][i%3]
    const beat = (step + i) % 4
    const lift = beat === 1 || beat === 3
    rect(x-7,y,15,2,'#15152b')
    for (const d of [-1,1]) {
      const kick = beat === d+1
      rect(x+d*2-1,y-6,3,5,ink)
      rect(x+d*(kick ? 4 : 2)-2,y-(kick ? 3 : 1),5,2,skin)
    }
    y -= lift ? 2 : 0
    x += beat === 2 ? 1 : beat === 0 ? -1 : 0
    for (const d of [-1,1]) {
      const up = lift || beat === d+1
      rect(x+d*5-1,y-10,3,3,color)
      rect(x+d*7-1,y-(up ? 13 : 9),3,5,skin)
    }
    rect(x-4,y-11,9,7,color)
    rect(x-1,y-10,2,4,ink)
    rect(x-5,y-19,11,8,skin)
    if (robot) {
      rect(x,y-22,1,3,sky)
      rect(x-1,y-23,3,2,pink)
      rect(x-6,y-17,13,5,ink)
      for (const d of [-2,2]) rect(x+d-1,y-16,2,3,mint)
    } else {
      const hair = [ink,'#8f462e','#583461',gold][i%4]
      rect(x-5,y-21,11,4,hair)
      rect(x-6,y-19,3,6,hair)
      if (i%2) rect(x-4,y-23,6,3,hair)
      for (const d of [-2,2]) rect(x+d,y-16,1,2,ink)
      rect(x,y-13,2,1,'#993e42')
    }
  }
  function duck(x,y) {
    rect(x-5,y-3,10,4,gold)
    rect(x+1,y-7,5,5,gold)
    rect(x+4,y-6,1,1,ink)
    rect(x+5,y-4,3,2,'#ff9348')
    rect(x-6,y-4,2,2,gold)
  }
  const boat = id === 'acquired', solo = id === 'independent'
  const orbit = id === 'replaced', cafe = id === 'homecoming'
  return function draw(t) {
    rect(0,0,240,64,ink)
    if (boat || solo) {
      const skyBands = boat ? ['#784f83','#bb6784','#fa917a','#ffbd75'] :
        ['#328fc8','#52b9da','#7edcda','#b4eedc']
      skyBands.forEach((c,i) => rect(0,10*i,240,10,c))
      disk(boat ? 57 : 174,boat ? 31 : 17,boat ? 15 : 10,'#fff2ab')
      rect(0,39,240,25,'#256187')
      for (let i=0;i<50;i++) {
        const x = (i*37+t)%240
        rect(x,39+i*13%25,3+i%11,1,Math.abs(x-(boat ? 57 : 174))<19 ? gold : '#62a6b0')
      }
      if (boat) {
        const y = 44 + (t%6<3 ? 0 : 1)
        for(let i=0;i<8;i++) rect(87+i,y+i,66-2*i,1,i<6 ? '#fff1cb' : pink)
        rect(123,y-37,2,37,ink)
        for(let i=0;i<31;i++) rect(126,y-35+i,i,1,i%10<3 ? pink : '#fff1cb')
        guest(108,y-2,0,false,Math.floor(t/3))
        duck(180,51+t%2)
      } else {
        rect(0,57,240,7,'#ffdb98')
        for (const x of [36,206]) {
          rect(x,18,4,42,'#894552')
          for (let i=0;i<18;i++) {
            for (const d of [-1,1]) {
              rect(x+d*i,10+Math.floor(i*i/22),5,4,'#18645a')
              rect(x+d*i,15+Math.floor(i*i/38),4,4,'#249874')
            }
          }
        }
        rect(75,48,90,16,'#e99863')
        rect(68,45,104,4,gold)
        guest(118,44,1,false,Math.floor(t/2))
        duck(141,44-t%3)
        rect(90,36,9,9,'#fff5cd')
        rect(98,38,4,5,'#fff5cd')
        for(let i=0;i<3;i++) rect(91+(t+i)%4,32-i*4,4,2,'#ffdcbe')
      }
    } else {
      for(let i=0;i<54;i++) rect(i*73%240,i*13%44,1,1,(i+t)%6 ? '#7976b0' : gold)
      if (orbit) {
        disk(120,54,49,sky)
        disk(120,55,47,'#346aca')
        for(let i=0;i<21;i++) rect(90+i*17%47,17+i*7%25,12,4,i%3 ? '#4acb9e' : '#dbfbff')
      } else if (cafe) {
        for(let i=0;i<6;i++) {
          rect(40*i+2,5,36,44,'#a24d50')
          rect(40*i+5,9,30,38,'#ffac67')
          rect(40*i+7,11,26,34,'#673958')
          rect(40*i+19,10,2,36,'#ffac67')
        }
        for(let i=0;i<24;i++) rect(i*10,0,10,9+i%2*3,i%2 ? '#f66165' : '#fff3bf')
      } else {
        for(let i=0;i<20;i++) {
          const y = 14+i*17%22
          rect(12*i,y,11,51-y,'#383361')
          for(let j=y+2;j<48;j+=5) rect(12*i+2,j,6,2,palette[(j+i)%5])
        }
        if (id === 'executive') {
          // Floor-to-ceiling windows, a desk and a very short meeting.
          for (let x=18;x<240;x+=40) rect(x,0,3,51,ink)
          rect(0,16,240,2,ink)
          rect(0,45,240,6,'#75516a')
          rect(17,37,52,4,'#ffc079')
          for (const x of [21,62]) rect(x,41,3,10,'#874754')
          rect(38,30,3,7,ink)
          rect(29,21,21,13,ink)
          rect(31,23,17,9,'#52b9ae')
          rect(33,25,10,1,mint)
          rect(33,28,6,1,mint)
          rect(178,26,32,14,'#5b4359')
          rect(175,36,38,10,'#a85e69')
          for (const x of [178,207]) rect(x,46,3,5,ink)
        } else {
          for (const x of [25,75,165,215]) {
            rect(x,0,2,49,x<120 ? pink : sky)
            rect(x-4,9,10,2,mint)
          }
        }
      }
      rect(0,51,240,13,'#392942')
      for(let i=0;i<16;i++) rect(i*15,51,14,2,palette[(i+Math.floor(t/3))%5])
      const count = cafe ? 10 : orbit ? 8 : id === 'singularity' ? 5 : 3
      for(let i=0;i<count;i++) {
        const x = 120+(2*i-count+1)*11 + (cafe ? (i<5 ? -7 : 7) : 0)
        guest(x,50+i%2*7,i,id === 'singularity' ? i!==2 : (cafe || orbit) && i%3===1,t)
      }
      if (cafe) {
        const y = 62-t%3
        duck(120,y)
        rect(118,y-15,11,8,ink)
        rect(119,y-11,9,3,'#ffb328')
        for (const x of [119,123,127]) rect(x,y-14,1,4,gold)
        rect(123,y-10,1,2,pink)
      }
      if (orbit || cafe) for(let i=0;i<(cafe ? 44 : 22);i++)
        rect((i*71+t)%240,(i*17+t*2)%48,2,3,palette[i%5])
    }
  }
}

function celebrateMastery() {
  const career = s
  ;[523,659,784,1047,988,1175,1319,1568].forEach((note,i) => setTimeout(() => {
    if (career === s && s.phase !== 'end') beep(note, i === 7 ? .65 : .26)
  }, i * 120))
  if (reduceMotion()) return
  const layer = document.createElement('div')
  layer.className = 'confetti'
  layer.setAttribute('aria-hidden','true')
  for (let i=0; i<72; i++) {
    const bit = document.createElement('i')
    bit.style.left = (i * 37 % 100) + '%'
    bit.style.background = ['#ffda63','#88ffce','#ff8a91','#91dfff','#bd99fd'][i%5]
    bit.style.animationDelay = (i * 41 % 930) + 'ms'
    bit.style.animationDuration = (1400 + i * 73 % 950) + 'ms'
    layer.append(bit)
  }
  $('crt').append(layer)
  setTimeout(() => layer.remove(), 3400)
}

function shipmentSurprise(report, random = Math.random) {
  if (s.history.length < 6 || report.bugs) return
  if ((report.okr || (report.stars >= 5 && random() < .08)) && !reduceMotion()) {
    const dancer = document.createElement('div')
    dancer.className = 'danceBot'
    dancer.setAttribute('aria-hidden', 'true')
    dancer.innerHTML = '<svg viewBox="0 0 20 20" shape-rendering="crispEdges">' +
      '<path fill="#14212e" d="M8 0h4v3h5v5h3v6h-4v3h2v3H2v-3h2v-3H0V8h3V3h5z"/>' +
      '<path fill="#c6efff" d="M4 4h12v7H4zM5 12h10v4H5zM1 9h2v4H1zM17 9h2v4h-2zM3 17h5v2H3zM12 17h5v2h-5z"/>' +
      '<path fill="#162137" d="M5 5h10v5H5z"/><path fill="#78ffd9" d="M7 6h2v3H7zM11 6h2v3h-2z"/>' +
      '<path fill="#ff8067" d="M9 1h2v2H9zM8 13h4v2H8z"/></svg>'
    $('crt').append(dancer)
    setTimeout(() => dancer.remove(), 2200)
  }
  if (random() < .008 && !s.letters.some(m => m.id === 'unusualRequest'))
    letter('unusualRequest', 'Re: Please disregard my last 46 emails',
      'We found the problem with ' + jobs[report.job].name + '. The cat was asleep on Enter. We have moved him to a less senior position.')
}

function careerTitle(card) {
  if (card.completion === 100) return 'The One Who Finished the Internet'
  if (s.job === jobs.length) return 'Planetary Tech Support'
  if (!s.job) return 'Intern of the Month'
  if (s.history.filter(r => r.clientBonus).length >= 5) return 'One More Tiny Change Specialist'
  if (s.products.length >= 5) return 'Landlord of the Internet'
  if (s.team > s.total / 2) return 'Chief Delegation Officer'
  if (s.ai + s.auto > s.total / 2) return 'Assistant to the Machines'
  if (s.history.every(r => !r.bugs)) return 'The Bug Whisperer'
  return s.job >= 16 ? 'Professional Keyboard Athlete' : 'Local Computer Person'
}

// Draw at export resolution. No screenshots, external assets or player data leave the device.
function careerPicture(card, title, stats, route) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = route ? 960 : 720
  const ctx = canvas.getContext('2d')
  const ink = '#15182c', mint = '#87f6c6', gold = '#ffdb78', white = '#fff3d7'
  const rect = (x,y,w,h,c) => {
    ctx.fillStyle = c
    ctx.fillRect(x*6,y*6,w*6,h*6)
  }
  function text(value,x,y,size,color=white,align='left',limit=180) {
    ctx.font = 'bold ' + size + 'px monospace'
    ctx.textAlign = align
    ctx.fillStyle = color
    ctx.fillText(value,x*6,y*6,limit*6)
  }
  const height = canvas.height / 6
  rect(0,0,200,height,ink)
  rect(2,2,196,height-4,route === 'homecoming' ? gold : mint)
  rect(3,3,194,height-6,ink)
  if (route) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(18,144,1164,320)
    ctx.clip()
    ctx.translate(0,144)
    ctx.scale(5,5)
    endingScene(ctx,route)(3)
    ctx.restore()
    const icon = document.createElement('template')
    icon.innerHTML = endingIcons[route]
    const path = icon.content.querySelector('path')
    ctx.save()
    const endingTitle = stories[route].title
    ctx.font = 'bold 39px monospace'
    const titleWidth = Math.min(81 * 6, ctx.measureText(endingTitle).width)
    ctx.translate(Math.round(192 * 6 - titleWidth) - 72,44)
    ctx.scale(6,6)
    ctx.fillStyle = path.getAttribute('fill')
    ctx.fill(new Path2D(path.getAttribute('d')))
    ctx.restore()
    text(endingTitle,192,14,39,white,'right',81)
  } else {
    ;['#352951','#513463','#8a4877','#d26578','#fe976d'].forEach((c,i) => rect(3,3+i*8,194,8,c))
    for (let i=0;i<31;i++) rect(5+i*43%190,5+i*7%22,1,1,'#ffecbe')
    for (let y=-13;y<=13;y++) {
      const r = Math.floor(Math.sqrt(169-y*y))
      if (y<4 || y%3) rect(155-r,24+y,2*r+1,1,gold)
    }
    for (let x=3; x<197; x+=9) {
      const y = x >= 156 && x <= 183 ? 20 : 24 + x*13%14
      rect(x,y,Math.min(11,197-x),44-y,'#302840')
      if (x%4 === 0) rect(x+4,y-5,1,5,ink)
      for (let j=y+2;j<40;j+=4)
        for (let k=1;k<8;k+=3)
          if ((j+x+k)%5 && x+k<196 && !(x+k>=164 && x+k<=183 && j>=27)) rect(x+k,j,2,2,(j+k)%3 ? '#986693' : gold)
    }
    rect(3,42,194,4,ink)
    rect(9,8,111,19,ink)
  }
  ctx.save()
  if (route) {
    ctx.translate(0,2)
    ctx.scale(.8,.7)
  }
  ctx.save()
  ctx.translate(66,60)
  ctx.scale(5.5,5.5)
  for (const part of document.querySelectorAll('.brand .logo path')) {
    ctx.fillStyle = part.getAttribute('fill')
    ctx.fill(new Path2D(part.getAttribute('d')))
  }
  ctx.restore()
  ctx.save()
  ctx.translate(174,78)
  ctx.scale(7,8)
  const first = brandLetters('LINES OF')
  ctx.fillStyle = mint
  ctx.fill(new Path2D(first.path))
  ctx.translate(first.width + 4,0)
  ctx.fillStyle = '#ffae78'
  ctx.fill(new Path2D(brandLetters('WORK').path))
  ctx.restore()
  ctx.restore()
  if (route) ctx.translate(0,240)
  else {
    // Duck on the roof, with a crown for a complete career.
    const pixels = [
      '      ######     ','     #yyyyyy#    ','     #yyyyky#    ',
      '     #yyyyyyyooo ',' #    #yyyyy#    ',' #y####yyyy#     ',
      ' #yyyyyyyyyy#    ','  #yoooooyyy#    ','   #yyyyyyy#     ','    #######      ',
    ]
    function stamp(rows,x,y) {
      rows.forEach((row,j) => [...row].forEach((v,i) => {
        if (v !== ' ') rect(x+i,y+j,1,1,({'#':ink,y:gold,k:ink,o:'#ff864e'})[v])
      }))
    }
    stamp(pixels,166,33)
    if (card.completion === 100) stamp(['y  y  y','yy y yy','yyyyyyy','ooooooo'],171,29)
  }
  text(title,100,56,49,white,'center')
  text('COMPANY VALUE',100,65,29,mint,'center')
  text('$' + fmt(card.score),100,78,78,gold,'center')
  rect(10,83,180,1,'#3b465c')
  stats.forEach(([label,value],i) => {
    text(label.toUpperCase(),31+46*i,92,28,mint,'center')
    text(value,31+46*i,101,39,white,'center',43)
  })
  text('nunogois.github.io/lines-of-work',100,113,28,'#b3b4d7','center')
  return canvas
}

function careerStats(card, credits = false) {
  return [
    credits ? ['Complete', card.completion + '%'] : ['Shipped', fmt(s.history.length)],
    ['Stars', fmt(s.stars)],
    credits ? ['Endings', card.endingsSeen + '/' + endingIds.length] : ['Lines', short(s.total)],
    ['Play time', clock(card.elapsed)],
  ]
}
function showCareerCard(back) {
  const card = scorecard(s)
  const title = careerTitle(card)
  const route = back === ending ? s.ending : null
  const stats = careerStats(card, !!route)
  const canvas = careerPicture(card,title,stats,route)
  const suffix = route ? '-' + stories[route].title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'') : ''
  const filename = 'lines-of-work' + suffix + '.png'
  show('<section class="careerCard" aria-label="Career card"><div class="row">' +
    btn('cardBack','Back','secondary') +
    '<button class="small secondary" id="cardShare" hidden>Share</button>' +
    '<a class="small primary" id="cardDownload" download>Save PNG</a></div>' +
    '<small role="status" id="cardStatus"></small><img id="cardPreview"></section>')
  const preview = $('cardPreview')
  $('cardDownload').download = filename
  preview.alt = (route ? stories[route].title + ' · ' : '') + title + ' · Company value $' + fmt(card.score) + ' · ' +
    stats.map(([label,value]) => label + ' ' + value).join(' · ')
  preview.src = $('cardDownload').href = canvas.toDataURL('image/png')
  on('cardBack',back)
  dialog.oncancel = e => { e.preventDefault(); back() }
  if (!navigator.share || !navigator.canShare) return
  canvas.toBlob(blob => {
    if (!blob || !preview.isConnected) return
    const data = {title: 'Lines of Work', files:[new File([blob],filename,{type:'image/png'})]}
    if (!navigator.canShare(data)) return
    $('cardShare').hidden = false
    on('cardShare', async () => {
      try {
        await navigator.share(data)
      } catch (error) {
        if (preview.isConnected && error.name !== 'AbortError')
          $('cardStatus').textContent = 'Sharing is unavailable. Use Save PNG instead.'
      }
    })
  })
}

function highlightReel() {
  const most = s.history.reduce((a,b) => b.net > a.net ? b : a)
  const fixed = s.history.reduce((n,r) => n + Math.max(0,(r.found || 0) - r.bugs),0)
  const returns = s.history.filter(r => r.clientBonus).length
  const lines = [
    ['You', s.total - s.auto - s.team - s.ai], ['Your team', s.team],
    ['AI assistants', s.ai], ['The agents', s.auto],
  ].sort((a,b) => b[1]-a[1])
  const quip = returns ? 'You answered ' + returns + (returns === 1 ? ' “quick favor.”' : ' “quick favors.”') + ' Word got out.' :
    lines[0][0] === 'You' ? 'Your keyboard has requested a transfer.' :
    lines[0][0] === 'Your team' ? 'Your team did the typing. You did the very important nodding.' :
    'The machines wrote the most code. You still had to click “I agree.”'
  return '<p>' + quip + '</p><div class="reel">' +
    pair('Biggest payday', jobs[most.job].name + ' · ' + money(most.net)) +
    pair('Most code written by', lines[0][0] + ' · ' + short(lines[0][1]) + ' lines') +
    (returns ? pair('Encore requests filled', fmt(returns)) : '') +
    pair('Bugs evicted', fmt(fixed)) + '</div>'
}

function ending(celebrate = false) {
  const story = stories[s.ending]
  const card = scorecard(s)
  const contribution = lines => fmt(lines) + ' · ' + pc(lines / (s.total || 1))
  show(
    '<section class="finale"><div class="row"><b class="mint">' + endingIcons[s.ending] + endingBadges[s.ending] +
    '</b><small>You got ' + card.endingsSeen + '/' + endingIds.length + ' endings</small></div>' +
    '<canvas id="curtain" aria-hidden="true" width="240" height="64"></canvas>' +
    '<h2>' + story.title + '</h2><p class="storyText">' + story.story + '</p>' +
    '<b class="mint">Thank you for playing!</b>' +
    '<p>Continue to try other offers in your Inbox. Replay these credits under Endings. You keep your progress.</p>' +
    btn('backEnding', 'Continue career', 'primary') +
    btn('endingCard', 'Career card', 'secondary') +
    '<h3>Your career highlights</h3>' + highlightReel() +
    pair('Company value', money(card.score), 'mint') +
    pair('Career completion', card.completion + '%', 'mint') +
    '<details><summary>Who wrote the code?</summary>' +
    pair('You', contribution(s.total - s.auto - s.ai - s.team)) +
    pair('Team', contribution(s.team)) +
    pair('AI prompts', contribution(s.ai)) +
    pair('Agents', contribution(s.auto)) +
    (s.products.length || s.passiveCash ? pair('Portfolio income', money(s.passiveCash)) : '') +
    pair('Bug deductions', '$' + fmt(s.lost)) +
    pair('Final balance', money(s.cash)) +
    '</details><div class="row">' +
    btn('past', 'Stats', 'secondary') + btn('endSettings', 'Settings', 'secondary') + btn('endHelp', 'Help', 'secondary') + '</div></section>',
  )
  curtainCall(s.ending)
  if (celebrate === true) {
    const canvas = $('curtain')
    const notes = [392,494,587,784,659,784,988,1175].slice(0, 3 + endingIds.indexOf(s.ending))
    notes.forEach((note,i) => setTimeout(() => {
      if (canvas.isConnected) beep(note, 0.26)
    }, i * 120))
  }
  on('backEnding', () => {
    resumeCareer(s)
    home()
    samples = [[performance.now(), s.total]]
    commitChange()
  })
  on('endingCard', () => showCareerCard(ending))
  on('past', statsScreen)
  on('endHelp', showHelp)
  on('endSettings', showSettings)
}
on('log', statsScreen)
function closeToGame() {
  on('ok', s.phase === 'end' ? ending : closeModal)
  if (s.phase === 'end') dialog.oncancel = e => {
    e.preventDefault()
    ending()
  }
}

function statsScreen() {
  const card = scorecard(s)
  const rows = s.history.slice().reverse().map(r =>
    '<details class="entry"><summary>' + projectIcons[r.job] + jobs[r.job].name +
    (r.repeat ? ' · Replay' : '') + '<small>' + r.stars + '★ · ' + money(r.net) +
    (r.shippedAt ? ' · ' + new Date(r.shippedAt).toLocaleDateString() : '') +
    '</small></summary><p>' + fmt(r.lines ?? jobs[r.job].target) + ' lines · ' +
    fmt(r.bugs) + (r.bugs === 1 ? ' bug' : ' bugs') + ' · <span class="jobDuration">' + clock(r.seconds) + '</span>' +
    '</p>' + billHtml(r) + '</details>')
  show(
    '<section class="statsPanel"><div class="row"><h2>Stats</h2><span>Company value <b class="mint">' +
    money(card.score) + '</b></span></div>' +
    '<div class="statGrid">' + careerStats(card).map(([label,value]) =>
      '<div><small>' + label + '</small><b>' + value + '</b></div>').join('') +
    '</div></section><details id="pastJobs"><summary>Past jobs (' + fmt(rows.length) + ')</summary>' +
    (rows.join('') || '<p>Your first invoice will appear here.</p>') + '</details>' +
    closeBar('ok', btn('historyCard', 'Career card', 'secondary')), true,
  )
  on('historyCard', () => showCareerCard(statsScreen))
  closeToGame()
}
on('help', showHelp)
function showHelp() {
  const repository = `<a class="small secondary" href="https://github.com/nunogois/lines-of-work"
    target="_blank" rel="noopener noreferrer" aria-label="GitHub repository (opens in a new tab)">
    <svg aria-hidden="true" width="1.1em" height="1.1em" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
    </svg>GitHub</a>`
  show(
    '<h2 id="howToPlay">How to play</h2>' +
    '<p><b class="mint">Type or tap</b> to write code. Keep going to fix bugs.</p>' +
    '<p><b class="mint">Ship</b> to check your pay. Confirm to get paid.</p>' +
    '<p><b class="mint">Buy upgrades</b> to work faster. Check your Inbox for client requests.</p>' +
    (s.job ? '<p><b class="mint">Replay a job</b> for cash. Beat your record for more stars.</p>' : '') +
    '<small>' + (storageOK ? 'Progress saves automatically in this browser.' :
      'This browser can’t save your progress.') + '</small>' + closeBar('ok', repository), true,
  )
  closeToGame()
}
// Loop decoded samples on the audio clock so the browser never has to seek
// or restart the MP3 at the seam. Keep the playhead across mute and tab changes.
const musicURL = 'night-shift.mp3?v=' + gameVersion
let musicStarted = false, musicGain, musicSource, musicBuffer, musicLoading, localMusic
let musicPosition = 0, musicStart = 0

function musicFailed(error) {
  if (error.name === 'AbortError') return
  musicStarted = false
  if (error.name === 'NotAllowedError') return
  prefs.music = 0
  if ($('music')) {
    updateChannel('music')
    $('musicValue').textContent = 'Unavailable'
  }
}
function syncMusic() {
  if (!musicStarted || !prefs.music || document.hidden || !$('titleScreen').hidden) {
    localMusic?.pause()
    if (musicSource) {
      musicPosition = (musicPosition + context.currentTime - musicStart) % musicBuffer.duration
      musicSource.stop()
      musicSource = null
    }
    return
  }
  const gain = (prefs.music / 100) ** 2
  // Local file previews cannot fetch adjacent files through Web Audio.
  if (location.protocol === 'file:' || !window.AudioContext) {
    localMusic ??= new Audio(musicURL)
    localMusic.loop = true
    localMusic.volume = gain
    if (localMusic.paused) localMusic.play().catch(musicFailed)
    return
  }
  ensureAudio()
  if (!musicBuffer) {
    if (musicLoading) return
    musicLoading = fetch(musicURL)
      .then(response => {
        if (!response.ok) throw new Error('Music unavailable')
        return response.arrayBuffer()
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        musicBuffer = buffer
        musicGain = context.createGain()
        musicGain.gain.value = 0
        musicGain.connect(context.destination)
        syncMusic()
      })
      .catch(musicFailed)
      .finally(() => { musicLoading = null })
    return
  }
  musicGain.gain.setTargetAtTime(gain, context.currentTime, 0.035)
  if (musicSource) return
  musicSource = context.createBufferSource()
  musicSource.buffer = musicBuffer
  musicSource.loop = true
  musicSource.connect(musicGain)
  musicStart = context.currentTime
  musicSource.start(musicStart, musicPosition)
}
function unlockMusic() {
  if (prefs.music && context?.state === 'suspended') context.resume()
  if (!prefs.music || musicStarted) return
  musicStarted = true
  syncMusic()
}
document.addEventListener('click', unlockMusic, true)
document.addEventListener('keydown', unlockMusic, true)
document.addEventListener('visibilitychange', syncMusic)

function applyMotion() {
  document.documentElement.classList.toggle('reducedMotion', reduceMotion())
  $('motion')?.setAttribute('aria-checked', String(reduceMotion()))
}
systemMotion.addEventListener('change', applyMotion)
applyMotion()

const channels = { music: 'Music', volume: 'Sound effects' }
function channelValue(id) {
  return id === 'music' ? prefs.music : volume
}
function updateChannel(id) {
  const value = channelValue(id)
  const slider = $(id)
  const label = value ? value + '%' : 'Muted'
  slider.value = value
  slider.setAttribute('aria-valuetext', label)
  slider.style.setProperty('--level', value + '%')
  $(id + 'Value').textContent = label
  const toggle = $(id + 'Mute')
  toggle.setAttribute('aria-label', (value ? 'Mute ' : 'Unmute ') + channels[id].toLowerCase())
  toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
    '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>' +
    (value ? '<path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>' : '<path d="M16 9l6 6m0-6-6 6"/>') + '</svg>'
}
function setChannel(id, value) {
  if (value) prefs[id + 'Last'] = value
  if (id === 'music') {
    prefs.music = value
    musicStarted = true
    syncMusic()
  } else {
    volume = value
    if (masterGain) masterGain.gain.value = (volume / 100) ** 2
  }
  updateChannel(id)
}
function showSettings() {
  const rows = Object.entries(channels).map(([id, name]) =>
    '<div class="channel"><button class="speaker" id="' + id + 'Mute"></button>' +
    '<div><label for="' + id + '">' + name + '</label><span id="' + id + 'Value" aria-hidden="true"></span>' +
    '<input type="range" min="0" max="100" id="' + id + '"></div></div>').join('')
  show('<section id="preferences"><h2>Settings</h2>' + rows +
    '<button role="switch" id="motion">Reduced motion</button>' +
    '<button role="switch" id="popups">Pop-up messages</button></section>' +
    closeBar('ok', btn('resetProgress', 'Reset progress', 'secondary')), true)
  for (const id of Object.keys(channels)) {
    updateChannel(id)
    const commit = () => {
      save()
      if (id === 'volume') beep(600, 0.12)
    }
    $(id).oninput = e => setChannel(id, e.target.valueAsNumber)
    $(id).onchange = commit
    $(id + 'Mute').onclick = () => {
      setChannel(id, channelValue(id) ? 0 : prefs[id + 'Last'])
      commit()
    }
  }
  function bindSwitch(id, current, change) {
    const button = $(id)
    const update = () => button.setAttribute('aria-checked', String(current()))
    update()
    button.onclick = () => {
      change(!current())
      update()
      save()
    }
  }
  bindSwitch('motion', reduceMotion, value => {
    prefs.motion = value
    applyMotion()
  })
  bindSwitch('popups', () => prefs.popups, value => {
    prefs.popups = value
    if (!value) for (const card of document.querySelectorAll('.corner')) card.replaceChildren()
  })
  on('resetProgress', askReset)
  closeToGame()
}
on('settings', showSettings)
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
  const sprint = tick(s, dt)
  if (tab === 3 && !$('apps').hidden && couldPlan !== planning(s)) selectTab(3)
  // Let a manual hit stay visible over the next few background ticks.
  if ($('apps').hidden && (!lateProjectScale(s) || s.idle >= 0.5 || (bugs && !s.bugs))) {
    outputFeedback(before, bugs, ai, sprint)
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
