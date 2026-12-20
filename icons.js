// One 8×8 sprite per contract, in catalog order. Each byte is a row.
const sprites = [
  // Bedroom
  '502800fc86fac070 81c3ffbdffdb7e3c 7eff42242c181808 427eff425a425a7e 3c66460c18001818 386c4444381c0e07 0066ffbdff7e3c18 3c18187e99a57e00 080a5c3e73ff0024 7e81a581bd997e00 3c7effbdff7e2418 006edbdbdbdbff18 061e121272f6e60c 3c7effdbffbd8142 183c187e81a5817e 183c180066ff6666',
  // Local business
  '66ffdb7e3c187e3c 42ff815d515d817e 00ff7e4242424266 7e425a42565a427e 7effff5581bdadff 06083c52a5f5a500 0076dbdbdbdb76ff 80fc547c3c006600 3c425a5258423c18 245aa542183c7e42 7e425a42ff95ff7e 007eff7e7eff7e00 3c429999423c1800 3c42ffbd81bda5ff 7e425a427e664224 183c7eff5a5a5aff',
  // Software
  '007effdbff7e6000 ff81bdb5b59181ff 1c222a223e227e40 3c4240fe829292fe 00386cf6ff7e0000 0003060e3e7e7eff 3c181824427eff7e 187e81a581bd7e0c 183c3c187effdbdb 7e425a524e46437e ff9999ff9999ff00 3c7e427e427e423c 01071f7ff71f3130 00f8999f9ff90000 3c24ff8199ff81ff 003c66c3db667e00',
  // Games
  '03070e1c38743ace 00187e5affff4200 004263361c183c18 003c6edbdb763c00 42815a24185a81c3 0c1c141474f4cc00 08182a7e5a7e5aff 1818183c4281423c 425a7fff5e3c1200 00183c66db997e00 1866db7e3c66c318 7effdb5a3c187e00 3c7edbff7e5a5a00 007eff99ff660000 18183c3c7e5a1818 003c7edbff664200',
  // Infrastructure
  '00f08c86feff6600 1818ff99ff81bdff 427e427e427e427e 183c181899db7e18 000033cc33cc3300 1818187eff183c00 0c18307e0c183000 8142241c38428100 00666600ffbdbd00 3c66dbdbff663c00 2010fe10087f0810 18183c7e18187e42 183c7e995aff5aff 3c425a5a423c187e 787e7f7e78404040 102844ba82ba82fe',
  // Space
  '1c30604040381c06 081c3e6bf77e1800 183c7effdbdbdbff 00ff9999ff183c00 0e1d3b776e3c1800 1818245a5a241818 0066bdda663c1818 3c66dbbdbd5a663c 181818183c667e3c 004299665a994200 185a3c7e3c5a1800 0066ffffdbff6600 183c7e995a5a7eff 187e99bd997e3c18 085a5a7e7e7e3c18 187effdbbd7e3c18',
].flatMap((row) => row.split(' '))

const projectIcons = sprites.map((hex, i) => {
  const color = [
    '#ffbb78',
    '#8ddcff',
    '#c8aeff',
    '#ff9fb2',
    '#a5ef99',
    '#ffe374',
  ][level(i)]
  return pixelIcon(hex, color)
})

function pixelIcon(hex, color) {
  const rows = hex.match(/../g)
  let pixels = ''
  rows.forEach((byte, y) => {
    for (let x = 0; x < 8; x++)
      if (parseInt(byte, 16) & (128 >> x))
        pixels += 'M' + (x + 1) + ' ' + (y + 1) + 'h1v1h-1z'
  })
  return (
    '<svg class="projectIcon" aria-hidden="true" viewBox="0 0 10 10" shape-rendering="crispEdges"><rect width="10" height="10" rx="1" fill="#12242c"/><path fill="' +
    color +
    '" d="' +
    pixels +
    '"/></svg>'
  )
}

