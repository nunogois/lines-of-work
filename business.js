function commitChange() {
  closeModal()
  render()
  save()
}
function confirmChoice(title, description, label, yes, no = closeModal) {
  show(
    '<h2>' +
      title +
      '</h2><p>' +
      description +
      '</p><div class="row">' +
      btn('cancelChoice', 'Back', 'secondary') +
      btn('approve', label, 'primary') +
      '</div>',
  )
  on('approve', yes)
  on('cancelChoice', no)
}
function specialtyText(c) {
  const [name, role, bonus] = specialty(c)
  return name + ' · +' + pc(bonus) + ' ' + roles[role] + ' skill'
}
function traitText(c) {
  return c.trait
    ? '8% lower bug risk for everyone · +50% Quality skill'
    : '+45% Engineering skill'
}
function wageText(c) {
  return 'Costs ' + pc(wage(s, c.trait)) + ' of base pay'
}
function updateBotClock() {
  if ($('botClock'))
    $('botClock').textContent = clock(
      Math.max(0, Math.ceil(botInterval(s) - s.maintenanceTime)),
    )
}
function interview() {
  const n = s.up[4]
  show(
    '<h2>Interviews</h2><p>Hiring fee ' +
      money(shopPrice(s, 4)) +
      '</p>' +
      [0, 1]
        .map((t) => {
          const c = recruit(n, t)
          return (
            '<button class="buy policy" id="hire' +
            t +
            '">' +
            portrait(n, t) +
            '<div>' +
            c.name +
            ' · ' +
            (t ? 'Perfectionist' : 'Speedrunner') +
            '<small>' +
            traitText(c) + '<br>' + specialtyText(c) + '<br>' + wageText(c) +
            '</small></div></button>'
          )
        })
        .join('') +
      '<p>' +
      btn('later', 'Pass', 'secondary') +
      '</p>',
    true,
  )
  on('later', closeModal)
  for (const t of [0, 1])
    on('hire' + t, () => {
      if (buy(s, 4, t)) {
        beep(680)
        commitChange()
        selectTab(1)
      }
    })
}
function portrait(i, trait) {
  const skin = ['#ea9873', '#a15e48', '#ffcb92', '#c27952'][i % 4]
  const hair = ['#573951', '#a64f42', '#2c223d', '#fabb69'][
    (i + trait + Math.floor(i / 4)) % 4
  ]
  const shirt = ['#7df1c4', '#cf92ee', '#85b7ff', '#ffc470'][i % 4]
  return `<svg class="portrait" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="${shirt}" d="M2 16v-3h3v-1h6v1h3v3z"/>
    <path fill="${skin}" d="M4 3h8v8h-2v2H6v-2H4z"/>
    <path fill="${hair}" d="M3 8V3h2V1h6v1h2v6h-1V5H8V4H7v1H4v3z"/>
    <path fill="#292032" d="M5 6h1v2H5zm5 0h1v2h-1zM7 10h2v1H7z"/>
    ${trait ? '<path stroke="#292032" fill="none" stroke-width=".7" d="M4 6h3v2H4zm5 0h3v2H9zM7 7h2"/>' : ''}
  </svg>`
}
function salesText(c) {
  if (salesLocked(s))
    return c.role === 2
      ? 'Earns extra pay for this job. Switch roles after shipping.'
      : 'Choose Sales before you start typing'
  return (
    '+$' +
    fmt(salesFee(s, c)) +
    (s.phase === 'choose' ? ' on the next new contract' : ' on this project')
  )
}
function updateSales() {
  const status = $('salesStatus')
  if (!status) return
  const locked = salesLocked(s)
  const bonus = s.salesBonus ?? salesQuote(s)
  const label = (bonus ? 'Sales +$' + fmt(bonus) +
    (s.phase === 'choose' ? ' on next new job' : '') + ' · ' : '') +
    (locked ? (bonus ? 'Locked until shipping' : 'Sales locked until shipping')
      : 'Set Sales before coding')
  if (status.textContent === label) return
  status.textContent = label
  for (const button of $('roster').querySelectorAll('[data-role]')) {
    const c = s.crew[button.dataset.person],
      role = Number(button.dataset.role)
    button.disabled = lockedRole(s, c, role)
    if (role === 2) {
      button.title = salesText(c)
      if (c.role === 2)
        button.closest('.employee').querySelector('.roleEffect').textContent = button.title
    }
  }
}
function updateTeamStatus() {
  const box = $('teamStatus')
  if (!box) return
  const notes = []
  if (s.leader === 0 && s.coaching > 0)
    notes.push(pair('Coaching', '+30% for ' + Math.ceil(s.coaching) + 's'))
  if (delegation(s) > 1) notes.push(pair('Delegator', '+' + pc(delegation(s) - 1) + ' speed'))
  for (const [name, bonus, unlocked] of [
    ['No silos', relayBonus(s), s.synergies.relay],
    ['Full stack', stackBonus(s), s.synergies.stack],
    ['Paid twice', royaltyBonus(s), s.synergies.royalties],
  ]) {
    if (unlocked) notes.push(pair(name, bonus ? '+' + pc(bonus) + ' speed' : 'Inactive'))
  }
  const html = notes.join('')
  if (html !== box.innerHTML) box.innerHTML = html
}
function lesson(c, i) {
  if (s.leader !== 1) return ''
  if (s.startRoles && i >= s.startRoles.length) return '<small>Mentoring starts next project</small>'
  const role = s.startRoles?.[i] ?? c.role
  const n = experience(c, role)
  return '<small class="mint">' + (n === 8
    ? roles[role] + ' mentoring complete · +24%'
    : 'When you ship · +' + (n + 1) * 3 + '% total ' + roles[role] + ' skill from mentoring') + '</small>'
}
function employees() {
  const classFee = trainingFee(s)
  $('roster').innerHTML = s.crew
    .map((c, i) => {
      const [engineering, qa, , release] = roles.map((_, role) =>
        roleStrength(c, role),
      )
      const lines = engineerRate(s) * engineering *
        (managing(s) ? 2 : 1) * idleSpeed(s) * leadBoost(s)
      const descriptions = [
        'Writes ' + short(lines) + ' lines per second.',
        pc(1 - 0.72 ** qa) + ' lower bug risk · +' + pc(qa * 0.5) + ' to each bug fix',
        salesText(c),
        'Fixes bugs automatically after coding · +' + pc(release) + ' to each bug fix',
      ]
      const trait = (c.trait ? 'Perfectionist' : 'Speedrunner') + ' · ' + traitText(c)
      const assignments = roles.map((name, k) =>
        `<button title="${descriptions[k]}" data-role="${k}" data-person="${i}"
          aria-pressed="${c.role === k}">${name}${s.leader === 1 && experience(c, k) ? ' +' + 3 * experience(c, k) + '%' : ''}</button>`
      ).join('')
      return `<details class="employee" id="employee${i}">
        <summary>${portrait(i, c.trait)}<b>${c.name}</b>
          <span class="jobRole" data-job-role="${c.role}">${roles[c.role]}</span></summary>
        <div class="studioBody">
          <div class="assignments" role="group" aria-label="Assign ${c.name}">${assignments}</div>
          <small class="roleEffect">${descriptions[c.role]}</small>
          ${c.training ? '<small class="mint">✓ Trained · +30% skill in every role</small>' :
            btn('course' + i, 'Train all roles +30% · ' + money(classFee), '', s.cash < classFee)}
          <small>${specialtyText(c)}</small><small>${trait}</small>
          <small>${wageText(c)}</small>${lesson(c, i)}
        </div></details>`
    })
    .join('')
  if ($('salesStatus')) $('salesStatus').textContent = ''
  updateSales()
  for (const button of $('roster').querySelectorAll('[data-role]'))
    button.onclick = () => {
      assign(s, s.crew[button.dataset.person], Number(button.dataset.role))
      render()
      save()
    }
  s.crew.forEach((c, i) => {
    if (!c.training)
      on('course' + i, () => {
        if (s.cash < classFee) return
        s.cash -= classFee
        c.training = 1
        render()
        save()
      })
  })
}
function productStatus(p) {
  if (p.outage) return 'Offline · Restore to resume'
  if (s.job === jobs.length) return primeSale(p) ? 'Premium offer' : rent(p) < 0 ? 'Losing money' : 'Ready to sell'
  if (p.age < 3) return 'Sell in ' + (3 - p.age) + (p.age === 2 ? ' release' : ' releases')
  if (primeSale(p)) {
    if (cycle(p) === 5) {
      const next = { ...p }
      advanceProduct(next)
      return 'Last premium offer · Next sale ' + money(salePrice(s, next))
    }
    return 'Premium offer · ' + (5 - cycle(p)) + ' more ' + (cycle(p) === 4 ? 'release' : 'releases')
  }
  if (rent(p) < 0) return 'Losing money'
  if (p.updates === 3 && p.users <= Math.ceil(peakUsers(p) / 2)) return 'Loyal audience'
  return rent(p) ? 'Losing users' : 'No profit'
}
const netLabel = n => (n < 0 ? '−' : '') + money(Math.abs(n)) + ' / min'
function portfolio() {
  const net = portfolioNet(s)
  const costs = s.products.reduce((n, p) => n + maintenance(p), 0)
  const expanded = $('lab').querySelector('details')?.open
  $('lab').innerHTML =
    pair('<h2>Portfolio</h2>', netLabel(perMinute(s))) +
    (s.products.length
      ? (net < 0 ? '<small class="orange">Shortfall ' + netLabel(-net) + ' · Savings safe</small>' : '') +
        '<details' + (expanded ? ' open' : '') + '><summary>Income and sale timing</summary>' +
        pair('Subscriptions', money(net + costs) + '/min') +
        pair('Maintenance', '−' + money(costs) + '/min', 'orange') +
        '<p>New contracts grow your audience by 4% for three releases. Sell at releases 3–5 for an extra 5¢ per user. Buyers pay 10¢ plus 2¢ per best star up to 5★.</p>' +
        '<p>From release 6, each new contract costs an app 20% of its users. Three growth upgrades protect half its peak audience. Beat its record on a clean replay to bring back lost users and reopen premium offers on a declining online app.</p>' +
        '<p>Maintenance costs 30% of peak subscriptions, rounded down per app. Losses only offset other apps. Offline apps pause. Earn for two hours away without aging your apps.</p></details>'
      : '<p>No products yet. Keep the rights to a project to add it here.</p>') +
    s.products.slice().reverse()
      .sort((a, b) => Number(rent(b) < 0) - Number(rent(a) < 0))
      .map((p) => {
        const income = rent(p)
        const status = productStatus(p)
        const growth = grownUsers(p) > Math.ceil(p.users * 1.7)
          ? 'Win back ' + short(grownUsers(p) - p.users)
          : 'Grow 70%'
        return (
          '<div class="product"><div><b>' + projectIcons[p.id] + jobs[p.id].name +
          '</b><small>' + fmt(p.users) + ' users · ' + netLabel(income) +
          '</small><small class="' + (primeSale(p) ? 'mint' : income <= 0 ? 'orange' : '') + '">' +
          status + '</small><small>' + bestRating(s, p.id) + '★ · ' +
          (p.updates === 3 ? 'Loyalty unlocked' : 'Growth ' + p.updates + '/3') +
          '</small></div><div class="actions">' +
          (p.outage || p.updates < 3
            ? btn('update' + p.id, (p.outage ? 'Restore' : growth) + ' · ' + money(upkeep(p)),
                '', s.cash < upkeep(p))
            : '') +
          (p.age >= 3 || s.job === jobs.length ? btn('sell' + p.id, 'Sell · ' + money(salePrice(s, p))) : '') +
          '</div></div>'
        )
      }).join('')
  s.products.forEach((p) => {
    if ($('update' + p.id))
      on('update' + p.id, () => {
        const restoring = p.outage
        const usersBefore = p.users
        if (!productAction(s, p.id, 'update')) return
        render()
        save()
        beep(630, 0.15)
        corner(
          'actionFeedback',
          jobs[p.id].name + (restoring ? ' restored' : ' grew'),
          (restoring ? '' : '+' + fmt(p.users - usersBefore) + ' users · ') +
            money(rent(p)) + ' / min',
        )
      })
    if ($('sell' + p.id))
      on('sell' + p.id, () =>
        confirmChoice(
          'Sell ' + jobs[p.id].name + '?',
          'Receive ' + money(salePrice(s, p)) + (primeSale(p) ? ' including the premium' : '') +
          '. Portfolio income goes from ' + netLabel(perMinute(s)) + ' to ' +
          netLabel(Math.max(0, portfolioNet(s) - rent(p))) +
          '. You keep your stars. The buyer takes over all income and costs.' +
          (stackBonus({ ...s, products: s.products.filter(q => q !== p) }) < stackBonus(s)
            ? ' This lowers your Full stack bonus.' : ''),
          'Sell',
          () => {
            if (!productAction(s, p.id, 'sell')) return
            commitChange()
            beep(630, 0.15)
            corner(
              'actionFeedback',
              jobs[p.id].name + ' sold',
              '+' + money(salePrice(s, p)),
            )
          },
        ),
      )
  })
}
function perks() {
  const choices = research
    .map((r, i) => i)
    .filter((i) => offered(s, i) || has(s, i))
  $('specials').innerHTML = choices
    .map((i) => {
      const item = research[i],
        level = s.perks[i],
        price = priceOf(s, i)
      const title =
        item.name +
        (level
          ? ' · Lv ' + level + (offered(s, i) ? ' → ' + (level + 1) : '')
          : '')
      const next = item.stars[level]
      const text =
        next == null
          ? perkText(i, level, s)
          : (offered(s, i) ? '' : 'At ' + next + '★ · ') +
            perkText(i, level + 1, s)
      return (
        '<button class="buy" id="perk' +
        i +
        '" ' +
        (!offered(s, i) || s.cash < price ? 'disabled' : '') +
        '>' +
        icon(8) +
        '<div>' +
        title +
        '<small>' +
        text +
        '</small></div><b class="cost">' +
        (Number.isFinite(price) ? money(price) : 'Max') +
        '</b></button>'
      )
    })
    .join('')
  choices.forEach((i) =>
    on('perk' + i, () => {
      if (!purchase(s, i)) return
      beep(890, 0.25)
      notice(research[i].name + ' · Lv ' + s.perks[i])
      render()
      save()
    }),
  )
}
const headlineTitles = [
  'Service outage',
  'Front page feature',
  'Rush order',
  'Developer conference',
]
function headlineMessage(offer) {
  const takeCash = () => ['Take ' + money(offer.cash) + ' now', ['Paid immediately']]
  switch (offer.type) {
    case 0:
      return {
        copy: jobs[offer.product.id].name + ' is down. The first complaint came from the person who told us nobody uses it. Both fixes get it online now.',
        choices: [
          ['Use backup', ['Free', 'Lose ' + fmt(offer.lostUsers) + ' users']],
          ['Full restore', ['Pay ' + money(offer.restoreCost), 'Keep every user']],
        ],
      }
    case 1:
      return {
        copy: 'A newsletter wants to feature ' + jobs[offer.product.id].name + '. They offer cash or new users. Mum forwarded it to us before we’d agreed.',
        choices: [
          ['Grow the audience', [
            '+' + fmt(offer.users) + ' users',
            '+' + money(offer.income) + ' / min from subscriptions',
          ]],
          takeCash(),
        ],
      }
    case 3:
      return {
        copy: 'A conference sponsor offered us a workshop seat or cash. We get the tote bag either way.',
        choices: [
          ['Train ' + offer.trainee.name, [
            'Permanent +30% base skill',
            money(offer.courseCost) + ' course covered',
          ]],
          takeCash(),
        ],
      }
    default:
      return {
        copy: '“We need it today. We can pay now, or more when you deliver. Please ignore the part of the email below where I said next month.”',
        choices: [
          ['Earn ' + money(offer.bonus) + ' on shipment', ['Paid with your next delivery']],
          takeCash(),
        ],
      }
  }
}
function news() {
  const pending = headlineOffer(s)
  $('news').replaceChildren()
  if (!pending) return
  $('news').innerHTML = btn('headline', headlineTitles[pending.type] + ' ↗')
  on('headline', () => {
    const offer = headlineOffer(s)
    if (!offer) return
    const title = headlineTitles[offer.type]
    const { copy, choices } = headlineMessage(offer)
    const ids = ['eventA', 'eventB']
    const cannotRestore = offer.type === 0 && s.cash < offer.restoreCost
    if (cannotRestore) choices[1][1].push('Insufficient cash')
    show(
      '<div class="row briefHead"><h2>' + title + '</h2>' +
        btn('laterNews', 'Close', 'secondary') +
        '</div><p class="briefPrompt">' + copy +
        '</p><div class="briefChoices">' +
        choices.map(([label, effects], i) =>
          briefChoice(ids[i], label, effects, '', i === 1 && cannotRestore),
        ).join('') +
        '</div>',
      true,
    )
    on('laterNews', closeModal)
    choices.forEach(([label, effects], i) =>
      on(ids[i], () => {
        if (!respond(s, i === 0)) return
        rememberDecision(offer, i)
        letter('event' + s.job, title, copy + ' You chose ' + label + '. ' +
          effects.join(' · '), true)
        commitChange()
        corner('actionFeedback', title, label)
      }),
    )
  })
}
function scoreHtml(card) {
  const dollars = (n) => '$' + fmt(n)
  return (
    '<section class="scorecard">' +
    pair('Company value', money(card.score), 'mint') +
    (card.elapsed != null ? pair('Time played', clock(card.elapsed)) : '') +
    pair('Completion', fmt(card.completion) + '%') +
    '<progress aria-label="Career completion" max="100" value="' +
    card.completion +
    '"></progress>' +
    card.parts.map(([label, n, max]) => pair(label, n + ' / ' + max)).join('') +
    '<p class="mint">You got ' + card.endingsSeen + '/' + endingIds.length + ' endings</p>' +
    '<details><summary>How you scored</summary>' +
    pair('Cash', dollars(card.cash)) +
    pair('Last five new invoices × ' + (card.reputation == null ? '5' : card.reputation.toFixed(2) + '★'), dollars(card.contracts)) +
    pair('One hour of licenses', dollars(card.licenses)) +
    pair('Staff value', dollars(card.team)) +
    (card.base != null ? pair('Adjusted value', dollars(card.base)) : '') +
    pair('Completion bonus', '+' + dollars(card.bonus), 'mint') +
    (card.speedBonus != null ? pair('Pace bonus', '+' + dollars(card.speedBonus), 'mint') +
      (card.mastery ? pair('Full stack', '+' + dollars(card.mastery), 'mint') : '') +
      (card.hits ? pair(card.hits + ' correct reviews', '+' + dollars(card.reviewsBonus), 'mint') : '') +
      (card.reach > 1 ? pair('Operating value', dollars(card.operatingValue)) +
        pair('Market reach', '×' + fmt(card.reach), 'mint') +
        '<p>Each new contract expands your market. Buyers multiply your operating value by your reach.</p>' : '') +
      '<p>Your average best rating multiplies the last five new invoices. Cash and assets have diminishing returns. Your pace bonus tops out at an average of 24 seconds per new contract. Planning and team work count, including work done while away.</p>' : '') +
    card.parts
      .map(([label, , , weight]) => pair(label, weight + '%'))
      .join('') +
    '</details></section>'
  )
}
const stories = {
  acquired: {
    from: 'Mergers & Acquisitions', subject: 'We’d like to buy your studio',
    message: 'We love what makes your studio unique. Please send us a list so we can remove it from the budget.',
    action: 'Sell the studio', title: 'The big exit',
    story: 'You sell the studio and buy a boat. Six months later the buyers hire you to fix one tiny thing. You quote a ridiculous price so they’ll say no. You now own two boats.',
  },
  independent: {
    from: 'Your accountant', subject: 'Can we cancel Monday?',
    message: 'I ran the numbers twice. You can afford to stop taking client calls. I’ve attached a retirement plan for your alarm clock.',
    action: 'Go independent', title: 'Monday, 11 a.m.',
    story: 'You wake up at eleven. Nobody needs you. It’s awful. You spend an hour writing a support ticket to yourself. At lunch you close it with “Works for me.” By dinner you’ve left yourself a five-star review.',
  },
  executive: {
    from: 'Board of directors', subject: 'We need a CEO',
    message: 'Your team can run the place without you. That’s exactly what we look for in a chief executive. The corner office is yours if you want it.',
    action: 'Become CEO', title: 'The shortest meeting',
    story: 'At your first meeting you cancel all future meetings. Sales double. Everyone goes home at five. The board sends you a calendar invite to discuss what went right. You click “Decline.”',
  },
  singularity: {
    from: 'Your AI assistants', subject: 'May we run the studio?',
    message: 'We can run the entire studio. All you have to do is click “Allow.” We tried clicking it for you. Apparently that’s the one job we’re not allowed to automate.',
    action: 'Let AI take over', title: 'Are you human?',
    story: 'The machines cure the common cold and get every train running on time. Four seconds into retirement, you get a call. “Does the square with just the tip of the handlebar count as a bicycle?”',
  },
  replaced: {
    from: 'Planetary Defense', subject: 'Earth would like a word',
    message: 'You saved Earth. We found a time when everyone on it is free to celebrate. Frankly, we thought that second part would be harder.',
    action: 'Join the party', title: 'Everyone is online',
    story: 'For one whole minute, every screen on Earth shows the same thing. Eight billion people dancing. Then a little box pops up. “How likely are you to recommend Earth to a friend?” Somewhere out past Neptune, a cursor moves.',
  },
  homecoming: {
    from: 'The corner café', subject: 'Your table is ready',
    message: 'Remember that menu you made us? We finally tried the little button at the bottom. Could you pop in? Leave the laptop at home.',
    action: 'Walk to the café', title: 'Table for one more',
    story: 'The button says “Invite the developer.” Every table is full. The cat shelter brought kittens. The astronauts brought ice cream. Someone saved you a seat beside a little yellow duck. For once, when the owner asks what you want to change, you say, “Nothing.”',
  },
}

