// Fixed contract catalog. All prices and targets depend on the catalog, never on player speed.
const titles = [
  'Café Menu Page|Cat Shelter Gallery|Pizza Order Form|Salon Booking Form|Pub Quiz Widget|Lost & Found Board|Pixel Pet|Study Timer|Weather Widget|Meme Generator|Recipe Roulette|Retro Guestbook|Playlist Shuffler|Pocket Arcade|Homework Bot|Campus Social Network',
  'Coffee Loyalty App|Shift Planner|Table Booker|Invoice Generator|Shopfront|Bike Rental|Library Kiosk|Grocery Express|Parking Meter|Pet Hotel|Restaurant POS|Event Ticketing|Courier Tracker|Local Marketplace|Transit Pass|City Services',
  'Team Chat|Kanban Cloud|Meeting Summarizer|Passwordless Login|Cloud Drive|Billing Dashboard|A/B Test Lab|Support Bot|Recruiting Portal|Log Explorer|Spreadsheet Engine|Data Warehouse|Ad Exchange|Video Conference|Enterprise Suite|SaaS for SaaS',
  'Dungeon Crawler|Kart Racing|Cozy Farm|Orbital Sandbox|Tactics Arena|Rhythm Studio|City Builder|Physics Engine|Dragon Simulator|Open World RPG|Mod Marketplace|Esports League|Battle Royale|VR Theme Park|Galactic MMO|Cloud Gaming Platform',
  'Fleet Dispatch|Robot Warehouse|Railway Grid|Port Logistics|Ocean Mapping|Flight Scheduler|Smart Power Grid|Satellite Weather|National Census|Global Payments|Automated Exchange|Internet Backbone|Robot Parliament|Predictive Mayor|Digital Nation|Autonomous City',
  'Lunar Relay|Orbital Command|Mars Habitat|Solar Array|Asteroid Mining|Deep Space GPS|Terraforming OS|Planetary Census|Climate Controller|Quantum Network|Solar Patrol|Earth Digital Twin|World Government|Executive AI|Human Override|Planetary Defense AI',
].flatMap((row) => row.split('|'))
const ranks = [
  'Script Kiddie',
  'Developer',
  'Team Lead',
  'Engineering Manager',
  'Director',
  'CTO',
]
const level = (j) => Math.min(5, Math.floor(j / 16))
// Slow exponential growth once automation arrives, for both upgrades and job sizes.
const growth = (n, early, late) =>
  early ** Math.min(n, 6) * late ** Math.max(0, n - 6)
const scale = (n) => growth(n, 1.48, 1.22)
// Keep each keyboard upgrade useful while solo contracts grow into team work.
const starterKeys = [0.3, 0.53, 1.25, 3.8, 8, 14, 21, 30, 38, 44, 50, 57, 65]
const keyboard = (n) => starterKeys[n] ?? scale(n - 2) * 2.6
const assistant = (n) => (n ? Math.round(6 * growth(n - 1, 1.6, 1.26)) : 0)
const agents = (n) => (n ? Math.round(5 * growth(n - 1, 1.86, 1.32)) : 0)
const catalog = [
  [1, 2, ...Array.from({ length: 24 }, (_, i) => 4 + i * 4)],
  Array.from({ length: 16 }, (_, i) => 1 + i * 6),
  Array.from({ length: 23 }, (_, i) => 5 + i * 4),
  Array.from({ length: 22 }, (_, i) => 8 + i * 4),
]
// Keep contract sizes stable across saves while changing the shop schedule.
const unlock = [
  catalog[0],
  catalog[1],
  [28, 30, ...catalog[2].slice(7)],
  catalog[3].slice(6),
  [16, 19, 22, 25, 54, 62, 72, 83],
  [3, 6, 9, 13, 22, 32, 42, 52, 62, 72, 82, 92],
  [2, 8, 14, 24, 35, 46, 57, 68, 79, 90],
  [32, 48, 60, 72, 80, 84, 88, 92],
]
const track = [
  'Keyboard',
  'Test suite',
  'AI assistant',
  'Coding agents',
  'Hire developer',
  'Code editor',
  'Profiler',
  'Build servers',
]
const fee = (j) =>
  j < 4 ? [20, 36, 52, 75][j] : Math.round(90 * 1.105 ** (j - 4))

// Each distinct project improved counts once toward equipment access.
const toolCredit = (s) =>
  Math.min(
    4,
    new Set(
      s.history.filter((r) => r.repeat && r.earnedStars > 0).map((r) => r.job),
    ).size,
  )
const unlockProgress = (s, i) =>
  s.job + ([0, 1, 5, 6, 7].includes(i) ? toolCredit(s) : 0)
// Once revealed, later tiers may be bought early. First hires and AI still mark career milestones.
const earlyBy = (s, i) =>
  s.up[i] ? Math.max(0, (unlock[i][s.up[i]] ?? 0) - unlockProgress(s, i)) : 0
const eligible = (s, i) =>
  (i !== 4 || s.job >= unlock[4][0]) &&
  s.up[i] < unlock[i].length &&
  (s.up[i] > 0 ||
    [0, 1, 5, 6].includes(i) ||
    unlockProgress(s, i) >= unlock[i][0])
const shopPrice = (s, i) =>
  Math.round(cost(i, s.up[i], s.job) * 1.22 ** earlyBy(s, i))
