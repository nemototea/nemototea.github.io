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
    effects: {
      label: 'エフェクター製作記',
      key: 'pedalPage',
      hint: '次のエフェクターを見る',
      pages: [
        [
          'OCHA',
          'OCHA DRIVE',
          'ブティック系ファズの回路を再現し、ケースをラッカーで塗りました。3つのつまみには、お茶の淹れ方にちなんだ名前をつけています。',
          'ochadrive2.jpeg',
        ],
        [
          'OD-3',
          'BOSS OD-3 MOD',
          '中低域の抜けをよくして、ジャキジャキした音が出るように改造しました。回路を調べてくれたのも、パーツをくれたのも義父です。',
          'od-3.jpg',
        ],
        [
          'MXR',
          'MXR Distortion+',
          'はんだ付け、配線、組み立ての練習に、プリント基板のキットから作りました。塗装は義父がやってくれました。',
          'mxrdistortion+.jpg',
        ],
      ],
    },
  }
  let current, demos, clockTimer
  let physical = []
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
    const radio = key === 'podcast',
      effects = key === 'effects'
    const tabs = guide.pages
      .map(
        ([title], i) =>
          `<button data-page="${i}" aria-label="${radio ? channels[i].title : title}">${title}</button>`,
      )
      .join('')
    notes.innerHTML = `<button class="inspect-prop" aria-label="${guide.hint}"></button>
      <article class="paper">
        <header><h2>${guide.label}</h2><span aria-hidden="true"></span></header>
        <nav aria-label="${radio ? '配信先' : '目次'}">${tabs}</nav>
        <div class="detail" aria-live="polite" tabindex="0"></div>
      </article>`
    const buttons = notes.querySelectorAll('[data-page]')
    const labels = ['お湯の量', '茶葉の量', 'お湯の温度']
    if ((radio || effects) && !reader.classList.contains('flat')) {
      const names = radio ? [...channels.map((c) => c.title), '前の局', '次の局'] : labels
      physical = names.map((label, i) => {
        const button = document.createElement('button')
        button.className = 'prop-control'
        if (radio && i < 5) button.classList.add('preset')
        button.setAttribute('aria-label', label)
        button.tabIndex = -1
        button.onpointerenter = () => {
          states.control = i
        }
        button.onpointerleave = () => {
          states.control = -1
        }
        button.onclick = () => {
          if (radio) {
            select(i < 5 ? i : (states.channel + (i === 5 ? -1 : 1) + 5) % 5)
          } else {
            if (states.pedalPage) select(0)
            body.querySelectorAll('.knobs button')[i].click()
          }
        }
        notes.querySelector('article').before(button)
        return button
      })
    }
    const body = notes.querySelector('.detail')
    const select = (index) => {
      states[guide.key] = index
      if (radio && siteWorld.data.channel !== index) siteWorld.set({ channel: index })
      if (effects) siteWorld.rememberWork(['effects', 'od3', 'mxr'][index])
      const [_, title, copy, target, href] = guide.pages[index]
      buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === index)))
      notes.querySelector('header span').textContent = radio
        ? 'CH ' + String(index + 1).padStart(2, '0')
        : String(index + 1).padStart(2, '0') + ' / 0' + guide.pages.length
      body.innerHTML = `<h3>${title}</h3><p>${copy}</p>
        ${effects && !index ? '<div class="knobs"></div>' : ''}
        ${effects ? `<img src="assets/images/works/${target}" alt="${title}の実物">` : ''}
        <div class="app-links">${effects ? link(['製作一覧', 'works/index.html#effects']) : link([target, href])}
        ${radio ? '<a href="podcast/index.html">番組のページ</a>' : ''}</div>`
      if (effects && !index) {
        const knobs = body.querySelector('.knobs')
        const functions = ['音量', 'ゲイン', 'トーン']
        knobs.innerHTML = labels.map((text) => `<button>${text}</button>`).join('') + '<p></p>'
        const change = (i) => {
          states.effect = i
          knobs
            .querySelectorAll('button')
            .forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)))
          knobs.querySelector('p').textContent = labels[i] + 'で' + functions[i] + 'を調整。'
        }
        knobs.querySelectorAll('button').forEach((button, i) => (button.onclick = () => change(i)))
        change(states.effect ?? 0)
      }
      body.querySelectorAll('a').forEach(preparePageLink)
      body.scrollTop = 0
    }
    buttons.forEach((button, i) => (button.onclick = () => select(i)))
    select(states[guide.key] ?? 0)
    notes.querySelector('.inspect-prop').onclick = () => select((states[guide.key] + 1) % guide.pages.length)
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
    states.control = -1
    clearInterval(clockTimer)
    reader.close()
    monitor.replaceChildren()
    notes.replaceChildren()
  }
  reader.oncancel = (e) => {
    e.preventDefault()
    back()
  }
  reader.onclick = (e) => {
    if (e.target === reader) resume.click()
  }
  function align(points, w, h) {
    physical.forEach((button, i) => {
      const point = points[i]
      button.style.left = ((point.x + 1) * w) / 2 + 'px'
      button.style.top = ((1 - point.y) * h) / 2 + 'px'
    })
  }
  return { show, close, align }
}