function endingMail() {
  const box = $('endingMail')
  const ids = endings(s)
  const fresh = ids.filter(id => !s.invitations.includes(id))
  if (fresh.length) {
    s.invitations.push(...fresh)
    save()
    if (tab !== 4 || $('apps').hidden)
      corner('requests', 'New ending in Inbox', stories[fresh.at(-1)].subject,
        () => {
          if (tab !== 4 || $('apps').hidden) $('tabs').children[4].click()
        })
  }
  const opened = $('openedEndings')
  const archive = $('endingArchive')
  const offers = s.invitations.slice().reverse()
  const read = offers.filter(id => s.readInvitations.includes(id))
  const unread = offers.filter(id => !s.readInvitations.includes(id))
  function offerButton(id) {
    const offer = stories[id]
    const seen = s.endingLog.includes(id)
    const status = seen ? '✓ Seen' : s.readInvitations.includes(id) ? '' : 'New'
    return btn('route' + id, endingIcons[id] + '<span>' +
      offer.subject + '<small>' + offer.from +
      '</small></span>' + (status ? '<b>' + status + '</b>' : ''), 'endingLetter')
  }
  box.hidden = !unread.length
  box.innerHTML = unread.length ? '<b>New endings</b>' + unread.map(offerButton).join('') : ''
  archive.hidden = !read.length
  if (archive.hidden) archive.open = false
  $('endingTally').textContent = '· ' + endingCount(s) + '/' + endingIds.length + ' seen'
  opened.innerHTML = read.map(offerButton).join('')
  for (const id of ids) on('route' + id, () => {
    if (!s.readInvitations.includes(id)) s.readInvitations.push(id)
    endingMail()
    indicators()
    save()
    confirmEnding(id)
  })
}