const aiPrice = [1.65, 1.5, 1.25, 0.84, 0.53, 0.35]
const cost = (i, n, job) => {
  const j = unlock[i][n]
  if (j === undefined) return Infinity
  if (!n && i < 2) return 12
  if (i === 7)
    return [30000, 125000, 500000, 1800000, 4200000, 5000000, 5800000, 6500000][
      n
    ]
  if (i === 0 && n === 1) return 23
  if (i === 5 || i === 6) return Math.round(fee(j) * 0.65)
  if (i === 4) return Math.round(fee(j) * (2.1 + 0.25 * n))
  const price = fee(j) * [1, 0.85, 1.04, 1.48][i]
  return Math.round(i >= 2 ? price * aiPrice[level(job)] : price)
}
const oldTargets = [6, 12, 25, 42, 62, 90, 145, 185, 235, 320, 400, 480]
const starterTargets = [6, 10, 22, 34, 43, 72, 92, 114, 200, 264, 325, 392, 600, 780, 1050, 1600]
function contract(name, j, legacy = false) {
  const rank = level(j),
    slot = j % 16,
    finale = slot === 15
  const expected = catalog.map((list) => list.filter((x) => x < j).length)
  const baseline =
    legacy && j >= 16
      ? 2 * 1.48 ** (expected[0] - 2) +
        Math.round(6 * 1.6 ** (expected[2] - 1)) / 4 +
        Math.round(5 * 1.86 ** (expected[3] - 1)) * 1.5
      : scale(expected[0] - 2) * 2 +
        assistant(expected[2]) / 4 +
        agents(expected[3]) * 1.5
  const minutes = [0.42, 1.95, 2.55, 3.05, 3.65, 4.35][rank]
  const target =
    (legacy && oldTargets[j]) || starterTargets[j] ||
    Math.round(
      baseline *
        minutes *
        60 *
        (1 + rank * 0.14) *
        [0.82, 1, 1.1, 0.94][j % 4] *
        (finale ? 1.55 : 1),
    )
  return { name, target, fee: fee(j) * (finale ? 2 : 1), rank, slot, finale }
}
const jobs = titles.map((name, j) => contract(name, j))
// v5 projects used the original output curve and much higher per-line bug density.
function migrateBuild(s) {
  if (s.version >= 7) return
  const previous = s.version
  s.version = 7
  if (!['build', 'review'].includes(s.phase)) return
  // Finish any started contract at its agreed size. Repeats already store theirs.
  if (s.repeatId == null && s.done && oldTargets[s.job])
    s.agreedTarget = oldTargets[s.job]
  if (previous >= 6) return
  const id = s.repeatId ?? s.job
  const old = contract(titles[id], id, true)
  const target = activeJob(s).target
  const ratio =
    target / (s.repeatId == null ? old.target : Math.ceil(0.9 * old.target))
  s.done =
    s.phase === 'review'
      ? target
      : Math.min(target - 1, Math.round(s.done * ratio))
  if (s.sales) s.sales *= ratio
  const scale = (ratio * density(s)) / (0.5 + 0.06 * old.rank)
  s.bugs = s.bugs ? Math.max(1, Math.round(s.bugs * scale)) : 0
  s.found = Math.max(s.bugs, Math.round(s.found * scale))
}
// Each tier lists the lifetime star requirement, price and effect size.
const research = [
  {
    name: 'Rubber duck',
    stars: [3, 12, 32, 72, 128, 185],
    cost: [24, 160, 1600, 9000, 44000, 185000],
    value: [1.25, 1.5, 1.75, 2, 2.25, 2.5],
    describe: (x) => x + '× manual fixing power',
  },
  {
    name: 'Stack Overflow',
    requires: 2,
    stars: [19, 70, 135],
    cost: [480, 5600, 62000],
    value: [3, 2, 1],
    describe: (x) =>
      'Copy ' +
      (x === 1 ? 'every' : x === 2 ? 'every second' : 'every third') +
      ' assistant reply, bugs included',
  },
  {
    name: 'Verbose mode',
    stars: [15, 73, 145],
    cost: [180, 4800, 75000],
    value: [10, 18, 25],
    describe: (x) => '+' + x + '% base fee on deliveries',
  },
  {
    name: 'Vibe coding',
    requires: 2,
    stars: [45, 100, 160],
    cost: [1800, 12000, 98000],
    value: [25, 40, 55],
    describe: (x) => 'Studio mode · +' + x + '% output, +65% bug risk',
  },
  {
    name: 'AI reviewer',
    requires: 3,
    stars: [80, 120, 175],
    cost: [3900, 22000, 120000],
    value: [35, 55, 75],
    describe: (x) => 'Studio mode · −' + x + '% bug risk',
  },
  {
    name: 'Enterprise architecture',
    requires: 4,
    stars: [110, 150, 195],
    cost: [9500, 60000, 270000],
    value: [4, 6, 8],
    describe: (x) => '+' + x + '% output per developer',
  },
  {
    name: 'Replace yourself',
    requires: 3,
    stars: [155, 190, 225],
    cost: [82000, 240000, 640000],
    value: [2, 2.5, 3],
    describe: (x) => x + '× agent output after 5 seconds idle',
  },
  {
    name: 'Macro pad',
    stars: [6, 22, 52, 103, 180],
    cost: [64, 780, 6500, 37000, 220000],
    value: [10, 7, 5, 4, 3],
    describe: (x) => 'Every ' + x + ' presses · 4× lines or 3× fixing power',
  },
  {
    name: 'Maintenance bot',
    job: 40,
    stars: [0, 110, 180, 285],
    cost: [8000, 42000, 175000, 850000],
    value: [180, 120, 75, 45],
    describe: (seconds) =>
      'Replay a project every ' + seconds + 's · stars only',
  },
]
const effect = (s, i) => research[i].value[s.perks[i] - 1] ?? 0
function perkText(i, n, state) {
  const x = research[i].value[n - 1]
  if (i === 7)
    return (
      'Every ' +
      x +
      ' presses · ' +
      (state?.synergies.macro ? 5 : 4) +
      '× lines or 3× fixing' +
      (state?.up[4] || state?.up[3]
        ? ' · +' + 5 * n + '% automatic fixing'
        : '')
    )
  if (i === 8 && state?.synergies.bot)
    return 'Replay a project every ' + x * 0.8 + 's · stars only'
  return research[i].describe(x)
}
const modes = ['Standard', 'Vibe coding', 'AI reviewer']
const policies = [
  ['Build systems', 'Work 4% faster, or 12% faster on the job after a replay'],
  ['Quality culture', '20% fewer bugs and 6% more pay for bug-free work'],
  ['Client relations', 'Earn 12% more base pay and 20% more from new apps you keep'],
]
const leadership = [
  ['Player-coach', 'Every 8th tap speeds up Engineering and Release by 30% for 5s.'],
  ['Mentor', 'When you ship, each person gains 3% skill in the role they started with. Max 24% per role.'],
  ['Delegator', 'Stop typing for 5s and each filled role speeds up engineers and AI agents by 9%.'],
]
function promote(s, rank, choice) {
  if (rank === 1) s.leader = choice
  else s.policy[choice]++
}
// One offer per client, stable through reloads and abandonment.
const terms = ['', 'Launch · +30% fee if bug-free', 'Pilot · Half bug penalties', 'Prestige · 2× quality bonus', 'Express · +55% in first 5s of review']
function clientTerm(s, id = s.repeatId) {
  if (id == null && s.job >= 11 && s.job % 6 === 5 && !jobs[s.job]?.finale) return 4
  if (s.job < 16) return 0
  if (id == null) {
    if (jobs[s.job]?.finale || s.job % 3 !== 1) return 0
    return 1 + (Math.floor(s.job / 3) + 1) % 3
  }
  const offer = (id * 17 + s.history.length * 7 + s.job * 5) % 12
  return offer < 3 ? offer + 1 : 0
}
// Only purchases qualify. Reading the matching letter activates the effect once.
const combos = [
  {
    id: 'duck',
    name: 'Duck-driven development',
    ready: (s) => s.perks[0] >= 3 && s.up[1] >= 5,
    body: 'You fixed it halfway through explaining it to the duck. We’ve promoted the duck to Principal Engineer.',
    bonus: 'The last three bugs take half the work to fix.',
  },
  {
    id: 'macro',
    name: 'Keyboard shortcuts',
    ready: (s) => s.perks[7] >= 2 && s.up[5] >= 3,
    body: 'One key now does the work of five. We’re telling payroll it still takes five.',
    bonus: 'Macro presses write 5× lines instead of 4×.',
  },
  {
    id: 'pair',
    name: 'Pair programming',
    ready: (s) => s.up[4] >= 2 && s.up[6] >= 3,
    body: 'The tester leaned over and said “There.” The developer said “Oh.” That used to take eleven emails.',
    bonus: 'Engineering works 10% faster while someone is assigned to Quality.',
  },
  {
    id: 'rush',
    name: 'Expedited paperwork',
    ready: (s) => s.perks[2] >= 2 && s.up[7] >= 2,
    body: 'Your servers now generate the rush invoice before the client finishes typing “quick question”. Finance has asked for a demo.',
    bonus:
      'Take a rush order to earn an extra 7% of the base fee, once per project.',
  },
  {
    id: 'bot',
    name: 'Night shift',
    ready: (s) => s.perks[8] >= 1 && s.up[3] >= 2,
    body: 'The bot opened a ticket. An agent closed it as a duplicate of the ticket the bot opened yesterday. Both have hit their targets.',
    bonus: 'Background repeats take 20% less time.',
  },
  {
    id: 'relay',
    name: 'No silos',
    ready: (s) => s.skills.every(Boolean) && s.staff[0] && s.staff[1],
    body: 'Sales asked the team how long it would take before telling the client. We’ve checked the calendar. This is a first.',
  },
  {
    id: 'royalties',
    name: 'Paid twice',
    ready: (s) => s.products.length >= 3 && s.policy[2],
    body: 'The client wants to license the feature they already paid us to build. Legal has asked us to stop smiling on calls.',
    bonus: 'Beat your best for an extra 25% of base pay. Each online app adds 4% output, up to 20%.',
  },
  {
    id: 'reference',
    name: 'Reference implementation',
    ready: (s) => s.skills[0] && s.skills[1] && s.skills[2] && improvedRepeat(s),
    body: 'Remember that custom feature we promised only one client would ever have? We’ve sold it to both of their competitors.',
    bonus: 'A new bug-free personal best gives +75% output if your next job is a new contract.',
  },
  {
    id: 'stack',
    name: 'Full stack',
    ready: (s) => s.skills[0] && s.skills[1] && s.skills[2] &&
      s.products.some(p => !p.outage) && s.history.some(r => r.repeat && r.earnedStars),
    body: 'Someone followed the setup guide on a brand-new laptop. It worked. We’ve asked them to try again while we watch.',
  },
]
function nextCombo(s) {
  if (
    s.history.length < s.nextComboAt ||
    combos.some((c) =>
      s.letters.some((m) => m.id === 'combo-' + c.id && !m.read),
    )
  )
    return
  return combos.find((c) => !s.synergies[c.id] && c.ready(s))
}
function activateCombo(s, combo) {
  if (!combo || s.synergies[combo.id]) return false
  // Staff and portfolio assignments can change after the invitation arrives.
  if (!combo.ready(s) && !s.letters.some(m => m.id === 'combo-' + combo.id && !m.read))
    return false
  s.synergies[combo.id] = true
  s.nextComboAt = s.history.length + 3
  return true
}
const macroPower = (s) => (s.synergies.macro ? 5 : 4)
const botInterval = (s) => effect(s, 8) * (s.synergies.bot ? 0.8 : 1)
const initial = () => ({
  synergies: {},
  reviewHits: 0,
  keepReviews: false,
  answer: null,
  playSeconds: 0,
  nextComboAt: 0,
  policy: [0, 0, 0],
  job: 0,
  repeatId: null,
  total: 0,
  done: 0,
  bugs: 0,
  cash: 0,
  part: 0,
  taps: 0,
  up: track.map(() => 0),
  version: 7,
  inboxSeen: true,
  letters: [],
  badges: [],
  betaMisses: 0,
  maintenanceRuns: {},
  maintenanceTime: 0,
  maintenanceStars: 0,
  listPrices: [],
  invitations: [],
  readInvitations: [],
  resumePhase: null,
  seenOptions: null,
  revisionTarget: null,
  skills: [0, 0, 0, 0],
  orders: -1,
  orderResults: [],
  perks: research.map(() => 0),
  keepRights: false,
  portfolioAt: 0,
  passiveCash: 0,
  pendingCash: 0,
  products: [],
  crew: [],
  cancelled: 0,
  headline: null,
  returnClient: null,
  nextClientAt: 0,
  callbacks: [],
  deliveryBonus: 0,
  ending: null,
  endingLog: [],
  team: 0,
  repair: 0,
  license: false,
  lost: 0,
  auto: 0,
  ai: 0,
  staff: [0, 0, 0, 0],
  mode: 0,
  stars: 0,
  history: [],
  idle: 0,
  seconds: 0,
  botPart: 0,

  boost: 0,
  salesBonus: null,
  startRoles: null,
  coaching: 0,
  keyCredit: 2,
  burstPart: 0,

  pressure: 0,
  audited: false,
  shortcut: false,
  found: 0,

  phase: 'build',
  event: 0,
  followUpAt: 0,
  extra: 0,
  peak: 0,
})
const has = (s, i) => s.perks[i] > 0
const priceOf = (s, i) => research[i].cost[s.perks[i]] ?? Infinity
function offered(s, i) {
  const item = research[i]
  return (
    !!item &&
    s.job >= (item.job ?? 0) &&
    s.stars >= item.stars[s.perks[i]] &&
    (item.requires == null || s.up[item.requires] > 0)
  )
}
function purchase(s, i) {
  if (!offered(s, i) || s.phase === 'end' || s.cash < priceOf(s, i))
    return false
  s.cash -= priceOf(s, i)
  s.perks[i]++
  return true
}
// job is the highest unlocked contract. Repeats never move that frontier.
function repeatJob(id, target = Math.ceil(jobs[id].target * 0.9), career = id) {
  const j = jobs[id]
  return {
    ...j,
    // Returning clients pay at least a quarter of the current standard rate.
    fee: Math.max(j.fee, Math.round(0.25 * fee(Math.min(career, jobs.length - 1)))),
    finale: false,
    target,
  }
}
// After the last contract, use its scale for tools and replay estimates.
const benchmarkJob = (s) => jobs[Math.min(s.job, jobs.length - 1)]
const activeJob = (s) =>
  s.repeatId == null
    ? (s.agreedTarget ? { ...benchmarkJob(s), target: s.agreedTarget } : benchmarkJob(s))
    : repeatJob(s.repeatId, s.revisionTarget ?? undefined, s.job)
