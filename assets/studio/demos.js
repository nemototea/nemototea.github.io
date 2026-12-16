// Each demo owns its DOM and listeners. Closing its window drops all of its state.
function mountDemo(host, id, onEntry) {
  const board = document.createElement('div')
  board.className = 'demo-board demo-' + id
  host.replaceChildren(board)
  const find = (selector) => board.querySelector(selector)
  const button = (parent, label) => {
    const key = document.createElement('button')
    key.type = 'button'
    key.textContent = label
    parent.append(key)
    return key
  }

  function harbor() {
    board.innerHTML = `
      <div class="port"><div>Anchor <span></span></div></div>
      <div class="port"><div>Live <span></span></div></div>
      <div class="route">星を押してタブを移動
        <div aria-hidden="true">
          <svg viewBox="0 0 20 14">
            <path fill="#183e38" d="M0 8h19v2h-2v2h-2v2H4v-2H2v-2H0zM6 3V0h2v3z"/>
            <path fill="#ba4224" d="M3 8V5h2V3h9v5h-2V5h-2v3H8V5H6v3z"/>
          </svg>
        </div>
      </div>`
    const ports = board.querySelectorAll('.port')
    const tabs = ['お茶の時間', '開発ノート', '音の実験室'].map((name, i) => {
      const tab = button(ports[i ? 1 : 0], name)
      tab.insertAdjacentHTML(
        'afterbegin',
        `
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1l2 4.5 5 .55-3.75 3.4 1 5L8 12l-4.25 2.45 1-5L1 6.05l5-.55Z"/>
        </svg>`,
      )
      tab.setAttribute('aria-label', name + 'を固定')
      tab.onclick = () => {
        const before = tabs.map((el) => el.getBoundingClientRect())
        const destination = tab.parentElement === ports[0] ? ports[1] : ports[0]
        destination.append(tab)
        refresh()
        tab.focus({ preventScroll: true })
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        tabs.forEach((el, i) => {
          const now = el.getBoundingClientRect()
          const x = before[i].left - now.left
          const y = before[i].top - now.top
          el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'none' }], {
            duration: 240,
            easing: 'ease-out',
          })
        })
      }
      return tab
    })
    function refresh() {
      ports.forEach((port) => {
        port.querySelector('span').textContent = port.childElementCount - 1
      })
      tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.parentElement === ports[0])))
      find('.route svg').style.left = (ports[1].childElementCount - 1) * 33.33 + '%'
    }
    refresh()
  }

  function oneLine() {
    board.innerHTML = `
      <div class="entry-date"><time></time><span role="status"></span></div>
      <input type="text" aria-label="今日の一行" placeholder="今日のことを、ひと言。" autocomplete="off"
        autocapitalize="off" spellcheck="false" enterkeyhint="done">
      <div class="entry-note">閉じると消えます<button type="button" disabled>記録する</button></div>`
    const now = new Date()
    const pad = (v) => String(v).padStart(2, '0')
    const day = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
    const date = find('time'),
      line = find('input'),
      save = find('button')
    date.dateTime = day
    date.textContent = day + '.md'
    line.oninput = () => {
      save.disabled = !line.value.trim()
    }
    save.onclick = () => {
      line.readOnly = !line.readOnly
      save.textContent = line.readOnly ? '書き直す' : '記録する'
      find('[role=status]').textContent = line.readOnly ? '記入済' : ''
      if (line.readOnly) {
        const response = onEntry?.(line.value)
        if (response) find('[role=status]').textContent = response
        line.blur()
        line.scrollLeft = 0
      } else line.focus()
    }
    line.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && !line.readOnly) {
        e.preventDefault()
        save.click()
      }
    }
  }

  function calculator() {
    board.innerHTML = `
      <div class="lcd"><span>音なし</span><span></span><output>0</output></div>
      <div class="keypad"></div>`
    const pad = find('.keypad'),
      result = find('output')
    const operators = {
      '+': (a, b) => a + b,
      '−': (a, b) => a - b,
      '×': (a, b) => a * b,
      '÷': (a, b) => a / b,
    }
    let current = '0',
      left = 0,
      op = '',
      replace = true
    function press(key) {
      if (key === 'AC' || current === 'Error') {
        current = '0'
        left = 0
        op = ''
        replace = true
      }
      if (/^[0-9.]$/.test(key)) {
        if (replace) current = '0'
        replace = false
        if (current.length < 12) {
          if (key === '.') {
            if (!current.includes('.')) current += '.'
          } else current = current === '0' ? key : current + key
        }
      } else if (key === '⌫') {
        if (!replace) current = current.slice(0, -1) || '0'
      } else if (key === '=' || Object.hasOwn(operators, key)) {
        if (op && !replace) {
          const value = operators[op](left, Number(current))
          current = Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Error'
        }
        op = key === '=' || current === 'Error' ? '' : key
        left = Number(current)
        replace = true
      }
      find('.lcd span + span').textContent = op
      result.textContent = current.length > 13 ? Number(current).toExponential(5) : current
    }
    for (const val of [
      '7',
      '8',
      '9',
      '÷',
      'AC',
      '4',
      '5',
      '6',
      '×',
      '⌫',
      '1',
      '2',
      '3',
      '−',
      '=',
      '0',
      '.',
      '+',
    ]) {
      const key = button(pad, val)
      if (val === '0') key.style.gridColumn = 'span 2'
      if (val === '=') key.style.gridRow = 'span 2'
      if (Object.hasOwn(operators, val)) key.className = 'operator'
      if (val === '⌫') key.setAttribute('aria-label', '一桁消す')
      key.onclick = () => press(val)
    }
    const aliases = { '*': '×', '/': '÷', '-': '−', Backspace: '⌫', Delete: 'AC' }
    board.onkeydown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
      if (/^[0-9.=+*/-]$/.test(e.key) || Object.hasOwn(aliases, e.key)) {
        e.preventDefault()
        press(aliases[e.key] || e.key)
      }
    }
  }

  function laboratory() {
    board.innerHTML = `
      <svg class="scope" aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none">
        <path d="M0 60h300M150 0v120" stroke="#9fceb5" stroke-opacity=".55" stroke-dasharray="2 3"/>
        <path class="trace" stroke="#e0fa87" vector-effect="non-scaling-stroke"/>
      </svg>
      <label class="tuner">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="30" stroke="#133c37" stroke-dasharray="1 4.89" stroke-width="4"/>
          <circle cx="32" cy="34" r="25" fill="#133c37" stroke="#133c37"/>
          <circle cx="32" cy="31" r="24" fill="#ba4224" stroke="#133c37"/>
          <circle cx="32" cy="31" r="19" fill="#fff6da" stroke="none"/>
          <path class="needle" stroke-width="4" stroke="#133c37" d="M32 12v13"/>
        </svg>
        <input type="range" min="100" max="900" step="10" value="300" aria-label="周波数">
        <output></output>
      </label>
      <div class="wave-keys"></div>`
    const freq = find('input'),
      pad = find('.wave-keys')
    const shapes = [
      ['正弦', Math.sin],
      ['矩形', (t) => Math.sign(Math.sin(t))],
      ['三角', (t) => (2 * Math.asin(Math.sin(t))) / Math.PI],
      ['のこぎり', (t) => 2 * ((t / (2 * Math.PI)) % 1) - 1],
    ]
    let selected = 0
    function draw() {
      const hz = Number(freq.value)
      const wave = shapes[selected][1]
      // The glass spans ten milliseconds.
      let d = ''
      for (let x = 0; x <= 300; x++) {
        const y = 60 - wave((x / 300) * 0.01 * hz * 2 * Math.PI) * 41
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(2)
      }
      find('.trace').setAttribute('d', d)
      find('.needle').setAttribute('transform', 'rotate(' + (hz - 500) * 0.35 + ' 32 31)')
      find('output').textContent = hz + ' Hz'
      freq.setAttribute('aria-valuetext', hz + ' Hz')
      Array.from(pad.children).forEach((key, i) => key.setAttribute('aria-pressed', String(selected === i)))
    }
    shapes.forEach(([name], i) => {
      button(pad, name).onclick = () => {
        selected = i
        draw()
      }
    })
    freq.oninput = draw
    draw()
  }
  if (id === 'harbor') harbor()
  if (id === 'oneline') oneLine()
  if (id === 'musicalc') calculator()
  if (id === 'lab') laboratory()
}
