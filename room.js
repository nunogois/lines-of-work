// Size the physical objects together. Reserve a shelf above the keys
// whenever there isn't enough desk to put accessories beside them.
function layoutDesk() {
  const station = document.querySelector('.station')
  const w = station.clientWidth,
    h = station.clientHeight
  const clamp = (a, x, b) => Math.max(a, Math.min(x, b))
  const compact = clamp(0, (1.34 - w / h) * 8, 1)
  const mw = Math.min(0.94 * w, (0.99 - 0.066 * compact) * h)
  const mh = mw / clamp(1.16, 0.65 + w / h, 1.62)
  const kw = Math.min(0.95 * w, (0.83 - 0.05 * compact) * h)
  const kh = kw / clamp(2.42, 1.95 + w / h, 3.32)
  const shelf = (w - kw) / 2 < kw * 0.245
  const spare = h - mh - kh
  const gap = Math.min(spare * 0.63, kw * (shelf ? 0.205 : 0.105))
  // On portrait phones, move the whole desk down without stretching the cable.
  const free = spare - gap
  const portraitPhone = w <= 600 && h > w
  const inset = portraitPhone
    ? parseFloat(getComputedStyle(station).getPropertyValue('--gesture-inset')) || 0
    : 0
  const bottom = portraitPhone ? Math.min(free * 0.43, 26 + inset) : free * 0.43
  const top = free - bottom
  const split = top + mh + 0.047 * mh
  const unit = Math.min(w / 240, mw / 167)
  const size = Math.min(kw * 0.094, shelf ? (gap - 0.047 * mh) * 0.88 : kh / 3)
  station.classList.toggle('shelf', shelf)
  for (const [name, value] of Object.entries({
    mw,
    mh,
    kw,
    kh,
    split,
    top,
    size,
    offset: gap - 0.047 * mh,
  }))
    station.style.setProperty('--' + name, value + 'px')
  return { w, h, unit, split, shelf, top }
}
function room() {
  const { w, h, unit, split, shelf, top } = layoutDesk()
  const k = level(s.job)
  const furnished = k > 0 || s.job >= 6
  const extras = k > 0 || s.job >= 10
  const starter = !k && s.job < 3
  const names = [
    'Bedroom',
    'Garage',
    'Loft studio',
    'Game studio',
    'Headquarters',
    'Data center',
  ]
  const [wall, shade, sky, light, wood, grain] = [
    ['#594358', '#483754', '#373466', '#ffcb86', '#aa6047', '#814335'],
    ['#576077', '#353650', '#cb745e', '#ffdb95', '#90604e', '#623e3c'],
    ['#697794', '#494568', '#659bd9', '#ffde97', '#be7955', '#8c523e'],
    ['#663d78', '#382d57', '#aa5e91', '#ff87a2', '#814668', '#572e51'],
    ['#485976', '#293449', '#f5a982', '#9effd6', '#744749', '#472f3b'],
    ['#32465b', '#192139', '#11152b', '#58edbd', '#435065', '#2a3446'],
  ][k]
  const ink = '#221b34',
    paper = '#ffe8b5'
  let art = ''
  function r(x, y, w, h, c) {
    art +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      c +
      '"/>'
  }
  function path(d, c) {
    art += '<path d="' + d + '" fill="' + c + '"/>'
  }
  function svg(y, height) {
    return `<svg viewBox="${120 - w / (2 * unit)} ${y} ${w / unit} ${height / unit}" shape-rendering="crispEdges" aria-hidden="true">${art}</svg>`
  }
  function city(x, y, w, h) {
    r(x - 2, y - 2, w + 4, h + 5, ink)
    r(x, y, w, h, sky)
    for (let n = 0; n < 32; n++)
      r(
        x + 1 + ((n * 23) % (w - 2)),
        y + 1 + ((n * n) % (h - 3)),
        1,
        1,
        n % 3 ? paper : light,
      )
    for (let a = 0; a < w - 5; a += 6) {
      const size = 5 + ((a * 7) % 16)
      r(x + a, y + h - size, 6, size, shade)
      for (let b = 3; b < size; b += 4)
        r(x + a + 1, y + h - b, 2, 1, b % 3 ? light : wall)
    }
    r(x + Math.floor(w / 2), y, 2, h, ink)
    r(x, y + Math.floor(h * 0.55), w, 2, ink)
    r(x - 4, y + h, w + 8, 2, '#d18b75')
  }
  function rack(x) {
    r(x, 5, 26, 78, ink)
    r(x + 2, 7, 22, 74, shade)
    for (let y = 9; y < 78; y += 7) {
      r(x + 3, y, 20, 6, '#293249')
      r(x + 4, y, 18, 1, '#66708a')
      for (let j = 0; j < 4; j++) r(x + 5 + 2 * j, y + 2, 1, 3, ink)
      r(x + 17, y + 2, 2, 2, light)
      r(x + 20, y + 2, 2, 2, '#f29468')
    }
  }
  function books(x, y) {
    for (let a = 0; a < 6; a++) {
      const h = 10 + ((a * 7) % 6)
      r(x + 4 * a, y - h, 4, h, ink)
      r(
        x + 4 * a,
        y - h,
        3,
        h,
        ['#ec896c', '#ffa972', '#a49bd9', '#54ada4', '#eea76e', '#d67372'][a],
      )
      r(x + 4 * a, y - 4, 3, 1, paper)
    }
    r(x - 3, y, 31, 4, ink)
    r(x - 3, y, 31, 2, '#ce8662')
  }
  function fern(x, y) {
    r(x - 8, y + 12, 17, 2, grain)
    r(x - 6, y, 13, 11, ink)
    r(x - 5, y, 11, 10, '#c55945')
    r(x - 5, y, 7, 10, '#fc9261')
    r(x - 8, y - 2, 17, 5, ink)
    r(x - 7, y - 1, 15, 3, '#ffb36b')
    for (let a = -2; a < 3; a++) {
      const dx = a * 4,
        top = y - 21 + Math.abs(a) * 4
      r(x + dx, top + 2, 2, y - top - 4, '#236357')
      r(x + dx - 2, top, 6, 6, '#337d6a')
      r(x + dx - 1, top - 2, 4, 7, '#68bb76')
      r(x + dx - 2, top, 2, 3, '#99db81')
    }
  }
  function person(x, y, n) {
    r(x, y, 8, 7, ink)
    r(x + 1, y + 2, 6, 5, '#ffbb82')
    r(x + 5, y + 3, 1, 2, ink)
    r(x - 1, y + 7, 10, 7, n % 2 ? '#76cfc2' : '#ff9672')
    r(x - 2, y + 9, 8, 7, ink)
    r(x - 1, y + 10, 6, 5, shade)
  }
  r(-5000, -5000, 10000, 5115, wall)
  const lift = Math.max(
    0,
    Math.round(split / unit) - 115 - Math.max(0, top / unit - 72),
  )
  art += `<g transform="translate(0 ${-lift})">`
  for (let y = 5; y < 89; y += 12) r(-5000, y, 10000, 1, shade)
  if (k === 0) {
    // Night skyline, moon and a curtain above the bed
    city(3, 4, 57, 51)
    r(13, 11, 8, 12, paper)
    r(11, 13, 12, 8, paper)
    r(15, 10, 10, 10, sky)
    r(18, 19, 4, 2, sky)
    if (!starter) {
      path('M0 0H9V18H7V28H5V36H8V58H0Z', '#a05775')
      r(1, 1, 3, 54, '#d77578')
      r(0, 29, 7, 3, light)
    }
    r(0, 70, 42, 19, ink)
    r(1, 67, 13, 5, paper)
    r(2, 65, 10, 2, paper)
    r(1, 73, 36, 9, '#b7576b')
    r(1, 73, 35, 3, '#ed8273')
    r(9, 73, 2, 8, light)
    if (!furnished) {
      // A cracked wall and unpacked boxes.
      path('M207 0h2v9h4v6h-3v6h-2v-8h3v-2h-4z', shade)
      for (const [x, y] of [
        [214, 68],
        [207, 52],
      ]) {
        r(x, y, 24, 17, ink)
        r(x + 1, y + 1, 22, 15, '#926451')
        r(x + 10, y + 1, 4, 6, '#c49368')
      }
    } else {
      // Framed mountain print
      r(208, 4, 27, 34, ink)
      r(210, 6, 23, 30, paper)
      r(211, 7, 21, 28, '#df756c')
      r(217, 11, 7, 10, light)
      r(215, 13, 11, 6, light)
      path('M211 23L219 18L226 25L232 19V35H211Z', '#805278')
      path('M211 25L217 28L226 22L232 25V35H211Z', '#423658')
      r(213, 32, 14, 1, '#ffa983')
      books(210, 60)
    }
  } else if (k === 1) {
    r(0, 9, 38, 47, ink)
    r(1, 11, 36, 43, '#a06a53')
    for (let x = 3; x < 34; x += 4)
      for (let y = 13; y < 53; y += 4) r(x, y, 1, 1, '#664245')
    for (let x = 5; x < 32; x += 9) {
      r(x, 18, 3, 23, paper)
      r(x - 1, 32, 5, 12, '#fd8159')
      r(x - 1, 17, 5, 5, '#aeafb0')
    }
    city(187, 3, 49, 39)
    books(209, 62)
  } else if (k < 5) {
    for (let x = 3; x < 236; x += 48) city(x, 4, 42, 53)
    if (k === 3) {
      r(3, 24, 26, 54, ink)
      r(5, 26, 22, 8, '#e5527f')
      r(7, 28, 17, 3, paper)
      r(6, 38, 20, 16, '#283665')
      for (let a = 0; a < 6; a++)
        r(9 + a * 3, 40 + (a % 2) * 4, 2, 2, '#a7fce5')
      r(4, 58, 24, 4, '#a484e3')
      r(8, 56, 3, 2, '#ef627f')
    }
  } else {
    for (let x = 2; x < 240; x += 30) rack(x)
  }
  if (k && k < 5) {
    r(0, 74, 240, 3, ink)
    r(0, 73, 240, 2, '#c6855a')
  }
  if (s.up[3]) rack(210)
  for (let n = 0; n < s.crew.length; n++)
    person(
      n % 2 ? 227 - Math.floor(n / 2) * 10 : 3 + Math.floor(n / 2) * 10,
      60 + (n % 3) * 3,
      n,
    )
  // A slack string of warm bulbs across the wall.
  if (k < 4 && extras)
    for (let x = 0; x < 240; x++) {
      const y = Math.round(3 + 4 * Math.sin(x / 22) ** 2)
      r(x, y, 1, 1, ink)
      if (x % 15 === 0) {
        r(x, y + 1, 1, 2, ink)
        r(x - 1, y + 3, 3, 3, '#f5a769')
        r(x, y + 3, 1, 2, '#fff6bb')
      }
    }
  art += '</g>'
  r(-5000, 86, 10000, 29, grain)
  r(-5000, 88, 10000, 27, wood)
  r(-5000, 89, 10000, 1, '#df9976')
  for (let i = 0; i < 36; i++)
    r((i * 47) % 232, 90 + ((i * 7) % 24), 3 + (i % 10), 1, grain)
  r(27, 98, 186, 16, grain)
  r(79, 98, 82, 17, ink)
  r(81, 99, 78, 15, '#79645f')
  r(84, 101, 72, 10, '#574756')
  if (k < 5 && furnished) fern(14, 86)
  else if (k >= 5) rack(3)
  if (extras) {
    // Desktop speaker with a small tweeter
    r(211, 72, 21, 28, ink)
    r(213, 74, 17, 24, '#c89877')
    r(219, 76, 5, 5, ink)
    r(215, 85, 13, 9, ink)
    r(217, 83, 9, 13, ink)
    r(218, 86, 7, 7, '#4e4252')
    r(220, 88, 3, 3, '#c99c7e')
  }
  if (s.up[1]) {
    r(4, 101, 23, 7, ink)
    r(5, 102, 21, 4, '#64c7ac')
    r(7, 103, 10, 1, paper)
  }
  if (s.up[5]) {
    r(18, 75, 15, 16, ink)
    r(19, 76, 13, 13, '#244949')
    for (let y = 78; y < 88; y += 3) r(21, y, 7 + (y % 4), 1, '#94eec1')
  }
  $('room').innerHTML = svg(115 - split / unit, split)
  $('room').setAttribute('aria-label', names[k])
  art = ''
  r(-5000, 0, 10000, 5000, wood)
  for (let i = 0; i < 100; i++)
    r((i * 71) % 240, (i * 13) % 76, 4 + (i % 19), 1, i % 4 ? grain : '#efaa7c')
  for (const y of [9, 37, 69]) {
    r(-5000, y, 10000, 1, grain)
    r(-5000, y + 1, 10000, 1, ink)
  }
  r(0, 73, 240, 3, grain)
  r(76, 0, 88, 3, ink)
  r(78, 0, 84, 1, '#cfa886')
  // The keyboard is perspective-transformed, so use its painted top edge.
  const keyTop =
    ($('keyboard').getBoundingClientRect().top -
      $('surface').getBoundingClientRect().top) /
    unit
  const bend = Math.max(2, Math.round(keyTop * 0.45))
  r(107, 0, 2, bend + 1, ink)
  r(107, bend - 1, 14, 2, ink)
  r(119, bend, 2, Math.max(3, Math.ceil(keyTop) - bend + 3), ink)
  r(118, Math.max(0, Math.floor(keyTop) - 2), 4, 4, ink)
  $('surface').innerHTML = svg(0, h - split)
  art = ''
  if (!shelf) {
    path('M204 25H235L240 60H205Z', ink)
    path('M206 27H234L238 57H207Z', shade)
    art +=
      '<path d="M221 34V22Q221 14 216 12T213 0" stroke="' +
      ink +
      '" fill="none" stroke-width="1.5"/>'
    r(216, 32, 11, 17, ink)
    r(214, 35, 15, 12, ink)
    r(215, 36, 13, 9, '#c6ad94')
    r(217, 33, 9, 14, '#fce4bf')
    r(221, 33, 1, 6, ink)
    r(215, 39, 13, 1, '#977c77')
    $('surface').insertAdjacentHTML(
      'beforeend',
      `<svg id="mouse" viewBox="204 0 36 61">${art}</svg>`,
    )
  }
  const badge = $('keyLevel')
  const previous = Number(badge.dataset.level)
  badge.dataset.level = s.up[0]
  badge.textContent = 'LV ' + String(s.up[0]).padStart(2, '0')
  if (
    s.up[0] > previous &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    badge.animate(
      [
        { background: '#a0ffd4', color: '#173331', transform: 'scale(1.2)' },
        { transform: 'scale(1)' },
      ],
      { duration: 500 },
    )
  $('keyboard').classList.toggle('mechanical', s.up[0] > 0)
  // Keep the look stable across repaints and reloads for this shipment.
  const shades = s.history.length > 0 && s.history.length % 23 === 7
  let gear = has(s, 0)
    ? '<button id="duck" aria-label="Rubber duck" aria-expanded="false"><svg viewBox="0 0 18 16"><path fill="#38243c" d="M3 0h8v2h1v6h3V6h3v7h-2v2H5v-2H3V8H0V4h2V2h1z"/><path fill="#ffcf40" d="M4 1h6v2h1v4H9v2h7V8h1v4h-2v2H6v-2H4V8h3V7H3V3h1z"/><path fill="#ff814a" d="M0 5h5v2H0zM8 11h6v1H8z"/><path fill="#251e35" d="M5 3h2v2H5z"/>' +
      (shades ? '<path fill="#18152b" d="M1 3h11v1h-2v2H7V4H6v2H2V4H1z"/><path fill="#83ebde" d="M3 3h1v1H3zM8 3h1v1H8z"/>' : '') +
      '</svg></button><div id="duckTip">' + (shades ? 'Incognito duck · Lv ' : 'Rubber duck · Lv ') +
      s.perks[0] +
      ' · ' +
      effect(s, 0) +
      '× manual fixing speed' +
      (duckDriven(s)
        ? '<br>Duck-driven development · Half the work for the last three bugs'
        : '') +
      '</div>'
    : ''
  // Pixel models of purchased hardware and software.
  function item(label, pixels) {
    gear += `<span class="item"><button aria-expanded="false" aria-label="${label}"><svg viewBox="0 0 18 18" shape-rendering="crispEdges">${pixels}</svg></button><span class="tip">${label}</span></span>`
  }
  if (s.up[6])
    item(
      'Profiler · Lv ' + s.up[6] + ' · +' + 12 * s.up[6] + '% base fix speed',
      '<path fill="#291f32" d="M1 3h16v9h-4v4H1z"/><path fill="#ed865e" d="M2 4h10v11H2zM13 5h3v6h-3z"/><path fill="#ffe1b4" d="M2 4h10v2H2zM3 7h2v6H3z"/>',
    )
  if (s.up[1])
    item(
      'Test suite · Lv ' +
        s.up[1] +
        ' · −' +
        pc(1 - testRisk(s.up[1])) +
        ' bug risk · +' + testLines + ' test lines/press' +
        (s.up[1] >= 5 ? ' · +' + qualitySources(s).tests + '★' : ''),
      '<path fill="#242036" d="M2 1h14v16H2z"/><path fill="#61bd9a" d="M3 2h12v11H3z"/><path fill="#fff3cd" d="M4 14h11v2H4zM5 7h2v2h2V7h2V5h2v3h-2v2H9v2H7v-2H5z"/>',
    )
  if (s.up[5])
    item(
      'Code editor · Lv ' +
        s.up[5] +
        ' · ' +
        editorBoost(s.up[5]) +
        '× keyboard output' +
        (s.up[3] || s.up[4]
          ? ' · +' + pc(editorAutomation(s) - 1) + ' automation'
          : ''),
      '<path fill="#262036" d="M1 2h16v12h-6v1h3v2H4v-2h3v-1H1z"/><path fill="#b9a2c6" d="M2 3h14v10H2z"/><path fill="#194348" d="M3 4h12v8H3z"/><path fill="#7ef6c3" d="M5 6h6v1H5zM7 9h6v1H7z"/>',
    )
  if (has(s, 7))
    item(
      research[7].name +
        ' · Lv ' +
        s.perks[7] +
        ' · ' +
        perkText(7, s.perks[7], s),
      '<path fill="#31273c" d="M0 3h18v13H0z"/><path fill="#edb793" d="M2 5h4v4H2zm5 0h4v4H7zm5 0h4v4h-4zM2 10h14v4H2z"/>',
    )
  if (s.up[2])
    item(
      'AI assistant · Lv ' +
        s.up[2] +
        ' · ' +
        short(burstSize(s)) +
        ' lines every 8 presses',
      '<path fill="#332340" d="M1 5h16v11H1zM8 1h2v5H8z"/><path fill="#9ad7e7" d="M2 6h14v8H2zM7 1h4v2H7z"/><path fill="#272743" d="M5 8h2v4H5zm6 0h2v4h-2z"/>',
    )
  if (s.up[3])
    item(
      'Coding agents · Lv ' +
        s.up[3] +
        ' · ' +
        short(passive(s) - teamRate(s)) +
        ' lines/sec',
      '<path fill="#241f35" d="M2 1h14v16H2z"/><path fill="#887498" d="M3 2h12v3H3zm0 5h12v3H3zm0 5h12v3H3z"/><path fill="#7ffaba" d="M4 3h2v1H4zm0 5h2v1H4zm0 5h2v1H4z"/>',
    )
  if (s.up[7])
    item(
      'Build servers · Lv ' +
        s.up[7] +
        ' · ×' +
        fmt(serverBoost(s.up[7])) +
        ' all output · +' +
        5 * s.up[7] +
        '% automatic lines after 5s idle',
      '<path fill="#30263a" d="M1 3h16v13H1z"/><path fill="#acc0cf" d="M2 4h14v4H2zm0 6h14v4H2z"/><path fill="#205450" d="M3 5h8v2H3zm0 6h8v2H3z"/><path fill="#ff8254" d="M13 5h2v2h-2zm0 6h2v2h-2z"/>',
    )
  $('surface').insertAdjacentHTML(
    'beforeend',
    '<div id="gear">' + gear + '</div>',
  )
  if (!shelf && $('gear').querySelectorAll('button').length > 6)
    $('gear').style.setProperty('--size', 'calc(var(--kh) / 4.1)')
  for (const button of $('gear').querySelectorAll('button'))
    button.onclick = () => {
      const open = button.getAttribute('aria-expanded') === 'false'
      for (const other of $('gear').querySelectorAll('button'))
        other.setAttribute('aria-expanded', other === button && open)
    }
}