// Reuse existing work, including on a finale followed by a smaller contract.
// Save the target at kickoff so unfinished replays keep their agreed scope.
function revisionSize(s, id) {
  const target = benchmarkJob(s).target
  const reuse = lateProjectScale(s)
  const minimum = target * (0.32 - 0.04 * reuse)
  const maximum = target * (0.6 - 0.1 * reuse)
  return Math.ceil(Math.min(maximum, Math.max(minimum, jobs[id].target)))
}
function start(s, id, random = Math.random) {
  if (
    s.phase !== 'choose' ||
    s.promoted != null ||
    !Number.isInteger(id) ||
    id < 0 ||
    id >= jobs.length || id > s.job
  )
    return false
  s.repeatId = id === s.job ? null : id
  s.revisionTarget = s.repeatId == null ? null : revisionSize(s, id)
  s.license = s.repeatId == null && canLicense(s) && s.keepRights
  s.requests = s.job >= 3 ? planRequests(s.repeatId != null, random) : []
  // Replace only the first scheduled request. Never add a notification.
  const slot = s.requests[0]
  if (slot && !s.history.at(-1)?.answer &&
      !s.history.some(r => r.job === id && r.answer) && random() < 0.32) {
    slot.correct = Math.floor(random() * (reviewDeck[id].length - 2))
  }
  s.phase = 'build'
  return true
}
// Keep the original specialization curve. The extra points reward
// repeat play and can all be earned by the start of the final chapter.
const milestones = [
  3, 7, 15, 30, 55, 90, 140, 205,
  275, 350, 425, 500, 575, 650, 725, 800,
]
const points = (s) => milestones.filter((n) => s.stars >= n).length
const visibleTiers = (s) => Math.min(4, points(s))
const unused = (s) => points(s) - s.skills.reduce((a, b) => a + b, 0)
const planning = (s) =>
  s.phase === 'choose' ||
  (s.phase === 'build' && !s.done && !s.part && !s.botPart)
function specialize(s, branch, delta) {
  if (
    !planning(s) ||
    ![0, 1, 2, 3].includes(branch) ||
    (branch === 3 && !s.up[4]) ||
    ![1, -1].includes(delta)
  )
    return false
  if (
    delta === 1
      ? unused(s) <= 0 || s.skills[branch] >= visibleTiers(s)
      : !s.skills[branch]
  )
    return false
  s.skills[branch] += delta
  return true
}
const idleBurst = (s) => burstSize(s) * (s.skills[3] >= 4 ? 2 : 1)
const releaseHelp = (s) => s.skills[3] >= 2 && s.staff[0] > 0
const licenseBoost = (s) => (s.skills[2] >= 3 ? 1.75 : 1) * (1 + 0.2 * s.policy[2])
const serverBoost = (n) => 1 + 0.12 * n + 0.12 * Math.max(0, n - 5)
const relay = (s) => s.synergies.relay && s.skills.every(Boolean) && s.staff[0] && s.staff[1]
const relayBonus = (s) => !relay(s) ? 0 : s.staff.every(Boolean) ? 0.5 : 0.18
const referenceReady = (s) => s.synergies.reference && s.repeatId == null &&
  s.skills[0] && s.skills[1] && s.skills[2] && improvedRepeat(s)
function improvedRepeat(s) {
  const last = s.history.at(-1)
  return last?.repeat && !last.bugs && last.earnedStars > 0
}
const royaltyBonus = (s) => s.synergies.royalties
  ? 0.04 * Math.min(5, s.products.filter(p => !p.outage).length)
  : 0
function stackBonus(s) {
  if (!s.synergies.stack || !s.skills[0] || !s.skills[1] || !s.skills[2] ||
      !s.products.some(p => !p.outage)) return 0
  const grown = s.products.some(p => !p.outage && p.updates === 3)
  let bonus = grown ? 0.45 : 0.1
  if (relay(s) && s.crew.some(c => c.training)) bonus += 0.25
  if (grown && s.up[3] && has(s, 8) && s.skills[3] >= 1) bonus += 0.5
  return bonus
}
const power = (s) =>
  (1 + stackBonus(s)) *
  (1 + relayBonus(s)) *
  (referenceReady(s) ? 1.75 : 1) *
  (1 + royaltyBonus(s)) *
  serverBoost(s.up[7] ?? 0) *
  (s.skills[0] >= 1 ? 1.2 : 1) *
  (s.skills[0] >= 3 && s.repeatId != null ? 1.5 : 1) *
  (s.skills[0] >= 4 ? (s.audited ? 1.45 : 1.25) : 1) *
  (1 + s.policy[0] * (s.history.at(-1)?.repeat ? 0.12 : 0.04)) *
  (1 + 0.02 * s.staff[0]) *
  (1 + (effect(s, 5) * s.up[4]) / 100) *
  (s.mode === 1 ? 1 + effect(s, 3) / 100 : 1)
const editorBoost = (n) =>
  (1000 + 125 * n + 800 * Math.max(0, Math.min(4, n - 3))) / 1000
// Generated tests count toward the client's line quota too. Only the first
// suite adds scaffolding, so late tiers still focus on preventing bugs.
const testLines = 0.11
const manualBase = (s) => keyboard(s.up[0]) + (s.up[1] ? testLines : 0)
// Integrating large batches gets progressively more expensive. Scale the rate
// before applying elapsed time or tap credit, independent of input cadence.
const lateProjectScale = (s) => Math.max(0, Math.min(1, (s.job - 36) / 24))
function sustainedRate(rate, threshold, exponent) {
  return rate > threshold ? threshold * (rate / threshold) ** exponent : rate
}
// Scale against the current career contract, so revisiting a smaller job
// keeps the full advantage of newer tools. Small upgrades still pay in full.
function lineRate(s, rate, share, exponent = 0.34) {
  if (s.phase === 'end') return rate
  const limit = benchmarkJob(s).target * share
  return sustainedRate(rate, limit, exponent)
}
const careerScale = s => Math.min(1, Math.max(0, (s.job - 5) / 55))
const shortcut = s => s.shortcut ? 1.5 : 1
// Apply the shortcut once, after diminishing returns, including during repairs.
const buildBoost = s => s.phase === 'build' ? shortcut(s) : 1
function tapSize(s) {
  const scale = careerScale(s)
  const share = s.job < 4 ? 0.05 : 0.03 - 0.0265 * scale
  const raw = manualBase(s) * power(s) * editorBoost(s.up[5])
  return buildBoost(s) * lineRate(s, raw, share, 0.21 + 0.13 * scale)
}
const fixSize = (s) => keyboard(s.up[0]) * power(s) * editorBoost(s.up[5])
const assistantWork = (n) => (n ? Math.round(assistant(n + 5) * 4) : 0)
// Shared editor tooling speeds up builds and automated fixes.
const editorAutomation = (s) => 1 + 0.035 * s.up[5]
const agentBoost = (s) => editorAutomation(s) * (1 + 0.01 * s.up[0])
const agentWork = (n) => (n ? Math.round(agents(n + 6) * 2.9) : 0)
const engineerRate = (s) =>
  lineRate(
    s,
    editorAutomation(s) * 3 * keyboard(s.up[0]) *
      1.15 ** Math.min(3, s.up[0] - 6) * power(s),
    0.00032 + 0.001 * (1 - careerScale(s)),
  )
const managing = (s) => s.skills[3] >= 1 && s.idle >= 5
const coverage = (s) =>
  s.skills[3] >= 4 ? s.staff.filter(Boolean).length * 0.22 : 0
const trainingFee = (s) => Math.ceil(fee(s.job) * 3.2)
const salesLocked = (s) => s.done > 0 && ['build', 'review'].includes(s.phase)
const lockedRole = (s, c, role) =>
  salesLocked(s) && (c.role === 2) !== (role === 2)
function assign(s, c, role) {
  if (c && lockedRole(s, c, role)) return
  if (!s.crew.includes(c) || ![0, 1, 2, 3].includes(role)) return
  s.staff[c.role]--
  c.role = role
  s.staff[role]++
}
const roles = ['Engineering', 'Quality', 'Sales', 'Release']
// Stable profiles keep the interview, saved roster and simulation identical.
const specialties = [
  ['Compiler whiz', 0, 0.28],
  ['Test designer', 1, 0.34],
  ['Closer', 2, 0.75],
  ['Rollback expert', 3, 0.85],
  ['Bug hunter', 1, 0.58],
  ['Demo ace', 2, 0.9],
  ['Incident lead', 3, 1.05],
  ['Optimizer', 0, 0.38],
  ['Deal maker', 2, 1.1],
  ['Profiler', 0, 0.48],
  ['Pipeline builder', 3, 1.2],
  ['Edge case sleuth', 1, 0.68],
  ['Systems architect', 0, 0.55],
  ['Account lead', 2, 1.25],
  ['Reliability lead', 1, 0.8],
  ['Launch captain', 3, 1.4],
]
const specialty = (c) =>
  specialties[people.indexOf(c.name)] ?? ['Generalist', 0, 0]
const experience = (c, role) => c.experience?.[role] ?? 0
function mentorTeam(s) {
  if (s.leader !== 1 || !s.startRoles) return
  s.startRoles.forEach((role, i) => {
    const c = s.crew[i]
    c.experience ??= [0, 0, 0, 0]
    c.experience[role] = Math.min(8, experience(c, role) + 1)
  })
}
const roleStrength = (c, role) => {
  const [, preferred, bonus] = specialty(c)
  return (
    1 +
    c.training * 0.3 +
    experience(c, role) * 0.03 +
    (c.trait === 0 && role === 0 ? 0.45 : 0) +
    (c.trait === 1 && role === 1 ? 0.5 : 0) +
    (role === preferred ? bonus : 0)
  )
}
const specialists = (s, role) =>
  s.crew.reduce(
    (n, c) => n + (c.role === role ? roleStrength(c, role) - 1 : 0),
    0,
  )
