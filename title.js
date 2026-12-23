// The title uses the same glass as the desktop. Draw once, only on a fresh save.
function showTitle() {
  const title = document.getElementById('titleScreen')
  if (!title.childElementCount) title.innerHTML = titleArt()
  title.hidden = false
  syncMusic()
  title.focus({ preventScroll: true })
  const inputs = new AbortController()
  const capture = { capture: true, signal: inputs.signal }
  // The desk keys normally type on pointerdown. Consume the entire start gesture.
  document.addEventListener('pointerdown', e => e.stopPropagation(), capture)
  function start(e) {
    if (e.repeat) return
    e.preventDefault()
    e.stopPropagation()
    inputs.abort()
    title.hidden = true
    unlockMusic()
    syncMusic()
  }
  document.addEventListener('click', start, capture)
  document.addEventListener('keydown', start, capture)
}

// The monitor, title screen and exported cards use the same bitmap lettering.
function brandLetters(label) {
  // Variable-width bitmap letters.
  const glyphs = {
    L: [24,24,24,24,24,24,31], I: [15,6,6,6,6,6,15],
    N: [51,59,59,63,55,55,51], E: [31,24,24,30,24,24,31],
    S: [15,24,24,14,3,3,30], O: [14,27,27,27,27,27,14],
    F: [31,24,24,30,24,24,24], W: [99,99,99,107,127,119,99],
    R: [62,51,51,62,60,54,51], K: [27,27,30,28,30,27,27],
  }
  let path = '', x = 0
  for (const letter of label) {
    if (letter === ' ') { x += 3; continue }
    const cols = ({ W:7, I:4, N:6, R:6 })[letter] || 5
    glyphs[letter].forEach((bits, row) => {
      for (let i = 0; i < cols; i++)
        if (bits & (1 << (cols-i-1))) path += 'M'+(x+i)+' '+row+'h1v1h-1z'
    })
    x += cols + 1
  }
  return { path, width: x - 1 }
}
function brandWordmark() {
  const {path, width} = brandLetters('LINES OF WORK')
  return `<svg viewBox="0 0 ${width} 7" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`
}
function titleArt() {
  function word(label, y, width, height, ink, shade) {
    const {path, width: units} = brandLetters(label)
    return `<g transform="translate(${-width/2} ${y}) scale(${width/units} ${height/7})">
      <path d="${path}" transform="translate(0 1)" fill="#12152e"/>
      <path d="${path}" transform="translate(0 .62)" fill="${shade}"/>
      <path d="${path}" fill="url(#${ink})"/></g>`
  }
  // Keep the decorative windows independent of gameplay randomness.
  let seed = 41
  const roll = n => (seed = seed * 16807 % 2147483647) % n
  let sky = ''
  for (let i=0; i<85; i++) {
    const x = roll(360), y = roll(155)
    if (x > 30 && x < 330 && y > 9 && y < 145) continue
    sky += `<path class="${i%5 ? '' : 'twinkle'}" fill="${i%5 ? '#668599' : '#fcf2bf'}" d="M${x} ${y} ${i%5 ? 'h1v1h-1z' : 'h1v2h2v1h-2v2h-1v-2h-2v-1h2z'}"/>`
  }
  for (const far of [true,false]) {
    const color = far ? '#24415b' : '#121d37'
    for (let x=0; x<360;) {
      const w = 9+roll(14)
      const y = 195 - Math.floor(Math.abs(x-180)*.19) - roll(24) + (far ? -12 : 9)
      sky += `<path fill="${color}" d="M${x} ${y}h${w}V210H${x}z m3 0v-4h5v4z"/>`
      if (roll(3)===0) sky += `<path fill="${color}" d="M${x+4} ${y}v-13h1v13z"/><rect x="${x+4}" y="${y-14}" width="1" height="1" fill="#ff9875"/>`
      for (let i=2;i<w-2;i+=4)
        for (let j=y+3;j<210;j+=5)
          if (roll(3)===0) sky += `<rect x="${x+i}" y="${j}" width="2" height="2" fill="${roll(4) ? '#488590' : '#ffbd83'}"/>`
      x += w+1
    }
  }
  return `<svg class="sky" viewBox="0 0 360 210" preserveAspectRatio="none" aria-hidden="true">${sky}</svg>
    <svg class="wordmark" viewBox="-120 0 240 110" aria-hidden="true">
      <defs>
        <linearGradient id="phosphor" x2="0" y2="1"><stop stop-color="#f2ffe1"/><stop offset="1" stop-color="#77ffca"/></linearGradient>
        <linearGradient id="apricot" x2="0" y2="1"><stop stop-color="#fff5bd"/><stop offset="1" stop-color="#ff995f"/></linearGradient>
      </defs>
      <g transform="translate(-112 2) scale(2.5)">${document.querySelector('.brand .logo').innerHTML}</g>
      <g transform="translate(24 0)">${word('LINES',1,176,40,'phosphor','#329e91')}</g>
      <path fill="#79debf" d="M-104 51h80v2h-80zm8 5h72v1h-72zM24 51h80v2H24zm0 5h72v1H24z"/>
      ${word('OF',47,32,12,'phosphor','#329e91')}
      ${word('WORK',64,224,40,'apricot','#c85a5f')}
    </svg>
    <span class="tagline">The Lost Art of Software Development</span>
    <span class="startPrompt">Press any key or tap</span>`
}