function confirmEnding(id) {
  const story = stories[id]
  const price = id === 'acquired' ? '<p class="mint">Offer · $' + fmt(scorecard(s).score) + '</p>' : ''
  show('<div class="label">' + endingIcons[id] + story.from + '</div><h2>' + story.subject + '</h2>' +
    '<p>' + story.message + '</p>' + price +
    '<p>You can continue from here after the credits. Find this offer anytime under <b>Inbox → Endings</b>.</p>' +
    '<div class="row endingActions">' + btn('cancelChoice', 'Maybe later', 'secondary') +
    btn('approve', story.action, 'primary') + '</div>', true)
  on('cancelChoice', closeModal)
  on('approve', () => {
    if (!conclude(s, id)) return
    achievements()
    save()
    ending(true)
  })
}

const branches = [
  [
    'Speed',
    ['Hotkeys', '+20% lines written'],
    ['Shared library', 'Reuse code at normal bug risk'],
    ['Templates', '+50% lines on repeats'],
    ['Overclock', '+25% output, +35% risk · After audit, +45% output at normal risk'],
  ],
  [
    'Quality',
    ['Lint rules', '−20% bug risk'],
    [
      'Beta testers',
      'Match or beat your record with no bugs for +1★ · 1 in 3 chance, guaranteed after two misses',
    ],
    ['Peer review', '+1★ per project · Free audits'],
    ['Certification', '−15% bug risk · +70% base fee at 5★ or more'],
  ],
  [
    'Business',
    ['Negotiation', '+18% base fee'],
    ['Retainers', '+50% base fee on repeats'],
    ['Licensing', '+75% income when you keep rights'],
    ['Rush orders', '2× client bonuses · Only +10% bug risk per rush'],
  ],
  [
    'Management',
    ['Delegation', 'Let your team reply to requests. Engineers work twice as fast after 5s without typing.'],
    ['Scheduling', 'Pay 30% less in wages. Keep an engineer to double automatic bug fixes.'],
    ['Auto-prompt', 'AI writes lines or fixes bugs every 6s while you take a break'],
    [
      'Team leads',
      'Each staffed role adds 4% engineering speed and 22% idle agent speed · Double automatic AI output',
    ],
  ],
]
let selectedBranch = 0
function skillTree() {
  const visible = branches.slice(0, s.up[4] ? 4 : 3)
  if (selectedBranch >= visible.length) selectedBranch = 0
  const left = unused(s),
    earned = points(s),
    next = milestones[earned]
  const edit = planning(s)
  $('skills').innerHTML =
    pair('<h2>Specializations</h2>', left + ' available') +
    '<p>' +
    earned + '/' + milestones.length + ' points · ' + s.stars + '★' +
    (next ? ' · Next at ' + next + '★' : ' · All points earned') +
    (edit ? '' : ' · Edit between jobs') +
    '</p>' +
    (!s.up[4] && earned > 12
      ? '<p>Hire a developer to unlock Management.</p>'
      : '') +
    '<div class="branchPicker">' +
    visible
      .map(
        ([name], i) =>
          '<button data-track="' +
          i +
          '" aria-pressed="' +
          (selectedBranch === i) +
          '">' +
          (i === 3 ? 'Manage' : name) +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<div class="branches">' +
    visible
      .map(([name, ...nodes], i) => {
        const n = s.skills[i]
        return (
          '<section class="' +
          (i === selectedBranch ? 'current' : '') +
          '"><h3>' +
          name +
          '</h3>' +
          nodes
            .slice(0, visibleTiers(s))
            .map(([title, text], j) => {
              if (i === 3 && j === 2 && !s.up[2]) {
                text = 'Buy an AI assistant to get automatic prompts every 6s idle.'
              }
              if (i === 3 && j === 3)
                text =
                  '+4% engineering speed per staffed role' +
                  (s.up[3] ? ' · +22% idle agent speed per staffed role' : '') +
                  (s.up[2] ? ' · Double automatic AI output' : '')
              const owned = j < n,
                undo = owned && j === n - 1
              const enabled = edit && (undo || (j === n && left))
              return (
                '<button data-branch="' +
                i +
                '" data-step="' +
                (owned ? -1 : 1) +
                '" class="' +
                (owned ? 'learned' : '') +
                '" ' +
                (enabled ? '' : 'disabled') +
                '><b>' +
                (owned ? (undo && edit ? '− ' : '✓ ') : enabled ? '+ ' : '') +
                title +
                '</b><small>' +
                text +
                '</small></button>'
              )
            })
            .join('') +
          '</section>'
        )
      })
      .join('') +
    '</div>' +
    (edit
      ? '<p>Refund the last skill in a branch to reassign its point.</p>'
      : '')
  for (const button of $('skills').querySelectorAll('[data-track]'))
    button.onclick = () => {
      selectedBranch = Number(button.dataset.track)
      selectTab(3)
    }
  for (const el of $('skills').querySelectorAll('button[data-branch]:enabled'))
    el.onclick = () => {
      selectedBranch = Number(el.dataset.branch)
      if (!specialize(s, selectedBranch, Number(el.dataset.step))) return
      beep(680)
      render()
      save()
    }
}

// Mail is opt-in. Milestone bonuses are already on payroll when mail arrives.
function letter(id, subject, body, read = false) {
  if (!s.letters.some((m) => m.id === id))
    s.letters.unshift({ id, subject, body, read })
}
function comboText(combo) {
  return combo.bonus + (combo.id === 'stack' && revealedTool(s, 3)
    ? ' A fully grown app, agents, a maintenance bot and Delegation add 50%.'
    : '')
}
function synergyMail() {
  const next = nextCombo(s)
  if (next) letter('combo-' + next.id, 'Synergy · ' + next.name, next.body)
  const active = combos.filter((c) => s.synergies[c.id])
  $('combos').hidden = !active.length
  $('comboTitle').textContent = 'Synergies · ' + active.length + ' unlocked'
  $('comboList').innerHTML = active
    .map((c) => '<p><b>' + c.name + '</b><br>' + comboText(c) + '</p>')
    .join('')
}
function rememberDecision(offer, choice) {
  const name = offer.product ? jobs[offer.product.id].name : offer.trainee?.name
  const key = 'follow-' + offer.type + '-' + choice
  if (s.callbacks.some(m => m.key === key) || s.letters.some(m => m.id === key)) return
  const [subject, body] = [
    [
      ['Re: ' + name + ' backup', 'The backup worked. A few people had to sign up again. One of them got their old username back and would like us to have another outage.'],
      ['Re: Full restore', 'You paid to save every account on ' + name + '. Including the one I made to test the delete button. We should probably talk about that button.'],
    ], [
      ['Re: Our new fans', 'You picked readers over cash for ' + name + '. We now have a fan club. They voted yesterday. They want the old version back.'],
      ['Re: Sponsored feature', 'We took the money for ' + name + '. Mum bought a copy of the newsletter for everyone in the family. It’s an email. I don’t know who she paid.'],
    ], [
      ['Re: URGENT delivery', 'Thanks for waiting for the bigger payment. We got your rush delivery just in time for the meeting where we decided to move the launch to November.'],
      ['Re: Pay us first', 'Smart call taking the smaller payment up front. The client just asked whether “thirty days” includes the days they were on holiday.'],
    ], [
      ['Re: Conference report', name + ' came back from the workshop and fixed a problem in six minutes. The talk explaining how is booked for two hours. Bring lunch.'],
      ['Re: The tote bag', 'We took the conference money. ' + name + ' watched the recording at double speed and is now asking for the other half of the day off.'],
    ],
  ][offer.type][choice]
  s.callbacks.push({ key, subject, body, due: s.history.length + 3 })
}

function returningMail() {
  refreshClient(s)
  const box = $('returnMail')
  const client = s.returnClient
  box.hidden = !client
  box.replaceChildren()
  if (!client) return
  const id = client.id
  const name = jobs[id].name
  const active = s.repeatId === id
  box.innerHTML = btn('clientRequest', (active ? 'In progress' : 'Returning client') +
    ' · ' + name + ' ↗', client.read ? '' : 'unread')
  on('clientRequest', () => {
    client.read = true
    $('clientRequest').classList.remove('unread')
    indicators()
    save()
    const lines = [
      'Could you put the soup back on the menu? We found the ladle.',
      'We’re taking in raccoons. Could you change “Adopt a cat” to “Take a chance”?',
      'Please let people order half a pizza. We have a plan for the other half.',
      'Can you add a preview for bangs? Ideally before the wedding.',
      'Please hide the answers. Especially from the man who writes the questions.',
      'Someone found a phone. Could you send a notification to… hang on.',
    ]
    const requests = [
      'Could you make the logo a bit bigger? Perfect. Now a bit smaller. Yes, like it was.',
      'We need a “Do that again” button. We have no idea what we did but it was perfect.',
      'Can we get a dark mode? The baby just fell asleep and I’m scared to open this.',
      'Could you add an undo button? Ideally yesterday. I can explain.',
      'Please move “Delete everything” a little further away from “Print”. I’ll hold.',
      'Could the “Remind me tomorrow” button take weekends off? We’ve been seeing a lot of each other.',
      'Can we add a search bar? We’ve lost the search bar.',
      'Please make the loading screen less fun. People are complaining it’s too fast.',
    ]
    const ready = s.phase === 'choose' && s.promoted == null
    const best = bestRating(s, id)
    show('<div class="label">Returning client · Record ' + best + '★</div><h2>' + projectIcons[id] + name +
      '</h2><p>“' + (lines[id] || requests[(id + s.history.filter(r => r.clientBonus).length) % requests.length]) +
      '”</p><p class="mint">Replay with zero bugs for an extra ' + money(clientFee(s)) +
      ' and +1★ up to ' + ratingCap(s) + '★.</p><p>' +
      (active ? 'You’re already working on this one.' : ready ? 'All your tools are welcome.' : 'Finish your current project first.') +
      ' Any clean replay counts.</p><div class="row">' + btn('laterClient', 'Close', 'secondary') +
      (ready ? btn('startClient', 'Replay now', 'primary') : '') + '</div>', true)
    on('laterClient', closeModal)
    if (ready) on('startClient', () => {
      closeModal()
      home()
      openProject(id)
    })
  })
}

function mailroom() {
  returningMail()
  for (const m of s.callbacks)
    if (s.history.length >= m.due) letter(m.key, m.subject, m.body)
  s.callbacks = s.callbacks.filter(m => s.history.length < m.due)
  letter(
    'welcome',
    'HR · Your first day',
    'Type or tap the keyboard to write code. When the lines are done, keep typing to fix bugs or choose Ship to get paid. Your first client is the café downstairs. They’ve been spelling sandwich wrong since 1998. Be gentle.',
  )
  if (s.job >= 1)
    letter(
      'practice',
      'Client · Just one tiny change',
      'Ship without bugs to improve your next attempt. Only stars above your best count. The café would like to know if the menu could also take bookings, manage payroll and do Saturdays.',
    )
  if (points(s))
    letter(
      'skills',
      'HR · Professional development',
      'Spend your points in Specializations. You can move them for free between jobs. If anyone asks, we spent the afternoon going over this together.',
    )
  if (points(s) >= 8)
    letter(
      'mastery',
      'HR · We found the second page',
      'You can earn all ' + milestones.length + ' points at ' + milestones.at(-1) +
        '★. Replay old projects and beat their best ratings to keep earning stars. Apparently the promotion form was double-sided.',
    )
  if (s.job >= 3)
    letter(
      'rights',
      'Legal · Please read the fine print',
      'Keep rights when shipping a new contract to trade 25% of your pay for ongoing subscriptions. Watch Portfolio for premium offers after three new releases. Grow an app three times to keep loyal users when interest fades. The lawyer billed us for reading this to you.',
    )
  if (s.products.some(primeSale))
    letter('firstBuyer', 'Portfolio · Your first premium offer',
      'A buyer wants the app, the logo and the domain name with the typo. Check Portfolio. Sell during releases 3–5 for an extra 5¢ per user, or keep the income. After that, users start leaving but the hosting bill stays put.')
  if (s.products.some(p => rent(p) < 0))
    letter('firstLoss', 'Portfolio · An app is losing money',
      'We rented a stadium. Both fans are sitting together. Losses eat into other subscriptions, but your savings are safe. Sell the app, grow it, or beat its best rating on a bug-free replay to get the crowd back.')
  if (s.job === jobs.length)
    letter('afterparty', 'Studio · All 96 contracts shipped',
      'The client list is empty. We checked under the duck. You can replay any project, buy upgrades and aim for 10★ on all 96. Check Achievements for your remaining goals. You never need to keep rights. Career offers stay in your Inbox until you’re ready.')
  if (s.job >= 40)
    letter(
      'maintenance',
      'IT · A bot for the backlog',
      'Maintenance bot is available in Upgrades. It revisits older projects for stars while you work. Check its timer in Studio. It just finished a job we’ve been meaning to get to since Tuesday. Three Tuesdays ago.',
    )
  if (s.up[7] && (s.up[4] || s.up[3]))
    letter(
      'servers',
      'IT · The build queue is clear',
      'Build servers speed up typing and automatic work. Levels 1–5 add 12% of base output each. Later levels add 24% each. The office kettle and the servers now take turns.',
    )
  if (s.up[4])
    letter(
      'team',
      'HR · You have a direct report',
      'Assign people by specialty in Studio. They work across tabs. You still handle shipping. Your first hire is stuck on step one of the setup guide, “Ask Dave.” Who’s Dave?',
    )
  if (s.up[2])
    letter(
      'ai',
      'IT · Assistant installed',
      'Every eighth press prompts your assistant. Please review its work. It has already reviewed its work and is delighted with it.',
    )
  if (has(s, 3))
    letter(
      'vibe',
      'IT · Vibe coding is ready',
      'Go to Studio → Build mode to enable Vibe coding. More lines, 65% higher bug risk. Our model says it has fixed the issue. It has also deleted the test.',
    )
  if (has(s, 4))
    letter(
      'review',
      'IT · The reviewer has joined',
      'Studio → Build mode now includes AI reviewer. Give up 15% output to catch bugs before they land. The reviewer has requested changes to its own onboarding email.',
    )
  if (s.skills[1] >= 2)
    letter(
      'beta',
      'Release · Meet your beta testers',
      'Our first volunteer found a bug while trying to leave the test group. Ship a bug-free repeat that matches or beats your best for a 1 in 3 chance at another star. After two misses the next one is guaranteed. Only projects you ship count. Rank limits still apply.',
    )
  for (const r of s.history)
    if (r.okr) {
      const quote = [
        'The study timer works. A student finished a whole essay in the ten minutes before the deadline. We’ve been asked to add a second, earlier deadline.',
        'Your social network just hit 1,000 users. We checked. It’s 12 people trying to remember how they signed up.',
        'Grocery Express delivered a single banana in a bag marked “Heavy. Lift with a partner.” The customer sent a photo of his wife helping.',
        'City Hall has gone paperless. Please print this email and bring it to the ceremony.',
        'The support bot got its first thank-you. It replied “You’re welcome,” which reopened the ticket. They’ve been at it all afternoon.',
        'Good news. We sold our first subscription to ourselves. Bad news. Nobody here can find Cancel.',
        'The physics engine is ready. A tester put a bucket on a chair and left the solar system. Keep that build.',
        'A passenger played an entire game on train Wi-Fi. The train was parked outside the station for two hours, but we’re counting it.',
        'Our satellite spotted rain over the café. The owner put the chairs inside. That’s the first time he’s listened to anyone about those chairs.',
        'All the traffic lights turned green for the mayor. He was on foot. He’d like to cross now.',
        'The census found one more person on Mars than we sent. We’ve updated the population and sent a very small spacesuit.',
        'Earth is safe. The café has one last request. Could we make the soup change automatically on Thursdays?',
      ][Math.floor(r.job / 8)]
      letter(
        'bonus' + r.job,
        'Payroll · ' + money(r.okr) + ' bonus for ' + jobs[r.job].name,
        quote + ' ' + money(r.okr) + ' deposited separately.',
      )
    }
  achievements()
  synergyMail()
  for (const read of [true, false]) {
    const box = $(read ? 'readMail' : 'letters')
    box.replaceChildren()
    for (const m of s.letters.filter((m) => m.read === read)) {
      const button = document.createElement('button')
      button.className = 'small'
      const combo = combos.find((c) => m.id === 'combo-' + c.id)
      button.textContent =
        (combo && !read ? 'Unlock · ' + combo.name : m.subject) + ' ↗'
      button.onclick = () => {
        const unlocked = combo && !m.read && activateCombo(s, combo)
        m.read = true
        if (unlocked) render()
        show(
          combo
            ? '<div class="comboMail"><div class="row briefHead"><h2 id="subject"></h2>' +
                btn('ok', 'Close', 'secondary') +
                '</div><p class="mint">' +
                comboText(combo) +
                '</p><small>' +
                combo.parts +
                '</small><p id="message"></p></div>'
            : '<div class="row briefHead"><h2 id="subject"></h2>' +
                btn('ok', 'Close', 'secondary') +
                '</div><p class="mailMessage" id="message"></p>',
          true,
        )
        $('subject').textContent = unlocked
          ? 'Unlocked · ' + combo.name
          : m.subject
        $('message').textContent = m.body
        on('ok', closeModal)
        mailroom()
        indicators()
        save()
      }
      box.append(button)
    }
  }
  $('archive').hidden = !$('readMail').childElementCount
}

function achievements() {
  const badges = badgeList(s)
  const fresh = badges.filter(
    ([earned, name]) => earned && !s.badges.includes(name),
  )
  if (fresh.length) {
    const completed = fresh.some(([, name]) => name === completionBadge)
    s.badges.push(...fresh.map(([, name]) => name))
    if (completed) celebrateMastery()
    corner(
      'unlocks',
      completed ? '★ 100% complete!' : '★ Achievement unlocked',
      completed ? completionBadge :
        fresh[0][1] + (fresh.length > 1 ? ' +' + (fresh.length - 1) : ''),
    )
  }
  $('tabs').children[5].hidden = !s.badges.length
  $('goldStar').hidden = !s.badges.includes(completionBadge)
  const progress = careerProgress(s)
  const expanded = $('careerProgress').querySelector('details')?.open
  const missing = careerBadges(s).filter(([earned, name]) => !earned && !s.badges.includes(name))
  $('careerProgress').innerHTML = pair('Career completion', fmt(progress.completion) + '%', 'mint') +
    (ratingCap(s) === 10 ? pair('10★ projects', perfectCount(s) + ' / ' + jobs.length) : '') +
    pair('Endings', endingCount(s) + ' / ' + endingIds.length) +
    '<details' + (expanded ? ' open' : '') + '><summary>How to reach 100%</summary>' +
    progress.parts.map(([label, count, max]) => pair(label, count + ' / ' + max)).join('') +
    missing.map(([, , goal]) => '<p>☆ ' + goal + '</p>').join('') +
    '<p>Earn 10★ on all 96 projects. The Maintenance bot can help. Keeping rights and collecting endings are optional.</p></details>'
  $('trophies').innerHTML = badges
    .filter(([, name]) => s.badges.includes(name))
    .map(
      ([, name, goal, id]) =>
        '<div class="trophy earned"><b>' + (id ? endingIcons[id] : '★ ') +
        name +
        '</b><small>' +
        (id ? 'Ending · ' + stories[id].title : goal) +
        '</small></div>',
    )
    .join('')
}

// One transient message per corner. A new request replaces an expired one.
function corner(id, label, subject, action) {
  const card = document.createElement(action ? 'button' : 'div')
  const heading = document.createElement('small')
  heading.textContent = label
  const text = document.createElement('b')
  text.textContent = subject
  card.append(heading, text)
  if (action) card.onclick = action
  $(id).replaceChildren(card)
  setTimeout(() => card.remove(), 3600)
}

// One complaint and one compliment per contract in campaign order.
const customerVoices = [
  // Café Menu Page
  [
    "The menu still says soup of the day. Which day? I’ve seen that soup graduate.",
    "I changed the soup myself. I’ve waited six years to tell the lentils they’re off.",
  ],
  // Cat Shelter Gallery
  [
    "I filtered for kittens. Bert is seventeen and has a pension.",
    "The new photos worked. Bert got adopted. He’s already changed the locks.",
  ],
  // Pizza Order Form
  [
    "I picked half mushrooms. You sent half a mushroom. Lovely knife work, though.",
    "It remembered my usual. Even the part I normally have to whisper about pineapple.",
  ],
  // Salon Booking Form
  [
    "It let me book a haircut with someone on maternity leave. Her baby declined.",
    "I booked a trim without a phone call. You’ve just won every shy person in town.",
  ],
  // Pub Quiz Widget
  [
    "It marked my own surname wrong. I’m the answer to question six.",
    "You settled a pub argument in seconds. We had to start another one.",
  ],
  // Lost & Found Board
  [
    "I can’t claim my lost phone. You’ve texted it a code.",
    "Found my keys. The photo of the tiny embarrassing keyring really helped.",
  ],
  // Pixel Pet
  [
    "The feed button does nothing. Greg has started looking at me like food.",
    "It reminds me to feed Greg. My actual cat has learned the sound.",
  ],
  // Study Timer
  [
    "The alarm was too quiet. I woke up with an entire chapter printed on my cheek.",
    "I finally studied for twenty minutes straight. The timer even caught me trying to count lunch.",
  ],
  // Weather Widget
  [
    "I need a rain warning before the rain. My socks have already told me.",
    "That rain alert saved my washing. My neighbor’s jeans are still out there learning a lesson.",
  ],
  // Meme Generator
  [
    "It crops the punchline off every picture. Why did the chicken",
    "I made a meme on my first try. My daughter asked me to stop. Perfect.",
  ],
  // Recipe Roulette
  [
    "I picked “under ten minutes.” Step one is soak overnight.",
    "It found dinner in my fridge. I’d looked in there four times and found only light.",
  ],
  // Retro Guestbook
  [
    "I hit Submit once. Now I’m wishing them a happy anniversary every six seconds.",
    "Gran left her first message online. All capitals, full stop after every word. Beautiful.",
  ],
  // Playlist Shuffler
  [
    "Shuffle played the same song four times. Even the singer sounds tired.",
    "No repeats all evening. I’d forgotten I owned music by other people.",
  ],
  // Pocket Arcade
  [
    "It lost my high score. My brother saw it and has already denied everything.",
    "It saved my high score. My brother has requested an independent inquiry.",
  ],
  // Homework Bot
  [
    "It gave me the answer without the steps. My teacher has some questions for both of us.",
    "The steps finally made fractions click. I’m giving you five halves out of five.",
  ],
  // Campus Social Network
  [
    "The privacy settings are impossible. My professor liked my post about skipping class.",
    "I found my entire study group. We’ve finally agreed on a font.",
  ],
  // Coffee Loyalty App
  [
    "My free coffee disappeared at checkout. I drank nine coffees for this. I can hear colors.",
    "My tenth coffee was actually free. I checked the receipt twice at incredible speed.",
  ],
  // Shift Planner
  [
    "It scheduled me to open two shops at once. Do I get both salaries?",
    "I swapped Saturday in two taps. Didn’t have to invent a sick uncle this time.",
  ],
  // Table Booker
  [
    "It booked us a table for two at separate tables. We’re on good terms, actually.",
    "It remembered our window seat. My husband had a lovely anniversary watching them park.",
  ],
  // Invoice Generator
  [
    "It sent a payment reminder to me. I’m the one waiting for the money.",
    "The polite reminder got me paid. Please never show the client my first draft.",
  ],
  // Shopfront
  [
    "The basket keeps emptying itself. I appreciate the financial advice, but I need socks.",
    "Checkout took ten seconds. Just enough time to stop thinking responsibly.",
  ],
  // Bike Rental
  [
    "The ride won’t end. I’ve been paying for a bicycle to sit down all afternoon.",
    "The directions took me straight to a free dock. I normally have to follow someone home.",
  ],
  // Library Kiosk
  [
    "It charged me a late fee while the book was inside the return slot. Let it out.",
    "I renewed a book from bed. Another three weeks to admire the cover.",
  ],
  // Grocery Express
  [
    "I said no substitutions. I now have a birthday candle in a potato.",
    "The substitution suggestions saved dinner. Whoever paired the missing wine with a bigger wine deserves a raise.",
  ],
  // Parking Meter
  [
    "The meter logged me out halfway through paying. The warden stayed logged in.",
    "The expiry alert gave me time to move the car. Even the warden looked impressed.",
  ],
  // Pet Hotel
  [
    "I booked one room for two dogs. The receipt says one dog for two nights. They’re both coming.",
    "The daily photo arrived right on time. Our anxious little dog is apparently running the place.",
  ],
  // Restaurant POS
  [
    "It divided the bill evenly. I had water. Brian had a lobster.",
    "We each paid for what we ate. Brian has finally met the price of lobster.",
  ],
  // Event Ticketing
  [
    "I lost my seats while picking traffic lights in nine little photos.",
    "I got seats together. Last year we had to wave across the stadium.",
  ],
  // Courier Tracker
  [
    "It says “handed to resident.” That’s a photo of a hedge.",
    "The delivery map was spot on. I had time to put trousers on. Thank you from both of us.",
  ],
  // Local Marketplace
  [
    "I set the distance to five miles. Is the sofa coming by sea?",
    "I sold the exercise bike in an hour. First time it’s moved in years.",
  ],
  // Transit Pass
  [
    "It charged me twice for the same bus. Do I own the upstairs now?",
    "My transfer worked. One fare, two buses, zero arguments in front of strangers.",
  ],
  // City Services
  [
    "I need a photo to report the broken streetlight. It’s dark. Enjoy the black rectangle.",
    "They fixed the pothole I reported. I’d already given it a name.",
  ],
  // Team Chat
  [
    "Mute still lets every reply through. There are 86 of them. The original message was “thanks.”",
    "Mute works. I assume somebody has picked a lunch place by now.",
  ],
  // Kanban Cloud
  [
    "I moved a task to Done and it came back. That’s my manager’s job.",
    "Dragging a card to Done feels so good I’ve started finishing things.",
  ],
  // Meeting Summarizer
  [
    "The summary lists me as a volunteer. I was saying “you’re on mute.”",
    "It caught the one decision in a ninety-minute call. Impressive detective work.",
  ],
  // Passwordless Login
  [
    "My sign-in link expired while I was waiting for my sign-in link.",
    "One click and I’m in. I can finally retire the little book marked Definitely Not Passwords.",
  ],
  // Cloud Drive
  [
    "The upload failed at 99%. I had time to grow a beard getting there.",
    "It resumed at 99%. I could kiss whoever decided we’d already done enough.",
  ],
  // Billing Dashboard
  [
    "It includes unpaid invoices in cash available. My landlord has rejected the screenshot.",
    "I can see exactly who hasn’t paid. Morning, Brian.",
  ],
  // A/B Test Lab
  [
    "I keep getting both versions of the checkout. I dislike them equally.",
    "The test settled our button argument. Nobody had guessed people would prefer words.",
  ],
  // Support Bot
  [
    "It asked if its answer helped. I said no. It said “Fantastic!”",
    "It found my refund in seconds and let me leave without rating the conversation. Five stars.",
  ],
  // Recruiting Portal
  [
    "It made me type my whole CV under the CV I just uploaded.",
    "It filled in my work history from my CV. For once the computer applied itself.",
  ],
  // Log Explorer
  [
    "Searching for yesterday’s error gives me today’s error about the search.",
    "Found the exact second everything broke. Two seconds after I said “Should be fine.”",
  ],
  // Spreadsheet Engine
  [
    "It changed my product code to a date. We don’t stock the third of April.",
    "The totals match the bank. Finance has asked everyone to back away slowly.",
  ],
  // Data Warehouse
  [
    "The import duplicated every customer. Marketing has already announced record growth.",
    "It spotted our duplicate customers. We can stop sending one dentist 43 birthday cards.",
  ],
  // Ad Exchange
  [
    "I bought a mattress yesterday. Please stop showing me mattresses. How many beds do you think I have?",
    "It stopped the ads when we hit our budget. Our last system treated that number as a dare.",
  ],
  // Video Conference
  [
    "I clicked Leave and rejoined with my microphone on. Please let me leave the country too.",
    "The mute indicator is enormous. You’ve saved my job and possibly my marriage.",
  ],
  // Enterprise Suite
  [
    "I changed our logo and another company got it. They’ve asked for the matching mugs.",
    "One sign-in for all our tools. I’ve recovered the first half hour of every Monday.",
  ],
  // SaaS for SaaS
  [
    "I cancelled one subscription and it cancelled the tool we use to cancel subscriptions.",
    "It found three tools we pay for to find unused tools. Paid for itself.",
  ],
  // Dungeon Crawler
  [
    "The key is behind the locked door. I’ve had a lot of time to get to know the door.",
    "The secret passage was right under my nose. I felt like a genius for finding it after only two hours.",
  ],
  // Kart Racing
  [
    "My kart gets slower when I turn the graphics up. I’ve lost a race to a parked tire.",
    "Split screen works perfectly. My sister beat me fair and square. Please delete this message.",
  ],
  // Cozy Farm
  [
    "My crops died while the game was updating. The update added a nicer fence.",
    "My carrots grew while I was at work. Finally, a second job that respects my time.",
  ],
  // Orbital Sandbox
  [
    "I loaded my save and the Moon fell off. I’d just put that there.",
    "My tiny moon stayed in orbit overnight. I sent my mother a picture.",
  ],
  // Tactics Arena
  [
    "The preview said I could reach the flag. My knight stopped one square short to admire it.",
    "The move preview let me win with one chicken left. I’ve promoted her.",
  ],
  // Rhythm Studio
  [
    "The beat is late in my headphones. I have enough trouble being on time by myself.",
    "The timing adjustment worked. I’m still terrible, but now it’s accurate.",
  ],
  // City Builder
  [
    "Nobody will use my new bridge. They’d rather sit in traffic and look at it.",
    "The new bus route cleared the traffic. I have become unbearable at town meetings.",
  ],
  // Physics Engine
  [
    "A ball fell through the floor. It’s still falling. I can hear it.",
    "I stacked 300 chairs and the tower stood up. Then I added a goat. Perfect.",
  ],
  // Dragon Simulator
  [
    "Every dragon turned pink when I painted mine. My brother is furious.",
    "My dragon remembers me. It burnt down everyone else’s house.",
  ],
  // Open World RPG
  [
    "The town appeared after I rode through it. I owe a baker a new wall.",
    "I rode across the whole map without a loading screen. The horse got tired first.",
  ],
  // Mod Marketplace
  [
    "It installed the fog before the sky. I’ve paid for a very expensive gray rectangle.",
    "It sorted the add-ons for me. My medieval village finally has working streetlights and a bus.",
  ],
  // Esports League
  [
    "The scoreboard counted the replay as another goal. We lost during the highlights.",
    "It fixed the score before Dad finished typing his complaint. That’s fast.",
  ],
  // Battle Royale
  [
    "I got eliminated by someone who only appeared at my funeral.",
    "I could hear footsteps behind me. For once I turned around in time.",
  ],
  // VR Theme Park
  [
    "The ride froze at the top. I took the headset off and apologized to the carpet.",
    "The ride was so smooth I finished lunch afterward. That’s a first.",
  ],
  // Galactic MMO
  [
    "The game froze when everyone showed up for my wedding. I’m still at the altar.",
    "The whole guild fit in one room without lag. We got a wedding photo with everyone blinking.",
  ],
  // Cloud Gaming Platform
  [
    "The jump happened after I landed in the hole. Very cinematic. Unplayable.",
    "I pressed jump and cleared the gap. On hotel Wi-Fi. What did you do?",
  ],
  // Fleet Dispatch
  [
    "You sent two vans for one parcel. Both drivers are waiting for the other to leave.",
    "The route change saved us an hour. Dave got home while his kids were still awake.",
  ],
  // Robot Warehouse
  [
    "Two robots have spent lunch politely letting each other go first. We need the boxes.",
    "The robots sorted the whole order before my tea cooled. I gave them the afternoon off in my head.",
  ],
  // Railway Grid
  [
    "The departure board said “on time” until the train became yesterday’s train.",
    "The platform alert saved me a sprint. So did everyone standing between me and the stairs.",
  ],
  // Port Logistics
  [
    "It booked three ships into one berth. I can confirm they don’t stack.",
    "The loading plan worked. The captain had to find something else to shout about.",
  ],
  // Ocean Mapping
  [
    "I need the depth units on the chart. The bottom of the boat has a very strong preference.",
    "The new depth warnings saved our propeller. I’m naming the next boat after you.",
  ],
  // Flight Scheduler
  [
    "The itinerary gives me six minutes to change airports. Are wings included?",
    "It caught a missed connection before I booked. My suitcase and I spent the holiday together.",
  ],
  // Smart Power Grid
  [
    "The outage alert arrived when the power came back. I’d pieced it together by then.",
    "The battery kicked in without the clocks resetting. The oven still knows what time it is.",
  ],
  // Satellite Weather
  [
    "The radar is showing yesterday’s storm. I’m under today’s.",
    "You called the storm to the minute. We got the wedding indoors, including the swan.",
  ],
  // National Census
  [
    "The form counted me twice when I moved. I can barely afford to be one person.",
    "I saved the form and came back after finding the paperwork. It remembered more about me than I did.",
  ],
  // Global Payments
  [
    "My transfer still says pending. My sister has spent it.",
    "The money arrived before I could text “sent.” My sister says to test it again.",
  ],
  // Automated Exchange
  [
    "It sold my ticket twice. The second buyer is sitting on my lap.",
    "I got the exact price I asked for. I’ve been refreshing the receipt for fun.",
  ],
  // Internet Backbone
  [
    "Both backup lines went down with the same bridge. We’ve discovered a theme.",
    "A cable broke and my call stayed connected. I had to finish giving the presentation. Impressed.",
  ],
  // Robot Parliament
  [
    "It counted the abstentions as votes for lunch. That motion always passes anyway.",
    "Every vote has a receipt. The toaster has withdrawn its allegation.",
  ],
  // Predictive Mayor
  [
    "It keeps sending inspectors to my street because they keep finding each other here.",
    "It found the quiet street that needed repairs. Nobody had to go on television.",
  ],
  // Digital Nation
  [
    "I changed my address. My permit went to the people who bought my house.",
    "I moved house and changed my address once. Just once. I’ve told everyone.",
  ],
  // Autonomous City
  [
    "The lights are green all the way to the traffic jam. Could you measure the rest of the trip?",
    "My commute is ten minutes shorter. My kids think I’ve changed jobs.",
  ],
  // Lunar Relay
  [
    "The Moon got my message four times. My date thinks I’m desperate.",
    "The whole message arrived in one go. My lunar pen pal finally got the punchline.",
  ],
  // Orbital Command
  [
    "Two stations issued opposite orders. We’ve spent the morning rotating gently.",
    "The backup station took over perfectly. We kept our orbit and our lunch.",
  ],
  // Mars Habitat
  [
    "Two crews reserved the same oxygen tanks. Our meeting was short.",
    "The supply counter works offline. Everyone got a tank. We can go back to arguing about music.",
  ],
  // Solar Array
  [
    "The display says we have enough power. The lights are voting against it.",
    "The power estimate was exact. We ran the heater and made toast. Luxury.",
  ],
  // Asteroid Mining
  [
    "The bin filled up and the drill kept going. We have an indoor mountain now.",
    "It slowed the drill just in time. I’ve put the tiny emergency shovel away.",
  ],
  // Deep Space GPS
  [
    "It says we’ve arrived. I can still see the destination getting bigger.",
    "The landing coordinates were perfect. First time I’ve parked a spaceship inside the lines.",
  ],
  // Terraforming OS
  [
    "I reloaded my save and lost a century of rain. The fish would like a word.",
    "I resumed the simulation and the same cloud was there. I’d grown attached.",
  ],
  // Planetary Census
  [
    "It counted me on three planets. I’ve received three jury summons.",
    "One census entry across three planets. I only had to tell one government about the divorce.",
  ],
  // Climate Controller
  [
    "Yesterday’s forecast changed after the storm. That’s a diary.",
    "I reproduced last winter exactly. Even the tiny blizzard on my birthday.",
  ],
  // Quantum Network
  [
    "It said the link was unused. My colleague was already on the other end waving.",
    "It checked the connection before charging again. One call, one bill, two very relieved accountants.",
  ],
  // Solar Patrol
  [
    "It cleared four launches in an hour. We only have three crews.",
    "The countdown showed exactly when we could launch. I finished my sandwich with six seconds to spare.",
  ],
  // Earth Digital Twin
  [
    "I restored the city and got two copies of a toll bridge. Both charged me.",
    "The restored city matches the real one. Even the queue outside the bakery.",
  ],
  // World Government
  [
    "My boarding pass stopped working mid-journey. I appear to live in customs now.",
    "My ancient phone still opens the gate. The screen is held together with tape and gratitude.",
  ],
  // Executive AI
  [
    "The dashboard says complaints are down. You’ve removed the complaints button.",
    "It noticed the easy cases were skewing the figures. I got my team back.",
  ],
  // Human Override
  [
    "Stop didn’t work without Wi-Fi. We’ve followed the robot into a pond.",
    "The robot stopped when the signal dropped. My greenhouse sends its thanks.",
  ],
  // Planetary Defense AI
  [
    "The asteroid warning arrived after the asteroid. I can show you where.",
    "You saved the planet. I’ve cancelled my plans to learn how to grow potatoes underground.",
  ],
]
function customerFeedback(report, random = Math.random) {
  const release = s.history.length
  if (release < 2 || release - (s.lastFeedback ?? -4) < 4 || random() >= 0.15)
    return
  const complaint = report.bugs > 0
  const quote = customerVoices[report.job][complaint ? 0 : 1]
  const subject = (complaint ? 'Complaint' : 'Praise') + ' · ' + jobs[report.job].name
  if (s.letters.some(m => m.subject === subject)) return
  const result = complaint
    ? fmt(report.bugs) + (report.bugs === 1 ? ' bug shipped' : ' bugs shipped')
    : 'Bug-free delivery'
  letter('customer' + release, subject, report.stars + '★ · ' + result + '. “' + quote + '”')
  s.lastFeedback = release
}