// A salesperson quotes a fixed amount per contract, settled at the first line.
const salesFee = (s, c) =>
  Math.round(activeJob(s).fee * 0.12 * roleStrength(c, 2))
const salesQuote = (s) =>
  s.crew.reduce((sum, c) => sum + (c.role === 2 ? salesFee(s, c) : 0), 0)
function migrateSales(s) {
  if (s.sales == null) return
  if (salesLocked(s)) {
    const { target, fee } = activeJob(s)
    const rate = s.staff[2] + specialists(s, 2)
    s.salesBonus = Math.round(
      (fee * 0.12 * (s.sales + rate * (target - s.done))) / target,
    )
  }
  delete s.sales
}
const idleSpeed = (s) =>
  s.phase === 'build' && s.idle >= 5 ? 1 + 0.05 * s.up[7] : 1
const delegation = (s) =>
  s.leader === 2 && s.idle >= 5 ? 1 + 0.09 * s.staff.filter(Boolean).length : 1
const coachBoost = (s) => s.coaching > 0 ? 1.3 : 1
const leadBoost = (s) =>
  coachBoost(s) * delegation(s) *
  (1 + (s.skills[3] >= 4 ? s.staff.filter(Boolean).length * 0.04 : 0)) *
  (s.synergies.pair && s.staff[1] ? 1.1 : 1)
const teamRate = (s) =>
  buildBoost(s) *
  leadBoost(s) *
  idleSpeed(s) *
  (managing(s) ? 2 : 1) *
  (s.staff[0] + specialists(s, 0)) *
  engineerRate(s)

function burstSize(s) {
  if (!s.up[2]) return 0
  const raw = (assistantWork(s.up[2]) + agentWork(s.up[3]) * 0.9) * power(s)
  return Math.round(buildBoost(s) * lineRate(s, raw, 0.046 - 0.039 * careerScale(s)))
}
const passive = (s) =>
  teamRate(s) +
  buildBoost(s) * idleSpeed(s) *
    agentBoost(s) * delegation(s) *
    lineRate(s, agentWork(s.up[3]) * power(s), 0.0016 + 0.004 * (1 - careerScale(s))) *
    (managing(s) ? 1 + coverage(s) : 1) *
    (s.boost > 0 ? 1.5 : has(s, 6) && s.idle >= 5 ? effect(s, 6) : 1)
// Separate defect frequency from effort and payout impact per defect.
// Make defects more common on small projects without inflating large projects.
const beginnerRisk = (s) => 1 / (1 + activeJob(s).target / 48)
const density = (s) =>
  (0.21 + 0.27 * beginnerRisk(s)) * (6 / activeJob(s).target) ** 0.38
const testRisk = (n) => 0.94 ** n
const fixCost = (s) =>
  (0.22 + 0.78 * Math.min(1, s.job / 40)) *
  (0.55 + 0.45 * Math.min(1, activeJob(s).target / 215)) *
  (Math.min(2.85, 1.05 + 0.43 * Math.log2(activeJob(s).target / 6)) *
    (1 + 0.48 * beginnerRisk(s))) /
  density(s)
const rushRiskPercent = (s) => (s.skills[2] >= 4 ? 10 : 20)
const risk = (s) =>
  Math.min(
    0.95,
    (s.skills[1] >= 1 ? 0.8 : 1) *
      (s.skills[1] >= 4 ? 0.85 : 1) *
      (s.skills[0] >= 4 && !s.audited ? 1.35 : 1) *
      (1 + rushRiskPercent(s) / 100) ** s.pressure *
      density(s) *
      0.8 ** s.policy[1] *
      (s.prevention ?? 1) *
      testRisk(s.up[1]) *
      0.72 ** (s.staff[1] + specialists(s, 1)) *
      0.92 ** s.crew.filter((c) => c.trait === 1).length *
      [1, 1.65, 1 - effect(s, 4) / 100][s.mode],
  )
const human = (s) =>
  s.total ? (100 * (s.total - s.auto - s.ai)) / s.total : 100
function buy(s, i, trait = 0) {
  const n = s.up[i],
    price = shopPrice(s, i)
  if (
    s.phase === 'end' ||
    (i === 4 && s.phase === 'review') ||
    s.cash < price ||
    !eligible(s, i)
  )
    return false
  s.up[i]++
  s.cash -= price
  if (i === 4) {
    s.staff[0]++
    s.crew.push(recruit(n, trait))
  }
  return true
}
// Practice rewards clean releases. Promotions extend the repeat ceiling.
function qualitySources(s, id = s.repeatId ?? s.job) {
  const practice = Math.min(
    4,
    s.history.filter((r) => r.job === id && !r.bugs).length +
      (s.maintenanceRuns[id]?.count ?? 0),
  )
  const tests = Number(s.up[1] >= 5) + Number(s.up[1] >= 11)
  const skills = Number(s.skills[1] >= 3)
  return { practice, tests, skills }
}
function quality(s, id) {
  const { practice, tests, skills } = qualitySources(s, id)
  return Math.min(5, 1 + practice + tests + skills)
}
const clientFee = s => Math.round(benchmarkJob(s).fee / 2)
const ratingCap = (s) => 5 + level(s.job)
// Chance applies only to a clean repeat that can set a higher record.
// No random calls in previews. A miss never lowers the quoted payout.
function betaChance(s, stars) {
  if (
    s.skills[1] < 2 ||
    s.repeatId == null ||
    s.bugs ||
    stars >= ratingCap(s) ||
    stars < bestRating(s, s.repeatId)
  )
    return 0
  return s.betaMisses >= 2 ? 1 : 1 / 3
}
function shippingQuote(s) {
  const base = invoice(s)
  const chance = betaChance(s, base.stars)
  if (!chance) return base
  const win = invoice(s, true)
  if (chance === 1) return { ...win, betaStar: true }
  return { ...base, betaPossible: win.net - base.net }
}
function invoice(s, betaStar = false) {
  const { fee, target } = activeJob(s)
  const term = clientTerm(s)
  const cleanBonus = (s.cleanBonus || 0) + (term === 1 ? 0.3 : 0) + 0.06 * s.policy[1]
  const quote = s.salesBonus ?? salesQuote(s)
  // Keeping rights converts half the fixed commission into launch customers.
  const publishing = s.license && canLicense(s)
  const salesBonus = publishing ? Math.round(quote / 2) : quote
  const gross = Math.round(
    fee *
      (1 +
        (s.skills[2] >= 1 ? 0.18 : 0) +
        (s.skills[2] >= 2 && s.repeatId != null ? 0.5 : 0) +
        s.policy[2] * 0.12 +
        effect(s, 2) / 100 +
        (s.synergies.rush && s.pressure ? 0.07 : 0) +
        (!s.bugs ? cleanBonus : 0) +
        s.extra +
        (s.extraDeal || 0)),
  )
  const payroll = Math.round(fee * payrollRate(s))
  const fraction = s.bugs / (target * density(s))
  const previous = s.repeatId == null ? 0 : bestRating(s, s.repeatId)
  // Practice and the audit stack independently once a repeat qualifies.
  const base = quality(s)
  const cap = s.repeatId == null ? 5 : ratingCap(s)
  const clean = Math.min(cap, previous >= 5 && base === 5 ? previous + 1 : base)
  const auditStar = Number(s.audited && clean < cap)
  // An audit can also qualify a four-star build for an existing high record.
  const potential =
    previous >= 5 && base === 4 && auditStar
      ? Math.min(cap, previous + 1)
      : clean + auditStar
  const invited = s.repeatId != null && s.returnClient?.id === s.repeatId && previous < cap
  const clientBonus = invited && !s.bugs ? clientFee(s) : 0
  const clientStar = Number(clientBonus > 0 && potential < cap)
  const expressLeft = term === 4 && s.phase === 'review'
    ? Math.max(0, 5 - (s.reviewSeconds ?? 0)) : 0
  const expressBonus = expressLeft > 1e-8 ? Math.round(fee * 0.55) : 0
  // Express clients tolerate a small punch list, but reserve five stars for polish.
  const minor = s.bugs <= 2 || s.bugs <= target * density(s) * 0.1
  const forgiven = expressBonus > 0 && s.bugs > 0 && minor && potential < 5
  const stars = Math.max(1, potential + clientStar - Number(s.bugs > 0 && !forgiven)) + Number(betaStar)
  const bonus = Math.round(
    fee * (term === 3 ? 2 : 1) * ((stars - 1) * 0.1 + (stars >= 5 && s.skills[1] >= 4 ? 0.7 : 0)),
  )
  // Give small issues a lighter deduction. A normal bug load still costs 65%.
  const severity = s.job < 3 ? 1 : Math.min(1, 0.4 + 0.6 * fraction, 0.4 + 0.15 * Math.max(0, s.bugs - 2))
  const fullPenalty = Math.min(
    Math.round(gross * Math.min(0.85, fraction * 0.65 * severity)),
    gross - payroll - (s.job === 0 ? 12 : Math.ceil(fee * 0.1)),
  )
  const penalty = term === 2 ? Math.floor(fullPenalty / 2) : fullPenalty
  const improvement = previous && stars > previous ? Math.round(fee * (s.synergies.royalties ? 0.55 : 0.3)) : 0
  const reviewBonus = s.answer?.bonus ?? 0
  const earned = gross + clientBonus - payroll - penalty + bonus + improvement + salesBonus + reviewBonus
  const retained = publishing ? Math.round(earned * 0.25) : 0
  const deliveryBonus = s.deliveryBonus ?? 0

  return {
    bugs: s.bugs,
    found: s.found,
    retained,
    licenseBoost: licenseBoost(s),
    launchReach: 0.55 + 1.5 * quote / (benchmarkJob(s).fee + 2 * quote),
    growth: s.skills[2] >= 3 ? 60 : 45,
    gross,
    salesBonus,
    reviewBonus,
    cleanBonus,
    term,
    payroll,
    penalty,
    bonus,
    certified: stars >= 5 && s.skills[1] >= 4,
    stars,
    auditStar,
    clientBonus,
    clientStar,
    potential: potential + clientStar + Number(betaStar),
    improvement,
    deliveryBonus,
    expressBonus, expressLeft, forgiven,
    net: earned - retained + deliveryBonus + expressBonus,
  }
}
const canLicense = (s) =>
  s.job === jobs.length
    ? s.repeatId != null && !s.products.some(p => p.id === s.repeatId)
    : s.repeatId == null && s.job >= 3 && s.job < jobs.length - 1
