// The desktop and the paper guides sit over the live room. Nothing inside replaces the page.
function createRoomReader({
  reader,
  states,
  go,
  back,
  desktop,
  load,
  screens,
  screenLevel,
  finishDream,
  onEntry,
}) {
  const monitor = reader.querySelector('#monitor')
  const notes = reader.querySelector('#notes')
  const resume = reader.querySelector('#resume')
  const apps = {
    chaskey: {
      name: 'ちゃすきー',
      kind: 'Web / Misskey',
      intro: 'お茶好きが集まるSNS',
      copy: '今日飲んだお茶の感想や、お気に入りの茶器の話を持ち寄れる場所です。2023年からMisskeyを使って運営しています。',
      image: 'chaskey-image.png',
      site: 'https://chaskey.net/',
      links: [['作品一覧', 'works/index.html#chaskey']],
    },
    harbor: {
      name: 'Harbor',
      kind: 'Chrome Extension',
      intro: '開きっぱなしのタブに、帰る場所を。',
      copy: '「あとで読もう」と残したタブに作業中のページが埋もれたのが、開発のきっかけです。よく開くブックマークは Anchor、今開いているタブは Live。Chrome のサイドパネルで両方を見渡せます。',
      image: 'harbor.png',
      links: [
        ['作品ページ', 'works/apps/harbor/index.html'],
        ['Chrome ウェブストア', 'https://chromewebstore.google.com/detail/ohclbdoijlllchljimicpopfnbijbpbo'],
        ['GitHub', 'https://github.com/nemototea/harbor'],
      ],
    },
    oneline: {
      name: 'OneLine',
      kind: 'Android',
      intro: '今日のことを、1日1行。',
      copy: '自分用に作って使っている日記アプリです。ホーム画面から書き込んだ一行が、日付ごとの Markdown ファイルになります。Git を使って Obsidian のデイリーノートと同期できます。ソースコードは GitHub で公開しています。',
      image: 'oneline.png',
      links: [
        ['作品ページ', 'works/apps/oneline/index.html'],
        ['GitHub', 'https://github.com/nemototea/OneLine'],
      ],
    },
    musicalc: {
      name: 'Musicalc',
      kind: 'Android',
      intro: '計算するたびに、楽器が鳴る電卓。',
      copy: 'ギター、ベース、ピアノ、ドラム。サンプラーのように音色を切り替えられる電卓を Kotlin で作りました。現在はストアでの公開を停止しています。ここでは音を出さずに電卓を試せます。',
      links: [['GitHub', 'https://github.com/nemototea/Musicalc']],
    },
    lab: {
      name: 'Sound Lab',
      kind: 'Web Audio',
      intro: '音のかたちを、目で確かめる。',
      copy: '同じ高さなのに、音色が変わるのはなぜ？ 波形を切り替えて違いを観察できます。実験室では倍音の重ね方を試したり、鍵盤の上で音階を見比べたりできます。',
      links: [['実験室を開く', 'music-lab/index.html']],
    },
  }
  const channels = podcastChannels()
  const guides = {
    tea: {
      label: 'お茶の手帖',
      lines: ['煎茶が大好きで、毎日飲んでいます。', '日本茶インストラクターです。'],
    },
    podcast: {
      label: '日本茶冒険ラジオ',
      key: 'channel',
      hint: '次の局に合わせる',
      pages: channels.map((station, i) => [
        String(i + 1).padStart(2, '0'),
        station.title,
        '「ねもとの日本茶冒険ラジオ」では、お茶をめぐる話をゆるく続けています。' +
          (i === 0 ? 'つまみを切り替えると、ほかの配信先も選べます。' : station.body),
        station.link,
        station.href,
      ]),
    },
    effects: { label: 'エフェクターケース' },
  }
  let current, demos, clockTimer
  let physical = [],
    showCase
  const link = ([label, href]) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
  const icon = (key) => `<img src="assets/studio/desktop/${key}.svg" alt="" draggable="false">`
  function showDesktop(previous) {
    const clock = new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      minute: '2-digit',
    })
    monitor.innerHTML = `
      <div class="desk-bar"><span>nemotea</span><time></time></div>
      <div class="desk-files">${Object.entries(apps)
        .map(([id, app]) => `<button data-open="${id}">${icon(id)}<span>${app.name}</span></button>`)
        .join('')}</div>
      <button class="desk-duck" aria-label="あひるに触れる"></button>
      <button class="nest-icon" hidden>${icon('browser')}Web</button>`
    const time = monitor.querySelector('time')
    const tick = () => {
      time.textContent = clock.format(new Date())
    }
    tick()
    clockTimer = setInterval(tick, 10000)
    monitor
      .querySelectorAll('[data-open]')
      .forEach((button) => (button.onclick = () => go('#room/' + button.dataset.open)))
    const duck = monitor.querySelector('.desk-duck')
    const browser = monitor.querySelector('.nest-icon')
    duck.onclick = () => {
      const open = duck.classList.toggle('quack')
      duck.setAttribute('aria-pressed', String(open))
      browser.hidden = !open
    }
    browser.onclick = () => go('#room/browser')
    monitor.querySelector(`[data-open="${previous}"]`)?.focus({ preventScroll: true })
  }
  function showApp(key) {
    const app = apps[key]
    siteWorld.rememberWork(key)
    monitor.innerHTML = `
      <div class="desk-bar">
        <button class="close-file" aria-label="デスクトップに戻る"><span aria-hidden="true">×</span></button>
        <strong>${app.name}</strong>
        ${
          app.site
            ? `<a class="launch" href="${app.site}" target="_blank" rel="noopener noreferrer">サイトへ</a>`
            : '<button class="launch">試す</button>'
        }
      </div>
      <div class="app-content"></div>`
    const body = monitor.querySelector('.app-content')
    const action = monitor.querySelector('.launch')
    monitor.querySelector('.close-file').onclick = desktop
    function about() {
      body.innerHTML = `<article class="app-paper" tabindex="0">
        <div class="app-caption">${icon(key)}<div><small>${app.kind}</small><h2>${app.intro}</h2></div></div>
        <p>${app.copy}</p>
        ${app.image ? `<img class="preview" src="assets/images/works/${app.image}" alt="${app.name}の画面">` : ''}
        <div class="app-links">${app.links.map(link).join('')}</div>
      </article>`
      body.querySelectorAll('a').forEach(preparePageLink)
      if (app.site) return
      action.textContent = '試す'
      action.onclick = demo
    }
    async function demo() {
      action.disabled = true
      try {
        demos ||= load('demos.js?v=5')
        await demos
        if (!body.isConnected) return
        body.innerHTML = '<div class="demo"></div>'
        mountDemo(body.firstChild, key, onEntry)
        if (key === 'musicalc') {
          const board = body.querySelector('.keypad')
          board.tabIndex = -1
          board.focus({ preventScroll: true })
        }
        action.textContent = '紹介'
        action.onclick = about
      } catch (e) {
        console.warn('Demo unavailable', e)
        demos = null
        action.textContent = '再試行'
      } finally {
        action.disabled = false
      }
    }
    about()
    action.focus({ preventScroll: true })
  }
  function showGuide(key) {
    const guide = guides[key]
    if (guide.lines) {
      notes.innerHTML = `<article class="paper">
        <header><h2>${guide.label}</h2></header>
        <div class="detail"><p>${guide.lines.join('<br>')}</p></div>
      </article>`
      return
    }
    if (key === 'effects') return showPedals(guide.label)
    const tabs = guide.pages
      .map(
        ([title], i) =>
          `<button data-page="${i}" aria-label="${channels[i].title}">${title}</button>`,
      )
      .join('')
    notes.innerHTML = `<button class="inspect-prop" aria-label="${guide.hint}"></button>
      <article class="paper">
        <header><h2>${guide.label}</h2><span aria-hidden="true"></span></header>
        <nav aria-label="配信先">${tabs}</nav>
        <div class="detail" aria-live="polite" tabindex="0"></div>
      </article>`
    const buttons = notes.querySelectorAll('[data-page]')
    if (!reader.classList.contains('flat')) {
      physical = [...channels.map((c) => c.title), '前の局', '次の局'].map((label, i) =>
        propControl(label, i < 5 ? 'preset' : '', 'control', i, () =>
          select(i < 5 ? i : (states.channel + (i === 5 ? -1 : 1) + 5) % 5),
        ),
      )
    }
    const body = notes.querySelector('.detail')
    const select = (index) => {
      states[guide.key] = index
      if (siteWorld.data.channel !== index) siteWorld.set({ channel: index })
      const [_, title, copy, target, href] = guide.pages[index]
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === index)))
      notes.querySelector('header span').textContent = 'CH ' + String(index + 1).padStart(2, '0')
      body.innerHTML = `<h3>${title}</h3><p>${copy}</p>
        <div class="app-links">${link([target, href])}<a href="podcast/index.html">番組のページ</a></div>`
      body.querySelectorAll('a').forEach(preparePageLink)
      body.scrollTop = 0
    }
    buttons.forEach((button, i) => (button.onclick = () => select(i)))
    select(states[guide.key] ?? 0)
    notes.querySelector('.inspect-prop').onclick = () => select((states[guide.key] + 1) % guide.pages.length)
  }
  // An invisible button over part of the model. The paper has the keyboard equivalent.
  function propControl(label, className, state, value, action) {
    const button = document.createElement('button')
    button.className = 'prop-control ' + className
    button.setAttribute('aria-label', label)
    button.tabIndex = -1
    button.onpointerenter = () => {
      states[state] = value
    }
    button.onpointerleave = () => {
      states[state] = -1
    }
    button.onclick = action
    notes.querySelector('article').before(button)
    return button
  }
  // The open case first, then one pedal at a time. pedalPage is null for the whole case.
  function showPedals(label) {
    notes.innerHTML = `<button class="inspect-prop" aria-label="ケース全体を見る" tabindex="-1"></button>
      <article class="paper">
        <header><h2>${label}</h2><span aria-hidden="true"></span></header>
        <nav aria-label="目次"><button data-page="">ケース</button>${pedalRack
          .map((pedal, i) => `<button data-page="${i}" aria-label="${pedal.title}">${pedal.tab}</button>`)
          .join('')}</nav>
        <div class="detail" aria-live="polite" tabindex="0"></div>
      </article>`
    const whole = notes.querySelector('.inspect-prop'),
      nav = notes.querySelector('nav'),
      body = notes.querySelector('.detail')
    function select(page) {
      const focused = notes.contains(document.activeElement)
      const previous = states.pedalPage
      const pedal = pedalRack[page]
      states.pedalPage = page
      states.pedalHover = states.control = -1
      states.effect = 0
      whole.disabled = nav.hidden = !pedal
      nav
        .querySelectorAll('button')
        .forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.page === String(page))))
      notes.querySelector('header span').textContent = pedal
        ? [page + 1, pedalRack.length].map((n) => String(n).padStart(2, '0')).join(' / ')
        : pedalRack.length + '台'
      physical.forEach((button) => button.remove())
      physical = []
      const all = link(['製作一覧', 'works/index.html#effects'])
      if (pedal) {
        siteWorld.rememberWork(pedal.work)
        body.innerHTML = `<h3>${pedal.title}</h3><p>${pedal.copy}</p>
          <div class="knobs">${pedal.knobs.map(([name]) => `<button>${name}</button>`).join('')}<p></p></div>
          <img src="assets/images/works/${pedal.photo}" alt="${pedal.title}の実物">
          <div class="app-links">${all}</div>`
      } else {
        body.innerHTML = `<p>見たいエフェクターを選んでください。</p>
          <ul class="rack">${pedalRack
            .map(
              ({ title, kind }) => `<li><button><strong>${title}</strong><small>${kind}</small></button></li>`,
            )
            .join('')}</ul>
          <div class="app-links">${all}</div>`
        body.querySelectorAll('.rack button').forEach((button, i) => {
          button.onclick = () => select(i)
          button.onpointerenter = button.onfocus = () => {
            states.pedalHover = i
          }
          button.onpointerleave = button.onblur = () => {
            states.pedalHover = -1
          }
        })
      }
      const dials = [...body.querySelectorAll('.knobs button')]
      const turn = (i) => {
        states.effect = i
        dials.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)))
        const [name, role] = pedal.knobs[i]
        body.querySelector('.knobs p').textContent = `${name}で${role}を調整。`
      }
      dials.forEach((button, i) => (button.onclick = () => turn(i)))
      if (pedal) turn(0)
      if (!reader.classList.contains('flat')) {
        physical = [
          ...pedalRack.map(({ title }, i) => propControl(title, 'pedal', 'pedalHover', i, () => select(i))),
          ...dials.map((_, i) => propControl(pedal.knobs[i][0], '', 'control', i, () => turn(i))),
        ]
        if (pedal) physical[page].hidden = true
      }
      body.querySelectorAll('a').forEach(preparePageLink)
      body.scrollTop = 0
      // The button that was pressed may be gone. Keep the focus in the paper.
      if (focused) {
        const next = pedal
          ? nav.querySelector(`[data-page="${page}"]`)
          : body.querySelectorAll('.rack button')[previous]
        next?.focus({ preventScroll: true })
        states.pedalHover = -1
      }
    }
    showCase = () => select(null)
    whole.onclick = showCase
    nav.querySelectorAll('button').forEach((button) => {
      const page = button.dataset.page
      button.onclick = () => select(page ? Number(page) : null)
    })
    select(null)
  }
  function show(key, lite) {
    if (current === key && reader.open) {
      if (key === 'browser') screens.show(screenLevel(), lite)
      return
    }
    if (current === 'browser') screens.close()
    clearInterval(clockTimer)
    physical = []
    const old = current
    current = key
    const guide = guides[key]
    reader.dataset.view = key
    resume.querySelector('span').textContent = key === 'terminal' ? 'サイトに戻る' : '部屋に戻る'
    reader.classList.toggle('flat', lite)
    reader.setAttribute(
      'aria-label',
      guide?.label || apps[key]?.name || (key === 'browser' ? 'ブラウザ' : 'デスクトップ'),
    )
    monitor.hidden = !!guide
    notes.hidden = !guide
    if (!reader.open) {
      reader.showModal()
      resume.focus({ preventScroll: true })
    }
    if (guide) showGuide(key)
    else if (key === 'computer') showDesktop(old)
    else if (key === 'browser') screens.show(screenLevel(), lite)
    else if (key === 'terminal') {
      monitor.innerHTML = '<button class="terminal">まだ見てるんですか。</button>'
      monitor.querySelector('button').onclick = finishDream
    } else showApp(key)
  }
  function close() {
    if (current === 'browser') screens.close()
    current = null
    physical = []
    states.control = states.pedalHover = -1
    states.pedalPage = null
    clearInterval(clockTimer)
    reader.close()
    monitor.replaceChildren()
    notes.replaceChildren()
  }
  reader.oncancel = (e) => {
    e.preventDefault()
    // Esc puts a pedal back before it closes the case.
    if (current === 'effects' && states.pedalPage !== null) showCase()
    else back()
  }
  reader.onclick = (e) => {
    if (e.target === reader) resume.click()
  }
  function align(points, w, h) {
    physical.forEach((button, i) => {
      const point = points[i]
      if (!point) return
      button.style.left = ((point.x + 1) * w) / 2 + 'px'
      button.style.top = ((1 - point.y) * h) / 2 + 'px'
      if (!point.w) return
      button.style.width = (point.w * w) / 2 + 'px'
      button.style.height = (point.h * h) / 2 + 'px'
    })
  }
  return { show, close, align }
}
