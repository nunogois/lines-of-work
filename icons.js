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