// Charge each bug separately so a large AI burst pays the same as many taps.
const duckDriven = (s) => !!s.synergies.duck
const difficulty = (s) =>
  1 + Math.min(4, Math.max(0, s.found - 1) * 0.26) / s.bugs ** 1.4
function fix(s, work, units, automatic = false) {
  if (!s.bugs || !work) return
  let budget =
    (work / fixCost(s)) *
    (1 +
      0.2 * s.up[6] +
      0.5 * (s.staff[1] + specialists(s, 1)) +
      s.staff[3] +
      specialists(s, 3))
  const scale = lateProjectScale(s)
  if (scale) {
    // Base the rate on all bugs found, so audits save time and the last
    // few bugs don't slow to a crawl. Small batches can still finish at once.
    const batch = Math.max(12, s.found)
    const threshold = batch * (automatic ? 0.06 : 0.115) / scale ** 2
    const reuse = s.repeatId == null ? 1 : 1 + scale
    budget = sustainedRate(budget, threshold * (1 - 0.22 * scale) * reuse, 0.28)
  }
  budget *= units * (s.repeatId == null ? 1 : 1.4) * shortcut(s)
  while (s.bugs && budget > 0) {
    const cost = difficulty(s) / (s.bugs <= 3 && duckDriven(s) ? 2 : 1)
    const needed = cost * (1 - s.repair)
    if (budget + 1e-8 < needed) {
      s.repair += budget / cost
      break
    }
    budget -= needed
    s.bugs--
    s.repair = 0
  }
}
function write(s, amount, source, random = Math.random, p = risk(s)) {
  if (s.phase !== 'build') return
  const target = activeJob(s).target
  const n = Math.min(target - s.done, amount)
  if (!n) return

  let bugs = 0
  if (n <= 100) {
    for (let i = 0; i < n; i++) if (random() < p) bugs++
  } else {
    // Normal approximation keeps late-game batches independent of line count in CPU cost.
    const z =
      Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    bugs = Math.max(
      0,
      Math.min(n, Math.round(n * p + z * Math.sqrt(n * p * (1 - p)))),
    )
  }
  if (!s.done) {
    s.salesBonus = salesQuote(s)
    if (s.leader === 1) s.startRoles = s.crew.map(c => c.role)
  }

  s.bugs += bugs
  s.found += bugs
  s.total += n
  s.done += n
  if (source) s[source] += n
  if (s.done === target) {
    s.phase = 'review'
    s.repair = 0
  }
}
function tap(s, random) {
  if (s.phase === 'end' || s.phase === 'choose') return
  if (s.phase === 'review' && !s.bugs) return
  // Two full presses in reserve. Share the remaining work across rapid taps.
  const credit = s.keyCredit ?? 2
  const weight = Math.min(
    1 + Math.min(0.5, Math.max(0, s.idle - 0.5)),
    credit * 0.95,
  )
  s.keyCredit = credit - weight
  if (s.leader === 0 && (s.taps + 1) % 8 === 0) s.coaching = 5
  const macro = has(s, 7) && (s.taps + 1) % effect(s, 7) === 0
  if (s.phase === 'review') {
    s.idle = 0
    s.taps++
    if (s.taps % 8 === 0 && s.up[3]) s.boost = 15
    fix(
      s,
      fixSize(s) * (1.5 * (effect(s, 0) || 1)) * (macro ? 3 : 1) +
        (s.taps % 8 === 0 ? burstSize(s) : 0),
      weight,
    )
    return
  }
  s.idle = 0
  s.part += weight * tapSize(s) * (macro ? macroPower(s) : 1)
  s.taps++
  const count = Math.floor(s.part + 1e-8)
  s.part = Math.max(0, s.part - count)
  write(s, count, null, random)
  if (s.phase === 'build' && s.taps % 8 === 0) {
    if (s.up[3]) s.boost = 15
    const prompt = weight * burstSize(s) + (s.burstPart || 0)
    const burst = Math.floor(prompt)
    s.burstPart = prompt - burst
    if (!burst) return
    if (has(s, 1) && s.taps % (8 * effect(s, 1)) === 0) {
      const before = s.bugs
      write(s, burst, 'ai', random)
      const copied = Math.min(burst, activeJob(s).target - s.done)
      if (copied) {
        const bugs = Math.round(((s.bugs - before) * copied) / burst)

        s.done += copied
        s.total += copied
        s.ai += copied
        s.bugs += bugs
        s.found += bugs
        if (s.done === activeJob(s).target) s.phase = 'review'
      }
    } else write(s, burst, 'ai', random)
  }
}
function tick(s, dt, random) {
  if (
    s.phase === 'end' ||
    s.phase === 'choose' ||
    (s.phase === 'review' && !s.bugs)
  )
    return
  if (s.phase === 'review') s.reviewSeconds = (s.reviewSeconds ?? 0) + dt
  s.seconds += dt
  s.keyCredit = Math.min(2, (s.keyCredit ?? 2) + 2.02 * dt)
  s.coaching = Math.max(0, (s.coaching || 0) - dt)
  // Drop a delayed follow-up if it would arrive in the last few lines.
  if (s.followUpAt > 0 && s.seconds >= s.followUpAt) {
    s.followUpAt = s.done >= activeJob(s).target * 0.9 ? -1 : 0
  }
  const previous = s.idle
  s.idle += dt
  const sprint = s.skills[3] >= 1 && Math.floor(s.idle / 6) > Math.floor(previous / 6)
  const prompt = sprint && s.skills[3] >= 3 ? idleBurst(s) : 0
  if (s.phase === 'review') {
    const team = (s.staff[3] + specialists(s, 3)) * engineerRate(s) * coachBoost(s)
    const rate = 1.6 * (1 + 0.05 * s.perks[7]) * (releaseHelp(s) ? 2 : 1)
    fix(s, (passive(s) + team) * rate, dt, true)
    if (prompt) fix(s, prompt * rate, 1, true)
    s.boost = Math.max(0, s.boost - dt)
    return
  }
  const output = passive(s)
  s.botPart += output * dt
  const lines = Math.floor(s.botPart)
  s.botPart -= lines
  s.boost = Math.max(0, s.boost - dt)
  const fromTeam = Math.round((lines * teamRate(s)) / (output || 1))
  write(s, Math.min(lines, fromTeam), 'team', random)
  write(s, Math.max(0, lines - fromTeam), 'auto', random)
  let sprintLines = 0
  if (sprint && s.staff[0] && s.phase === 'build') {
    const burst = Math.min(teamRate(s) * 5, activeJob(s).target * 0.08)
    sprintLines = Math.floor(burst)
    write(s, sprintLines, 'team', random)
  }
  if (prompt) write(s, prompt, 'ai', random)
  if (delegated(s) && available(s) && !questionFor(s)) {
    const choice = s.orders
    const { done, bugs, extra } = s
    const { cleanDeal, premium, cleanTip } = options(s)
    decision(s, choice, random)
    s.orderResults.push({
      choice,
      guarantee: choice === 1 ? cleanTip : choice === 2 && cleanDeal ? premium : 0,
      lines: s.done - done,
      fixed: Math.max(0, bugs - s.bugs),
      feeChange:
        Math.round((s.extra - extra) * 100) +
        (choice === 2 && s.synergies.rush && s.pressure === 1 && !cleanDeal
          ? 7
          : 0),
    })
  }
  return sprintLines > 0
}
function advanceAway(s, seconds, random) {
  if (!s.up[4] && !s.up[3]) return
  for (let left = Math.min(7200, seconds); left > 0; left -= 0.5) {
    if (s.phase !== 'build' && !(s.phase === 'review' && s.bugs)) break
    tick(s, Math.min(left, 0.5), random)
  }
}
const delegated = (s) => s.skills[3] >= 1 && [0, 1, 2].includes(s.orders)
// Pick a brief once per threshold and save the schedule with the project.
// The three slots stay compatible with speed, quality and revenue policies.
const briefs = [
  {
    title: '“Can the demo work offline? The Wi-Fi is decorative.”',
    choices: [
      'Reuse the last build',
      'Test without Wi-Fi',
      'Sell on-site support',
    ],
    speed: 37,
    audit: 60,
    premium: 60,
  },
  {
    title: '“The chart looks terrible. Is there a way to start the year in April?”',
    choices: [
      'Buy a tested template',
      'Check the totals',
      'Offer an accuracy guarantee',
    ],
    speed: 42,
    cost: 5,
    audit: 60,
    premium: 62,
    cleanDeal: true,
  },
  {
    title: '“I double-clicked Pay. My bank says you’ve had a very good day.”',
    choices: [
      'Reuse the old controls',
      'Test repeated clicks',
      'Sell priority support',
    ],
    speed: 34,
    audit: 60,
    shield: 35,
    premium: 64,
  },
  {
    title: '“The board loved the demo. When can we stop doing the clicks with a slideshow?”',
    choices: [
      'License a prototype',
      'Test every button',
      'Charge a rush fee',
    ],
    speed: 38,
    cost: 4,
    audit: 70,
    premium: 68,
  },
  {
    title: '“Could the AI write our replies? We’re up to 600 versions of “Sorry for the delay.””',
    choices: [
      'Copy a plug-in',
      'Test the off switch',
      'Offer a reliability guarantee',
    ],
    speed: 40,
    audit: 60,
    shield: 25,
    premium: 70,
    cleanDeal: true,
  },
  {
    title: '“I just found your email asking which Friday. This one.”',
    choices: [
      'Buy a ready-made module',
      'Run a launch rehearsal',
      'Invoice the overtime',
    ],
    speed: 46,
    cost: 8,
    audit: 60,
    premium: 74,
  },
  {
    title: '“Can we put Delete somewhere you can’t reach while sneezing?”',
    choices: [
      'Restore the old menu',
      'Confirm before deleting',
      'Offer a bug-free warranty',
    ],
    speed: 32,
    audit: 60,
    shield: 30,
    premium: 72,
    cleanDeal: true,
  },
  {
    title: '“It’s been at 99% so long my phone made a memory of it.”',
    choices: [
      'Reuse the animation',
      'Test on a slow phone',
      'Sell express delivery',
    ],
    speed: 35,
    audit: 65,
    premium: 58,
  },
]
function planRequests(repeat, random) {
  const plan = []
  if (random() < (repeat ? 0.49 : 0.24)) return plan
  let at = 0.14 + random() * 0.43
  while (at < 0.89) {
    const last = plan.at(-1)?.kind
    let kind = Math.floor(random() * (briefs.length - Number(last != null)))
    if (last != null && kind >= last) kind++
    plan.push({ at, kind })
    if (random() > 0.42) break
    at += 0.16 + random() * 0.29
  }
  return plan
}
function available(s) {
  if (s.phase !== 'build' || s.job < 3 || ((!delegated(s) || s.answer) && s.followUpAt))
    return false
  // In-progress older saves finish their existing schedule.
  const at = s.requests
    ? s.requests[s.event]?.at
    : s.event < (s.requestLimit ?? 2)
      ? [0.33, 0.68][s.event]
      : undefined
  return at != null && s.done >= activeJob(s).target * at
}
const reviewDeck = typeof module === 'undefined' ? projectQuestions : require('./questions.js')
function questionFor(s) {
  const correct = s.requests?.[s.event]?.correct
  if (correct == null || (delegated(s) && !s.keepReviews)) return null
  const [prompt, solution, ...choices] = reviewDeck[s.repeatId ?? s.job]
  const explanation = choices.pop()
  choices.splice(correct, 0, solution)
  const { fee, target } = activeJob(s)
  const lines = Math.min(target - s.done, Math.ceil(target * 0.12))
  return { prompt, choices, correct, explanation, lines, reward: Math.round(fee * 0.35) }
}
// Match the shop, including saves that already own an upgrade.
const revealedTool = (s, i) => !!s.up[i] || eligible(s, i)
function options(s) {
  const brief = briefs[s.requests?.[s.event]?.kind ?? 0]
  const target = activeJob(s).target
  const offeredLines = Math.ceil(target * brief.speed / 100)
  const lines = Math.min(target - s.done, offeredLines)
  // Include the cash value of crossing a review or personal-best threshold.
  // Otherwise the star option can also beat the dedicated cash offer.
  const clean = { ...s, bugs: 0 }
  const base = shippingQuote(clean)
  const audited = shippingQuote({ ...clean, audited: true })
  const atCap = audited.stars === base.stars
  const reviewPay = audited.bonus + audited.improvement - base.bonus - base.improvement
  const cashFloor = Math.round(100 * reviewPay / activeJob(s).fee) + 60
  return {
    ...brief,
    ...(brief === briefs[4] && !revealedTool(s, 2) ? {
      title: '“The Help button opens our old developer’s email. He’s asked us to stop.”',
      choices: ['Reuse the help page', 'Test the instructions', 'Offer a reliability guarantee'],
    } : {}),
    lines,
    cost: brief.cost && Math.round(brief.cost * lines / offeredLines),
    shield: atCap ? 50 : (brief.shield ?? 35),
    audit: atCap ? 100 : brief.audit,
    cleanTip: atCap ? 25 : 0,
    reuseRisk: brief.cost
      ? 0
      : Math.min(0.95, risk(s) * (s.skills[0] >= 2 ? 1 : 1.25)),
    cut: atCap || s.skills[1] >= 3 ? 0 : 8,
    premium: Math.max(cashFloor, brief.premium + 20) * (s.skills[2] >= 4 ? 2 : 1),
  }
}
function decision(s, i, random = Math.random) {
  if (!available(s) || ![0, 1, 2].includes(i)) return
  const question = questionFor(s)
  if (question) {
    if (!question.choices[i]) return
    const correct = question.correct === i
    s.answer = { correct, bonus: correct ? question.reward : 0 }
    if (correct) {
      write(s, question.lines, null, random, 0)
      s.audited = true
    }
    s.event++
    s.followUpAt = s.seconds + 18
    return s.answer
  }
  const { lines, reuseRisk, audit, cut, premium, cost, shield, cleanDeal, cleanTip } =
    options(s)
  s.event++
  if (!delegated(s)) s.followUpAt = s.seconds + 18
  if (i === 0) {
    s.shortcut = true
    s.extra -= (cost || 0) / 100
    write(s, lines, null, random, reuseRisk)
  }
  if (i === 1) {
    s.bugs = Math.floor(s.bugs * (1 - audit / 100))
    s.audited = true
    if (shield) s.prevention = (s.prevention ?? 1) * (1 - shield / 100)
    if (cleanTip) s.cleanBonus = (s.cleanBonus || 0) + cleanTip / 100
    s.extra -= cut / 100
  }
  if (i === 2) {
    if (cleanDeal) s.cleanBonus = (s.cleanBonus || 0) + premium / 100
    else {
      s.extra += premium / 100
      s.pressure++
    }
  }
}
// Simulate the remaining lines with the same billing and risk rules as play.
// Decisions and writing only mutate scalar fields on the copy.
function forecast(s, option) {
  const copy = { ...s }
  const target = activeJob(copy).target
  if (option != null) decision(copy, option, () => 0.5)
  write(copy, target - copy.done, null, () => 0.5)
  copy.bugs = 0
  const { net, stars } = shippingQuote(copy)
  return { net, stars }
}
// Only new contracts qualify for milestone payroll.
function payday(s) {
  if (s.repeatId != null || (s.job + 1) % 8) return {}
  return { okr: Math.round(fee(s.job) * 0.8) }
}
function ship(s, policy = 0, random = Math.random) {
  if (s.phase !== 'review') return
  const quote = invoice(s)
  const chance = betaChance(s, quote.stars)
  const betaStar = chance > 0 && (chance === 1 || random() < chance)
  if (chance) s.betaMisses = betaStar ? 0 : s.betaMisses + 1
  const report = {
    ...(betaStar ? invoice(s, true) : quote),
    betaStar,
    job: s.repeatId ?? s.job,
    repeat: s.repeatId != null,
    lines: s.done,
    shippedAt: Date.now(),
    orderResults: s.orderResults,
    answer: s.answer,
    stack: stackBonus(s),
    bugs: s.bugs,
    found: s.found,
    seconds: s.seconds,
  }

  if (canLicense(s)) s.keepRights = s.license
  const bonus = payday(s)
  report.okr = bonus.okr ?? 0
  s.cash += report.net + report.okr
  s.lost += report.penalty
  const best = report.repeat ? bestRating(s, report.job) : 0
  report.earnedStars = Math.max(0, report.stars - best)
  s.stars += report.earnedStars
  if (s.answer?.correct) s.reviewHits++
  mentorTeam(s)
  s.history.push(report)
  if (report.clientBonus) {
    s.returnClient = null
    s.nextClientAt = s.history.length + (s.job >= jobs.length ? 3 : 8)
  }
  if (activeJob(s).finale && s.job + 1 < jobs.length) {
    if (policy == null) s.promoted = level(s.job)
    else promote(s, level(s.job), policy)
  }
  if (report.repeat && report.earnedStars && !report.bugs) {
    const app = s.products.find(p => p.id === report.job)
    if (app && !app.outage && cycle(app) > 5) {
      report.returningUsers = peakUsers(app) - app.users
      app.users = peakUsers(app)
      app.cycle = 3
    }
  }
  if (!report.repeat) for (const p of s.products) advanceProduct(p)
  if (report.retained) s.products.push(makeProduct(report))
  if (!report.repeat) {
    s.job++
    if (s.job >= 7 && s.job % 4 === 3 && !s.headline && s.job < jobs.length) {
      s.headline = rollHeadline(s, random)
    }
  }
  Object.assign(s, {
    phase: 'choose',
    repeatId: null,
    part: 0,
    botPart: 0,
    done: 0,
    repair: 0,
    license: false,
    salesBonus: null,
    agreedTarget: null,
    startRoles: null,
    coaching: 0,
    keyCredit: 2,
    burstPart: 0,

    pressure: 0,
    audited: false,
    shortcut: false,
    found: 0,
    bugs: 0,

    seconds: 0,
    reviewSeconds: 0,
    event: 0,
    followUpAt: 0,
    requests: null,
    answer: null,
    cleanBonus: 0,
    prevention: 1,
    idle: 0,
    orderResults: [],
    extraDeal: 0,
    deliveryBonus: 0,
    extra: 0,
    boost: 0,
  })
  refreshClient(s)
  return report
}