// Boat, coffee, briefcase, robot, Earth and the desk duck.
const endingIcons = {
  acquired: pixelIcon('10181c1e3e10ff7e', '#87dcff'),
  independent: pixelIcon('502800fc86fac070', '#ffbc87'),
  executive: pixelIcon('3c24ff8118ff817e', '#d2adff'),
  singularity: pixelIcon('18107effa5ff427e', '#8affcb'),
  replaced: pixelIcon('3c76e3f1cff67c38', '#8dcaff'),
  homecoming: pixelIcon('001c143e9cfe7c38', '#ffe374'),
}

const appIcons = [
  'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  'M3 19l9-9a6 6 0 0 1 7-7l-4 4 2 2 4-4a6 6 0 0 1-7 7l-9 9z',
  'M3 21V7h11v14H3zm11-11h7v11h-7M6 11h1m3 0h1m-5 4h1m3 0h1m6-1h1m-1 3h1M6 7V3h5v4',
  'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-10 0v2h2v-2',
  'M10 3h4v4h-4zM3 16h4v4H3zm14 0h4v4h-4zM12 7v5m-7 4v-4h14v4',
  'M2 5h20v14H2zM2 6l10 8L22 6',
  'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v3q0 4 5 4M18 5h4v3q0 4-5 4M12 15v5M7 21h10',
]
function setupDock() {
  const apps = [$('home'), ...$('tabs').children]
  apps.forEach((button, i) => {
    button.title = button.textContent
    button.setAttribute('aria-label', button.title)
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="' +
      appIcons[i] +
      '"/></svg>'
  })
}

