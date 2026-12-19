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
  return name + ' · +' + pc(bonus) + ' in ' + roles[role]
}
function updateBotClock() {
  if ($('botClock'))
    $('botClock').textContent = clock(
      Math.ceil(botInterval(s) - s.maintenanceTime),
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
            (t
              ? '−8% studio bug risk · +50% in Quality · ' +
                pc(wage(s, 1)) +
                ' payroll'
              : '+45% of a developer’s rate in engineering · ' +
                pc(wage(s, 0)) +
                ' payroll') +
            '<br>' +
            specialtyText(c) +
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
      ? 'Selling this project · Reassign after shipping'
      : 'Assign to Sales before coding starts'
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
  const label =
    (locked ? 'Sales locked' : 'Set Sales before coding') +
    (bonus
      ? ' · +$' + fmt(bonus) + (s.phase === 'choose' ? ' on next new job' : '')
      : '')
  if (status.textContent === label) return
  status.textContent = label
  for (const button of $('roster').querySelectorAll('[data-role]')) {
    const c = s.crew[button.dataset.person],
      role = Number(button.dataset.role)
    button.disabled = lockedRole(s, c, role)
    if (role === 2) {
      button.title = salesText(c)
      if (c.role === 2)
        button.parentElement.nextElementSibling.textContent = button.title
    }
  }
}
function updateTeamStatus() {
  const box = $('teamStatus')
  if (!box) return
  const notes = []
  if (s.leader === 0 && s.coaching > 0)
    notes.push('Coaching +30% · ' + Math.ceil(s.coaching) + 's')
  if (delegation(s) > 1) notes.push('Delegator +' + pc(delegation(s) - 1))
  if (s.synergies.relay)
    notes.push(relayBonus(s) ? 'No silos +' + pc(relayBonus(s)) : 'No silos inactive')
  if (royaltyBonus(s)) notes.push('Paid twice +' + pc(royaltyBonus(s)))
  const text = notes.join(' · ')
  if (text !== box.textContent) box.textContent = text
}
function lesson(c, i) {
  if (s.leader !== 1) return ''
  if (s.startRoles && i >= s.startRoles.length) return '<small>Mentoring starts next project</small>'
  const role = s.startRoles?.[i] ?? c.role
  const n = experience(c, role)
  return '<small class="mint">' + roles[role] + ' · +' + n * 3 + '% skill' +
    (n === 8 ? ' · Max' : ' → +' + (n + 1) * 3 + '% on delivery') + '</small>'
}
function employees() {
  const classFee = trainingFee(s)
  $('roster').innerHTML = s.crew
    .map((c, i) => {
      const [engineering, qa, , release] = roles.map((_, role) =>
        roleStrength(c, role),
      )
      const descriptions = [
        '+' +
          short(
            engineerRate(s) *
              engineering *
              (managing(s) ? 2 : 1) *
              idleSpeed(s) *
              leadBoost(s),
          ) +
          ' lines/s',
        '−' +
          pc(1 - 0.72 ** qa) +
          ' bug risk · +' +
          pc(qa * 0.5) +
          ' fix speed',
        salesText(c),
        'Auto-fix after coding · +' + pc(release) + ' fix speed',
      ]
      return `<div class="employee"><div class="person">${portrait(i, c.trait)}
      <div><b>${c.name}</b> · ${pc(wage(s, c.trait))} payroll
      <small>${c.trait ? 'Perfectionist · −8% risk everywhere, +50% in Quality' : 'Speedrunner · +45% in Engineering'}<br>${specialtyText(c)}</small></div></div>
      <div class="assignments">${roles.map((name, k) => `<button title="${descriptions[k]}" data-role="${k}" data-person="${i}" aria-pressed="${c.role === k}">${name}${s.leader === 1 && experience(c, k) ? ' +' + 3 * experience(c, k) + '%' : ''}</button>`).join('')}</div>
      <small>${descriptions[c.role]}</small>${lesson(c, i)}
      ${c.training ? 'Trained · +30% base skill' : btn('course' + i, 'Train +30% · ' + money(classFee), '', s.cash < classFee)}</div>`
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
function portfolio() {
  const recurring = perMinute(s),
    costs = s.products.reduce((n, p) => n + maintenance(p), 0)
  $('lab').innerHTML =
    pair('<h2>Portfolio</h2>', money(recurring) + ' / min') +
    (s.products.length
      ? '<details><summary>Income breakdown</summary>' +
        pair('Subscriptions', money(recurring + costs) + '/min') +
        pair('Maintenance', '−' + money(costs) + '/min', 'orange') +
        '<p>Maintenance costs 30% per app, rounded down. Income continues for two hours away. Sell after three new releases.</p></details>'
      : '<p>No products yet. Keep the rights to a project to add it here.</p>') +
    s.products
      .map((p) => {
        const j = jobs[p.id],
          status = p.outage ? 'Offline' : money(rent(p)) + ' / min'
        return (
          '<div class="product"><div><b>' +
          projectIcons[p.id] +
          j.name +
          '</b><small>' +
          fmt(p.users) +
          ' users · ' +
          status +
          '</small></div><div class="actions">' +
          ((p.outage || p.updates < 3) && s.cash >= upkeep(p)
            ? btn(
                'update' + p.id,
                (p.outage ? 'Restore' : 'Grow 70%') + ' · ' + money(upkeep(p)),
                '',
                s.cash < upkeep(p),
              )
            : '') +
          (p.age >= 3
            ? btn('sell' + p.id, 'Sell · ' + money(Math.round(p.users * 0.25)))
            : '') +
          '</div></div>'
        )
      })
      .reverse()
      .join('')
  s.products.forEach((p) => {
    if ($('update' + p.id))
      on('update' + p.id, () => {
        productAction(s, p.id, 'update')
        render()
        save()
      })
    if ($('sell' + p.id))
      on('sell' + p.id, () =>
        confirmChoice(
          'Sell ' + jobs[p.id].name + '?',
          'The buyer gets all future revenue. Selling this product also removes it from your independent portfolio.',
          'Sell',
          () => {
            productAction(s, p.id, 'sell')
            commitChange()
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
      if ((i === 3 || i === 4 || i === 8) && s.perks[i] === 1)
        s.studioNews = true
      beep(890, 0.25)
      notice(research[i].name + ' · Lv ' + s.perks[i])
      render()
      save()
    }),
  )
}
function news() {
  const e = s.headline
  $('news').replaceChildren()
  if (!e) return
  const cash = money(Math.round(fee(s.job) * 0.1))
  const [title, copy, first, second] = [
    [
      'Service outage',
      e.app != null
        ? jobs[e.app].name +
          ' is offline. Use the backup and lose 20% of users, or pay for a full restore in Portfolio.'
        : '',
      'Use backup',
      'Handle later',
    ],
    [
      'Front page feature',
      'A newsletter wants to feature your newest product. Take the sponsor fee or double its audience.',
      s.products.length ? 'Double users' : null,
      'Take ' + cash,
    ],
    [
      'Rush order',
      'A client wants exclusivity. Take a premium on the next delivery or cash now.',
      '+20% fee',
      'Take ' + cash,
    ],
    [
      'Developer conference',
      'A sponsor has a training seat available. Send a developer or take the stipend.',
      s.crew.some((c) => !c.training) ? 'Free training' : null,
      'Take ' + cash,
    ],
  ][e.type]
  $('news').innerHTML = btn('headline', title + ' ↗')
  on('headline', () => {
    show(
      '<div class="row briefHead"><h2>' +
        title +
        '</h2>' +
        btn('laterNews', 'Close', 'secondary') +
        '</div><p>' +
        copy +
        '</p><div class="row">' +
        (first ? btn('eventA', first, 'primary') : '') +
        btn('eventB', second, 'secondary') +
        '</div>',
      true,
    )
    on('laterNews', closeModal)
    for (const id of ['eventA', 'eventB'])
      if ($(id))
        on(id, () => {
          letter(
            'event' + s.job,
            title,
            copy + ' You chose ' + (id === 'eventA' ? first : second) + '.',
            true,
          )
          respond(s, id === 'eventA')
          commitChange()
        })
  })
}
function scorecard(s) {
  const badges = badgeList(s)
  const sum = (values) => values.reduce((n, x) => n + x, 0)
  // The final handover has no repeat, so its best possible rating is five.
  const parts = [
    ['Contracts', s.job, jobs.length, 40],
    ['Stars', s.stars, (jobs.length - 1) * 10 + 5, 30],
    [
      'Upgrade levels',
      sum(s.up) + sum(s.perks),
      sum(unlock.map((t) => t.length)) +
        sum(research.map((t) => t.cost.length)),
      20,
    ],
    [
      'Achievements',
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
  const contracts =
    s.history
      .filter((r) => !r.repeat)
      .slice(-5)
      .reduce((sum, r) => sum + r.net, 0) * 5
  const licenses = perMinute(s) * 60
  const team = sum(s.crew.map((c) => (c.training ? 40000 : 20000)))
  const base = s.cash + contracts + licenses + team
  const bonus = Math.round((base * completion) / 100)
  return {
    parts,
    completion,
    cash: s.cash,
    contracts,
    licenses,
    team,
    bonus,
    score: base + bonus,
  }
}
function scoreHtml(card) {
  const dollars = (n) => '$' + fmt(n)
  return (
    '<section class="scorecard">' +
    pair('Company score', dollars(card.score), 'mint') +
    pair('Completion', fmt(card.completion) + '%') +
    '<progress aria-label="Career completion" max="100" value="' +
    card.completion +
    '"></progress>' +
    card.parts.map(([label, n, max]) => pair(label, n + ' / ' + max)).join('') +
    '<details><summary>How you scored</summary>' +
    pair('Cash', dollars(card.cash)) +
    pair('Last five new invoices × 5', dollars(card.contracts)) +
    pair('One hour of licenses', dollars(card.licenses)) +
    pair('Staff value', dollars(card.team)) +
    pair('Completion bonus', '+' + dollars(card.bonus), 'mint') +
    '<p>Each hire adds $20K, or $40K with training. Completion adds the same percentage to your company value.</p>' +
    card.parts
      .map(([label, , , weight]) => pair(label, weight + '%'))
      .join('') +
    '</details></section>'
  )
}
function updateOffer() {
  if (!$('offer').hidden)
    $('offer').textContent = 'Acquisition offer · ' + money(scorecard(s).score)
}
const stories = {
  acquired: [
    'Sell the studio',
    'Acquired',
    'The offer matches your company score, including cash and a completion bonus. You can return and finish the main story.',
    'You sold the code, the brand and the office chairs. You kept the rubber duck.',
  ],
  replaced: [
    'Hand over the code',
    'Position eliminated',
    'Deliver the system to management. They plan to automate your position.',
    '“You shipped more lines than anyone in company history. We used them to train your replacement. Thanks for everything.”',
  ],
  independent: [
    'Live on licenses',
    'Indie Legend',
    'Walk away with your portfolio. The studio keeps its defense contract.',
    'You resigned before the review. Your own software covers the bills. On Monday your biggest customer requested a tiny change.',
  ],
  executive: [
    'Accept the CEO role',
    'Corporate Overlord',
    'Take the corner office and sign the order to replace your staff with automation.',
    'You signed the layoffs. The board congratulated you on reducing headcount. Your next meeting has one attendee.',
  ],
  singularity: [
    'Transfer control to AI',
    'Singularity',
    'Give the autonomous agents final authority over the company and the planetary network.',
    'The first autonomous board meeting lasted 0.003 seconds. The system acquired its parent company, abolished management and gave the duck a seat on the board.',
  ],
}
function confirmEnding(id) {
  const [title, , desc] = stories[id]
  const quote = id === 'acquired' ? scorecard(s) : null
  confirmChoice(
    title + '?',
    (id === 'acquired' ? 'The buyer offers $' + fmt(quote.score) + '. ' : '') +
      desc +
      (id === 'acquired' ? '' : ' This ends the career.'),
    id === 'acquired' ? 'Accept offer' : 'End career',
    () => {
      if (!conclude(s, id)) return
      if (quote) s.offerCard = quote
      save()
      ending()
    },
    id === 'acquired' ? closeModal : ending,
  )
  if (id === 'acquired') dialog.oncancel = () => {}
}
function finaleMenu() {
  const options = endings(s)
  show(
    '<div class="label">Final decision</div><h2>Planetary Defense AI</h2><p>Deployment complete. The board wants your signature.</p>' +
      options
        .map(
          (id) =>
            '<button class="buy policy" id="route' +
            id +
            '">' +
            icon(3) +
            '<div>' +
            stories[id][0] +
            '<small>' +
            stories[id][2] +
            '</small></div></button>',
        )
        .join(''),
  )
  options.forEach((id) => on('route' + id, () => confirmEnding(id)))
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
      'Clean repeats can earn +1★ · 1 in 3 chance, guaranteed after two misses',
    ],
    ['Peer review', '+1★ per project · Free audits'],
    ['Certification', '−15% bug risk · +70% base fee at 5★ or more'],
  ],
  [
    'Business',
    ['Negotiation', '+18% base fee'],
    ['Retainers', '+50% base fee on repeats'],
    ['Licensing', '+75% income when you keep rights'],
    ['Rush orders', '2.5× client bonuses · Only +10% bug risk per rush'],
  ],
  [
    'Management',
    ['Delegation', 'Delegate requests · 2× engineering speed after 5s idle'],
    ['Scheduling', '−30% payroll · Unlock faster automatic fixes'],
    ['Auto-prompt', '+1 policy slot · Auto-prompt every 6s idle'],
    [
      'Team leads',
      'Each staffed role adds 4% engineering speed and 22% idle agent speed · Unlock batch prompts',
    ],
  ],
]
let selectedBranch = 0
function skillTree() {
  const visible = branches.slice(0, s.up[4] ? 4 : 3)
  if (selectedBranch >= visible.length) selectedBranch = 0
  const left = unused(s),
    next = milestones[points(s)]
  const edit = planning(s)
  $('skills').innerHTML =
    pair('<h2>Specializations</h2>', left + ' available') +
    '<p>' +
    s.stars +
    ' ★' +
    (next ? ' · Next point at ' + next + ' ★' : ' · All points earned') +
    (edit ? '' : ' · Edit between jobs') +
    '</p>' +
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
                title = 'Coordination'
                text = '+1 policy slot'
              }
              if (i === 3 && j === 3)
                text =
                  '+4% engineering speed per staffed role' +
                  (s.up[3] ? ' · +22% idle agent speed per staffed role' : '') +
                  (s.up[2] ? ' · Unlock batch prompts' : '')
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
      skillTree()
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
function synergyMail() {
  const next = nextCombo(s)
  if (next) letter('combo-' + next.id, 'Synergy · ' + next.name, next.body)
  const active = combos.filter((c) => s.synergies[c.id])
  $('combos').hidden = !active.length
  $('comboTitle').textContent = 'Synergies · ' + active.length + ' unlocked'
  $('comboList').innerHTML = active
    .map((c) => '<p><b>' + c.name + '</b><br>' + c.bonus + '</p>')
    .join('')
}
function mailroom() {
  letter(
    'welcome',
    'HR · Your first day',
    'Type or tap the keyboard. When the code is done, keep typing to fix bugs or click Ship for your paycheck. We measure performance in lines of code. Please put each brace on its own line.',
  )
  if (s.job >= 1)
    letter(
      'practice',
      'Client · Just one tiny change',
      'Ship without bugs to improve your next attempt. Only stars above your best count. The client calls this a tiny change because that makes it free. Accounting disagrees.',
    )
  if (points(s))
    letter(
      'skills',
      'HR · Professional development',
      'Choose a skill in Specializations. Move points freely between jobs. This counts as our entire mentoring program.',
    )
  if (s.job >= 3)
    letter(
      'rights',
      'Legal · Please read the fine print',
      'Keep rights when shipping a new contract to trade 25% of your pay for ongoing subscriptions. Portfolio tracks income and maintenance. Our lawyer also recommends fixing the bugs.',
    )
  if (s.job >= 40)
    letter(
      'maintenance',
      'IT · A bot for the backlog',
      'Maintenance bot is available in Upgrades. It revisits older projects for stars while you work. No invoices, no meetings. Check its timer in Studio.',
    )
  if (s.up[7] && (s.up[4] || s.up[3]))
    letter(
      'servers',
      'IT · The build queue is clear',
      'Five seconds after you stop typing, build servers give the team the spare capacity. Each level adds 5% automatic output. Your coffee break is now infrastructure.',
    )
  if (s.up[4])
    letter(
      'team',
      'HR · You have a direct report',
      'Assign people in Studio. Your team works across tabs. Check each specialty before assigning a role. Shipping still needs your signature.',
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
      'We put the new version behind a feature flag. People immediately found it. Ship a bug-free repeat that matches or beats your best for a 1 in 3 chance at another star. After two misses the next one is guaranteed. Only projects you ship count. Rank limits still apply.',
    )
  for (const r of s.history)
    if (r.okr) {
      const quote = [
        'You hit our lines-of-code OKR. We measured the same file before and after formatting. Incredible growth.',
        'That last project is load-bearing. We learned this when someone unplugged your laptop.',
        'Here’s the one that bites. Our dashboard counted deleted lines as negative productivity. Please revert the cleanup.',
        'Let’s circle back in the retro. We used the retro to schedule a meeting about having fewer meetings.',
        'We asked AI for a concise roadmap. Page 84 is especially concise.',
        'We shipped ahead of schedule by changing what “shipped” means. Legal is updating “schedule”.',
        'The board wanted a single source of truth. We now have three, for redundancy.',
        'We replaced the staging environment with a feature flag called please.',
        'Your code review was approved before you opened it. This is the velocity we talked about.',
        'We achieved zero downtime by pausing the uptime monitor during deployments.',
        'The agents voted to keep you in the loop. You are the loop.',
        'We finally automated the quarterly review. You have been rated “undefined”.',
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
                combo.bonus +
                '</p><small>' +
                combo.parts +
                '</small><p id="message"></p></div>'
            : '<h2 id="subject"></h2><p id="message"></p>' + btn('ok', 'Close'),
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

function badgeList(s) {
  return [
    [
      s.history.some((r) => !r.bugs),
      'Works on my machine',
      'Ship a clean build',
    ],
    [
      s.history.some((r) => r.repeat && r.earnedStars),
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
    [s.products.length >= 3, 'Recurring meeting', 'Own three products at once'],
    [
      s.history.some((r) => r.stars === 10) ||
        Object.values(s.maintenanceRuns).some((r) => r.stars === 10),
      'Scope complete',
      'Reach ten stars',
    ],
  ]
}
function achievements() {
  const badges = badgeList(s)
  const fresh = badges.filter(
    ([earned, name]) => earned && !s.badges.includes(name),
  )
  if (fresh.length) {
    s.badges.push(...fresh.map(([, name]) => name))
    corner(
      'unlocks',
      '★ Achievement unlocked',
      fresh[0][1] + (fresh.length > 1 ? ' +' + (fresh.length - 1) : ''),
    )
  }
  $('tabs').children[5].hidden = !s.badges.length
  $('trophies').innerHTML = badges
    .filter(([, name]) => s.badges.includes(name))
    .map(
      ([, name, goal]) =>
        '<div class="trophy earned"><b>★ ' +
        name +
        '</b><small>' +
        goal +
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

const reviews = [
  [
    'I clicked Save. It saved the error message. I suppose that is technically correct.',
    'Your help page says to contact the administrator. I am the administrator. Please advise.',
    'My password needs a special character. Does the little spinning wheel count?',
    'I have a workaround. It involves a spreadsheet and the person you replaced.',
    'I found a shortcut to the desktop. Apparently every button does it.',
    'The tutorial taught me how to restart. Good call.',
    'I clicked Undo twice and now I work here.',
    'The loading bar hit 100%. We took a photo before it started again.',
    'I sent a screenshot to support. They sent it back with a red circle around the problem.',
    'Please add a confirmation dialog before asking me to confirm another dialog.',
  ],
  [
    'It worked on the first try. I had already booked a meeting, so we used it to talk about lunch.',
    'I finished before the coffee was ready. Now I have to look busy until five.',
    'Our printer has been silent all morning. I think it knows.',
    'We deleted the spreadsheet. Even the one called FINAL_final_USE_THIS_ONE.',
    'I used it without calling my nephew. He asked me to thank you personally.',
    'The button did exactly what it said. Please pass my compliments to whoever won that argument.',
    'We cancelled the onboarding webinar. People kept finishing before the presenter joined.',
    'It remembered my settings. I have worked here six years and my manager still calls me Greg.',
    'My boss asked what the catch was. We are still looking.',
    'The intern figured it out in a minute. We have promoted her to head of training.',
  ],
]
function customerFeedback(report, random = Math.random) {
  const release = s.history.length
  if (release < 2 || release - (s.lastFeedback ?? -4) < 4 || random() >= 0.15)
    return
  const rating = Math.min(5, report.stars)
  const chance = report.bugs ? 0.07 + 0.06 * rating : 0.17 + 0.15 * rating
  const pool = reviews[Number(random() < chance)]
  const unseen = pool.filter((line) => !s.letters.some((m) => m.body === line))
  const choices = unseen.length ? unseen : pool
  letter(
    'customer' + release,
    'Customer feedback · ' + jobs[report.job].name,
    choices[Math.floor(random() * choices.length)],
  )
  s.lastFeedback = release
}