const bestRating = (s, id) =>
  s.history.reduce(
    (n, r) => (r.job === id ? Math.max(n, r.stars) : n),
    s.maintenanceRuns[id]?.stars ?? 0,
  )
// Preview a repeat without touching the current selection or save.
// One standing invitation. A bot can finish the job normally but never collects the reward.
function refreshClient(s) {
  if (s.returnClient && bestRating(s, s.returnClient.id) >= ratingCap(s)) s.returnClient = null
  if (s.returnClient || s.job < 16 || s.history.length < s.nextClientAt || s.phase !== 'choose') return
  const options = []
  for (let id = 0; id < s.job; id++) {
    const best = bestRating(s, id)
    if (best && best < ratingCap(s)) options.push({ id, best })
  }
  options.sort((a,b) => a.best - b.best || a.id - b.id)
  if (options.length) s.returnClient = { id: options[0].id, read: false }
}
function repeatPreview(s, id) {
  const job = repeatJob(id, revisionSize(s, id), s.job)
  const bill = invoice({
    ...s,
    repeatId: id,
    revisionTarget: job.target,
    license: false,
    bugs: 0,
    audited: false,
  })
  const audited =
    s.job >= 3
      ? invoice({
          ...s,
          repeatId: id,
          revisionTarget: job.target,
          bugs: 0,
          audited: true,
        }).stars
      : bill.stars
  return {
    id,
    job,
    best: bestRating(s, id),
    stars: bill.stars,
    audited,
    net: bill.net,
  }
}
// A maintenance run is unbilled. Keep it separate from manual work and receipts.
function maintain(s, seconds) {
  if (!has(s, 8) || s.phase === 'end') return
  const interval = botInterval(s)
  s.maintenanceTime += seconds
  while (s.maintenanceTime >= interval) {
    s.maintenanceTime -= interval
    let pick
    for (let id = s.job - 1; id >= 0; id--) {
      if (id === s.repeatId) continue
      const best = bestRating(s, id)
      if (!best || best >= ratingCap(s)) continue
      const result = repeatPreview(s.returnClient?.id === id ? { ...s, returnClient: null } : s, id)
      if (!pick || result.stars - best > pick.stars - pick.best) pick = result
    }
    if (!pick) {
      s.maintenanceTime = 0
      break
    }
    const { id, best, stars } = pick
    const gain = Math.max(0, stars - best)
    s.maintenanceRuns[id] = {
      count: (s.maintenanceRuns[id]?.count ?? 0) + 1,
      stars: Math.max(best, stars),
    }
    s.maintenanceStars += gain
    s.stars += gain
    s.lastMaintained = { id, gain }
  }
}
function abandon(s) {
  if (!s.job || !['build', 'review'].includes(s.phase)) return false
  s.cancelled += s.done
  Object.assign(s, {
    phase: 'choose',
    repeatId: null,
    done: 0,
    pressure: 0,
    audited: false,
    shortcut: false,
    found: 0,
    bugs: 0,
    repair: 0,
    part: 0,
    botPart: 0,
    boost: 0,
    seconds: 0,
    reviewSeconds: 0,
    license: false,
    salesBonus: null,
    agreedTarget: null,
    startRoles: null,
    coaching: 0,
    keyCredit: 2,
    burstPart: 0,
    event: 0,
    followUpAt: 0,
    requests: null,
    answer: null,
    cleanBonus: 0,
    prevention: 1,
    idle: 0,
    orderResults: [],
    extra: 0,
  })
  return true
}
const people = [
  'Ada',
  'Leo',
  'Zoe',
  'Kai',
  'Ines',
  'Max',
  'Jo',
  'Ash',
  'Rui',
  'Eve',
  'Sam',
  'Bo',
  'Kim',
  'Ari',
  'Lou',
  'Nia',
]
const recruit = (n, trait) => ({
  name: people[n * 2 + trait],
  trait,
  training: 0,
  role: 0,
})
const wage = (s, trait) =>
  (s.skills[3] >= 2 ? 0.7 : 1) * (trait === 0 ? 0.04 : 0.03)