// Twelve-pixel shop sprites. Each layer is a single color.
function upgradeIcon(...layers) {
  const colors = {
    light: '#fff2cb', shade: '#84799d', dark: '#282236', mint: '#86faca',
    blue: '#7bd5ff', pink: '#ff91ad', gold: '#ffda66', orange: '#ff915e',
    purple: '#c0a3ff', teal: '#399c9b',
  }
  return '<svg class="upgradeIcon" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">' +
    layers.map(([color,shape]) => '<path fill="' + colors[color] + '" d="' + shape + '"/>').join('') + '</svg>'
}
const toolIcons = [
  // Keyboard
  upgradeIcon(['shade','M0 3h12v8H0z'],['light','M0 2h12v8H0z'],
    ['dark','M1 3h10v6H1z'],['light','M1 3h2v1H1zM4 3h1v1H4zM6 3h1v1H6zM8 3h1v1H8zM10 3h1v1h-1zM1 5h1v1H1zM3 5h1v1H3zM5 5h1v1H5zM7 5h1v1H7zM1 7h1v1H1zM10 7h1v1h-1z'],
    ['orange','M9 5h2v1H9zM3 7h6v1H3z']),
  // Test suite
  upgradeIcon(['blue','M2 1h8v11H2z'],['light','M3 2h6v9H3z'],['shade','M4 0h4v3H4z'],
    ['teal','M3 6h1v1h1v1h1V7h1V6h1V5h1v2H8v1H7v1H6v1H5V9H4V8H3z']),
  // AI assistant
  upgradeIcon(['purple','M0 2h9v7H4v1H3v1H2V9H0z'],['dark','M2 4h1v2H2zM5 4h1v2H5zM3 7h2v1H3z'],
    ['gold','M9 0h1v2h2v1h-2v2H9V3H7V2h2z']),
  // Coding agents
  upgradeIcon(['pink','M5 0h2v3H5z'],['blue','M1 3h10v7H1zM0 5h12v3H0zM3 10h6v2H3z'],
    ['dark','M2 4h8v4H2zM4 9h4v1H4z'],['mint','M3 5h2v2H3zM7 5h2v2H7z']),
  // Hire developer
  upgradeIcon(['purple','M0 9h1V8h2V7h3v1h1v1h1v3H0z'],['light','M2 2h5v4H6v1H3V6H2z'],
    ['orange','M2 1h5v1h1v2H6V3H3v2H1V2h1z'],['mint','M9 5h1v2h2v1h-2v2H9V8H7V7h2z']),
  // Code editor
  upgradeIcon(['teal','M0 1h12v10H0z'],['dark','M1 3h10v7H1z'],['mint','M0 1h12v2H0zM2 4h1v1h1v1h1v1H4v1H3v1H2V8h1V7h1V6H3V5H2zM6 8h4v1H6z'],
    ['orange','M1 1h2v1H1z']),
  // Profiler
  upgradeIcon(['gold','M2 0h5v1h1v1h1v5H8v1H7v1H2V8H1V7H0V2h1V1h1z'],
    ['dark','M2 1h5v1h1v5H7v1H2V7H1V2h1z'],['pink','M3 3h3v4H3zM2 4h5v1H2zM2 2h1v1H2zM6 2h1v1H6z'],
    ['orange','M7 7h2v1h1v1h1v1h1v2h-2v-1H9v-1H8V9H7z']),
  // Build servers
  upgradeIcon(['blue','M1 0h10v3H1zM1 4h10v3H1zM1 8h10v3H1z'],
    ['dark','M2 1h5v1H2zM2 5h5v1H2zM2 9h5v1H2z'],['mint','M8 1h2v1H8zM8 5h2v1H8z'],['orange','M8 9h2v1H8z']),
]
const perkIcons = [
  // Rubber duck
  upgradeIcon(['gold','M3 1h4v1h1v4H7v1h4V6h1v3h-1v1h-1v1H4v-1H3V6H2V2h1z'],
    ['dark','M3 3h1v1H3z'],['orange','M0 4h4v2H0zM6 8h4v1H6z']),
  // Stack Overflow
  upgradeIcon(['shade','M1 7h2v3h7V7h2v5H1z'],['orange','M4 8h5v1H4zM4 6h5v1H4zM5 3h2v1h3v1H7V4H5zM7 0h1v1h1v1h1v1H9V2H8V1H7z']),
  // Verbose mode
  upgradeIcon(['teal','M3 4h9v6h-2v2l-2-2H3z'],['light','M0 1h10v7H4v1H3v1H2V8H0z'],
    ['dark','M1 2h8v1H1zM1 4h8v1H1zM1 6h5v1H1z']),
  // Vibe coding
  upgradeIcon(['purple','M1 3h1V2h1V1h6v1h1v1h1v6h-1V4H9V3H3v1H2v5H1z'],
    ['pink','M0 6h4v5H1v-1H0zM8 6h4v4h-1v1H8z'],['light','M2 6h1v4H2zM9 6h1v4H9z']),
  // AI reviewer
  upgradeIcon(['blue','M4 0h1v2h4v6H0V2h4z'],['dark','M1 3h7v4H1z'],['light','M2 4h1v2H2zM6 4h1v2H6z'],
    ['mint','M4 9h2v1h1V9h1V8h1V7h1V6h2v2h-1v1h-1v1H9v1H8v1H6v-1H5v-1H4z']),
  // Enterprise architecture
  upgradeIcon(['blue','M4 0h6v12H4z'],['light','M1 5h6v7H1zM8 7h4v5H8z'],
    ['dark','M5 1h1v2H5zM8 1h1v2H8zM8 4h1v2H8zM2 6h1v2H2zM5 6h1v2H5zM3 9h2v3H3zM9 8h2v2H9z']),
  // Replace yourself
  upgradeIcon(['purple','M2 0h7v6H2zM2 6h8v2H2z'],['shade','M1 4h1v3H1zM10 4h1v3h-1zM5 8h2v2h3v1H2v-1h3z'],
    ['light','M2 11h2v1H2zM8 11h2v1H8z'],['pink','M3 1h5v1H3zM2 6h8v1H2z']),
  // Macro pad
  upgradeIcon(['shade','M1 1h10v11H1z'],['dark','M1 0h10v11H1z'],['mint','M2 1h3v4H2z'],['pink','M7 1h3v4H7z'],
    ['blue','M2 6h3v4H2z'],['gold','M7 6h3v4H7z']),
  // Maintenance bot
  upgradeIcon(['orange','M0 2h8v6H0zM2 0h2v2H2zM1 8h5v2H1z'],['dark','M1 3h6v4H1z'],
    ['light','M2 4h1v2H2zM5 4h1v2H5zM9 3h1v2h2v2h-1v1H9v1H8v1H7v1H6v1H4v-2h1V9h1V8h1V7h1V4h1z']),
]