const payrollRate = (s) => s.crew.reduce((n, c) => n + wage(s, c.trait), 0)
function makeProduct(r) {
  return {
    id: r.job,
    users: Math.max(10, Math.round((r.gross * r.stars * (r.launchReach ?? 1)) / 3)),
    boost: r.licenseBoost ?? 1,
    growth: r.growth ?? 70,
    age: 0,
    updates: 0,
    outage: false,
  }
}
// Only new releases advance the market. Existing saves start at their
// current audience with a full sale window for mature apps.
const cycle = p => p.cycle ?? Math.min(p.age, 3)
const peakUsers = p => Math.max(p.peak ?? 0, p.users)
function advanceProduct(p) {
  const age = cycle(p)
  p.age++
  p.cycle = age
  if (p.outage) return
  p.cycle++
  if (p.cycle <= 3) p.users = Math.ceil(p.users * 1.04)
  if (p.cycle > 5) {
    p.peak = peakUsers(p)
    const loyal = p.updates === 3 ? Math.ceil(p.peak / 2) : 0
    p.users = Math.max(Math.min(p.users, loyal), Math.floor(p.users * 0.8))
  }
}
const primeSale = p => p.age >= 3 && cycle(p) <= 5 && !p.outage
function salePrice(s, p) {
  const rate = 10 + Math.min(5, bestRating(s, p.id)) * 2 + (primeSale(p) ? 5 : 0)
  return Math.max(1, Math.round(p.users * rate / 100))
}
// Revenue is settled in whole dollars. Retain the fraction across ticks and saves.
const subscriptionRate = 0.012
const maintenanceRate = 0.3
const subscriptions = (p) =>
  p.outage ? 0 : Math.ceil(p.users * subscriptionRate * (p.boost ?? 1))
const maintenance = (p) =>
  Math.floor(subscriptions({ ...p, users: peakUsers(p) }) * maintenanceRate)
const rent = (p) => subscriptions(p) - maintenance(p)
const portfolioNet = (s) => s.products.reduce((n, p) => n + rent(p), 0)
const perMinute = (s) => Math.max(0, portfolioNet(s))
function collect(s, now = Date.now()) {
  const then = s.portfolioAt
  s.portfolioAt = Math.max(now, then)
  if (!then || s.phase === 'end' || now <= then) return 0
  const elapsed = Math.min(now - then, 7200000)
  maintain(s, elapsed / 1000)
  s.pendingCash += (perMinute(s) * elapsed) / 60000
  const payment = Math.floor(s.pendingCash + 1e-8)
  s.pendingCash = Math.max(0, s.pendingCash - payment)
  s.passiveCash += payment
  s.cash += payment
  return payment
}
// A campaign can also win back former subscribers.
// Legacy apps retain their original campaign terms.
const campaignUsers = p => Math.ceil(p.users * (100 + (p.growth ?? 70)) / 100)
const grownUsers = p => Math.max(campaignUsers(p), Math.ceil(peakUsers(p) / 2))
const upkeep = (p) => Math.ceil(jobs[p.id].fee * 0.1)
function productAction(s, id, action) {
  const p = s.products.find((p) => p.id === id)
  if (!p || s.phase === 'end') return false
  if (action === 'sell') {
    if (p.age < 3 && s.job < jobs.length) return false
    s.cash += salePrice(s, p)
    s.products = s.products.filter((q) => q !== p)
  } else {
    if (s.cash < upkeep(p) || (!p.outage && p.updates >= 3)) return false
    s.cash -= upkeep(p)
    if (p.outage) p.outage = false
    else {
      p.users = grownUsers(p)
      p.updates++
    }
  }
  if (s.headline?.app === id) s.headline = null
  return true
}
const featureProduct = (s) => s.products.findLast((p) => !p.outage)
const conferenceTrainee = (s) => s.crew.find((c) => !c.training)
function rollHeadline(s, random) {
  const app = s.products.reduce((best, p) =>
    !p.outage && p.age >= 3 && rent(p) > 0 && (!best || rent(p) > rent(best)) ? p : best, null)
  const types = [
    ...(app ? [0] : []),
    ...(featureProduct(s) ? [1] : []),
    2,
    ...(conferenceTrainee(s) ? [3] : []),
  ]
  // Reuse the fractional part so the surprise survives a reload and
  // does not change the random sequence for subsequent contracts.
  const roll = random() * types.length
  const type = types[Math.floor(roll)]
  if (type === 2 && roll % 1 < 0.2) return { type, double: true }
  if (type !== 0) return { type }
  app.outage = true
  return { type, app: app.id }
}
function headlineBudget(s) {
  const contractFee = fee(s.job)
  // Automation costs rise ahead of contract pay in the second chapter.
  const chapterFloor = [1.5, 4, 2.5, 2, 1.5, 1.25][level(s.job)] * contractFee
  const toolPrices = track.flatMap((_, i) =>
    eligible(s, i) && earlyBy(s, i) <= 4 ? [shopPrice(s, i)] : [],
  )
  const researchPrices = research.flatMap((_, i) => offered(s, i) ? [priceOf(s, i)] : [])
  const upgradePrice = Math.max(0, ...toolPrices, ...researchPrices)
  const upgradeBudget = Math.min(0.55 * upgradePrice, 5 * contractFee)
  return Math.round(Math.max(chapterFloor, upgradeBudget, 2 * perMinute(s)))
}
function headlineOffer(s) {
  const event = s.headline
  if (!event || s.phase === 'end') return null

  if (event.type === 0) {
    const product = s.products.find((p) => p.id === event.app && p.outage)
    if (product) {
      return {
        type: 0,
        product,
        lostUsers: product.users - Math.ceil(product.users * 0.8),
        restoreCost: upkeep(product),
      }
    }
  }
  if (event.type === 1) {
    const product = featureProduct(s)
    if (product) {
      const sponsorFee = Math.round(headlineBudget(s) * 0.7)
      // A feature competes with the cash offer at resale without doubling a
      // large audience over and over. Subscriptions reward holding the app.
      const netRate = subscriptionRate * (product.boost ?? 1) * (1 - maintenanceRate)
      const deficit = Math.max(0, -portfolioNet(s))
      const users = Math.max(product.featured ? Math.ceil(product.users * 0.3) : product.users,
        Math.ceil(sponsorFee / 0.16 + deficit / netRate))
      const gain = rent({ ...product, users: product.users + users }) - rent(product)
      const income = Math.max(0, portfolioNet(s) + gain) - perMinute(s)
      const resaleGain = salePrice(s, { ...product, users: product.users + users }) - salePrice(s, product)
      const cash = Math.max(sponsorFee, 6 * income, resaleGain + income * 3)
      return { type: 1, product, users, income, cash }
    }
  }
  if (event.type === 3) {
    const trainee = conferenceTrainee(s)
    if (trainee) {
      const courseCost = trainingFee(s)
      return { type: 3, trainee, courseCost, cash: Math.round(courseCost * 0.8) }
    }
  }
  // Old saves may still have an offer whose product or trainee is unavailable.
  const bonus = headlineBudget(s) * (event.double ? 2 : 1)
  return { type: 2, double: !!event.double, bonus, cash: Math.round(bonus * 0.7) }
}
function respond(s, choice) {
  const offer = headlineOffer(s)
  if (!offer) return false
  if (offer.type === 0) {
    if (!choice) return productAction(s, offer.product.id, 'update')
    offer.product.peak = peakUsers(offer.product)
    offer.product.users -= offer.lostUsers
    offer.product.outage = false
  } else if (!choice) {
    s.cash += offer.cash
  } else if (offer.type === 1) {
    offer.product.users += offer.users
    offer.product.featured = true
  } else if (offer.type === 2) {
    s.deliveryBonus = (s.deliveryBonus ?? 0) + offer.bonus
  } else {
    offer.trainee.training = 1
  }
  s.headline = null
  return true
}
// Only the core career goals count toward completion. Discoveries are a separate
// collection so the final invitation can never be its own prerequisite.
const completionBadge = 'Nothing left to ship'
function perfectCount(s) {
  const perfect = new Set(s.history.filter(r => r.stars === 10).map(r => r.job))
  for (const [id, run] of Object.entries(s.maintenanceRuns))
    if (run.stars === 10) perfect.add(Number(id))
  return perfect.size
}
const endingBadges = {
  acquired: 'Sold separately',
  independent: 'My own boss',
  executive: 'Chair of the bored',
  singularity: 'Human in the loop',
  replaced: 'Planet of the dance',
  homecoming: 'The usual',
}
const endingIds = Object.keys(endingBadges)
const endingCount = s => endingIds.filter(id => s.endingLog.includes(id)).length
function endings(s) {
  const available = new Set([...s.invitations, ...s.endingLog])
  if (s.job >= 32) available.add('acquired')
  if (s.job >= 40 && (s.products.length >= 3 || s.badges.includes('Recurring meeting')))
    available.add('independent')
  if (s.job >= 48 && s.crew.length >= 4 && s.skills[3] >= 3) available.add('executive')
  if (s.job >= 56 && s.up[2] >= 8 && s.up[3] >= 6) available.add('singularity')
  if (s.job === jobs.length) {
    available.add('replaced')
    if (careerProgress(s).completion === 100) return endingIds.slice()
  }
  return endingIds.filter(id => available.has(id))
}
function conclude(s, id) {
  if (s.phase === 'end' || !endings(s).includes(id)) return false
  s.resumePhase = s.phase
  s.ending = id
  s.phase = 'end'
  if (!s.endingLog.includes(id)) s.endingLog.push(id)
  return true
}
function resumeCareer(s) {
  if (s.phase !== 'end') return false
  s.phase = s.resumePhase || 'choose'
  s.ending = s.resumePhase = null
  return true
}
function migrateEndings(s) {
  if (s.badges.includes('Exit interview'))
    s.badges = s.badges.map(b => b === 'Exit interview' ? endingBadges.replaced : b)
  if (s.ending && !s.endingLog.includes(s.ending)) s.endingLog.push(s.ending)
  for (const id of s.endingLog) if (!s.readInvitations.includes(id)) s.readInvitations.push(id)
  if (s.phase === 'end' && !s.ending) resumeCareer(s)
  if (s.offerRead && !s.readInvitations.includes('acquired')) s.readInvitations.push('acquired')
  delete s.offerRead
  delete s.offerCard
}
function careerBadges(s) {
  return [
    [
      s.history.some((r) => !r.bugs),
      'Works on my machine',
      'Ship a clean build',
    ],
    [
      s.history.some((r) => r.repeat && r.earnedStars) || s.maintenanceStars > 0,
      'Director’s cut',
      'Beat a previous rating',
    ],
    [
      s.history.some((r) => r.stars >= 5) ||
        Object.values(s.maintenanceRuns).some((r) => r.stars >= 5),
      'Five nines',
      'Earn five stars on one delivery',
    ],
    [
      s.history.some((r) => r.orderResults?.length >= 2),
      'Out of office',
      'Delegate two requests on one project',
    ],
    [
      s.history.some((r) => r.stars === 10) ||
        Object.values(s.maintenanceRuns).some((r) => r.stars === 10),
      'Scope complete',
      'Reach ten stars',
    ],
  ]
}
function badgeList(s) {
  const goals = careerBadges(s)
  return [
    ...goals,
    [s.products.length >= 3, 'Recurring meeting', 'Own three products at once'],
    [careerProgress(s, goals).completion === 100, completionBadge, 'Reach 100% career completion'],
    ...endingIds.map(id => [s.endingLog.includes(id), endingBadges[id], 'Ending discovered', id]),
  ]
}
const sum = values => values.reduce((n, x) => n + x, 0)
function careerProgress(s, badges = careerBadges(s)) {
  const parts = [
    ['Contracts', s.job, jobs.length, 40],
    ['Stars', s.stars, jobs.length * 10, 30],
    [
      'Upgrade levels',
      sum(s.up) + sum(s.perks),
      sum(unlock.map((t) => t.length)) +
        sum(research.map((t) => t.cost.length)),
      20,
    ],
    [
      'Career goals',
      badges.filter(([earned, name]) => earned || s.badges.includes(name))
        .length,
      badges.length,
      10,
    ],
  ]
  const completion =
    Math.floor(
      sum(parts.map(([, n, max, weight]) => weight * Math.min(1, n / max))) *
        100 +
        1e-8,
    ) / 100
  return { parts, completion }
}
function scorecard(s) {
  const { parts, completion } = careerProgress(s)
  const reputation = s.job ? s.stars / s.job : 0
  const contracts = Math.round(
    s.history
      .filter((r) => !r.repeat)
      .slice(-5)
      .reduce((sum, r) => sum + r.net, 0) * reputation)
  const licenses = perMinute(s) * 60
  const team = sum(s.crew.map((c) => (c.training ? 40000 : 20000)))
  // Diminishing returns keep an idle cash hoard from dominating the run.
  // Count each satisfied client once. A clean replay can win them back.
  const clients = new Set(s.history.filter(r => r.bugs === 0).map(r => r.job))
  const marketFee = fee(Math.max(0, s.job - 1))
  const goodwill = (s.job + clients.size) * marketFee * 0.09
  const assets = s.cash + contracts + licenses + team
  const scale = 9 * marketFee
  const base = Math.round(goodwill + assets * scale / (assets + scale))
  const bonus = Math.round((base * completion) / 100)
  const elapsed = Math.floor(s.playSeconds)
  const pace = s.job ? 0.22 / (1 + (Math.max(24, elapsed / s.job) / 30) ** 2) : 0
  const speedBonus = Math.round((base + bonus) * pace)
  const averageStack = sum(s.history.map(r => r.stack || 0)) / (s.history.length || 1)
  const mastery = Math.round((base + bonus + speedBonus) * averageStack * 0.025)
  const reviewsBonus = Math.round((base + bonus + speedBonus) * 0.001 * s.reviewHits)
  // Buyers pay for reach. Only new contracts expand the market.
  // From City Services onward each 16-contract chapter adds one order of magnitude.
  const reach = Math.round(100 * 10 ** Math.max(0, (s.job - 16) / 16)) / 100
  const operatingValue = base + bonus + speedBonus + mastery + reviewsBonus
  return {
    reach,
    operatingValue,
    endingsSeen: endingCount(s),
    parts,
    completion,
    cash: s.cash,
    contracts,
    reputation,
    licenses,
    team,
    bonus,
    elapsed,
    base,
    reviewsBonus,
    speedBonus,
    mastery,
    hits: s.reviewHits,
    score: Math.round(operatingValue * reach),
  }
}
if (typeof module !== 'undefined')
  module.exports = {
    questionFor,
    stackBonus,
    makeProduct,
    payday,
    scorecard,
    clientTerm,
    promote,
    combos,
    nextCombo,
    activateCombo,
    macroPower,
    botInterval,
    briefs,
    salesFee,
    salesQuote,
    migrateSales,
    lockedRole,
    agentBoost,
    editorAutomation,
    planRequests,
    shippingQuote,
    betaChance,
    maintain,
    recruit,
    roleStrength,
    bestRating,
    trainingFee,
    assign,
    revisionSize,
    earlyBy,
    shopPrice,
    migrateBuild,
    activeJob,
    density,
    fixCost,
    toolCredit,
    eligible,
    delegated,
    idleBurst,
    ratingCap, refreshClient,
    advanceAway,
    payrollRate,
    teamRate,
    fee,
    purchase,
    offered,
    priceOf,
    milestones,
    visibleTiers,
    research,
    burstSize,
    passive,
    abandon,
    productAction,
    endings,
    endingIds, endingCount, perfectCount, resumeCareer, migrateEndings, badgeList, careerProgress,
    conclude,
    rollHeadline,
    headlineOffer,
    respond,
    start,
    cost,
    jobs,
    initial,
    buy,
    tap,
    tick,
    ship,
    decision,
    canLicense,
    available,
    invoice,
    agents,
    risk,
    unlock,
    forecast,
    collect,
    salePrice, primeSale, advanceProduct, portfolioNet, grownUsers,
    perMinute,
    subscriptions,
    maintenance,
    rent,
    serverBoost,
    quality,
    specialize,
    unused,
    options,
    write,
    power,
  }
