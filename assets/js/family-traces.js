// Keep only two short-lived impressions, never a log of the family's movements.
window.familyTraces = (() => {
  const studio = document.getElementById('studio')
  const about = document.querySelector('main .timeline')
  const key = 'nemotea:family-traces'
  const storyLife = 20000,
    trackLife = 60000
  const html = document.documentElement
  let story = 0,
    wheels = 0,
    timer
  function show(entering = true) {
    clearTimeout(timer)
    const now = Date.now()
    if (story <= now) story = 0
    if (wheels <= now) wheels = 0
    if (entering) {
      if (about && story) html.style.setProperty('--story-life', story - now + 'ms')
      if (wheels) html.style.setProperty('--track-life', wheels - now + 'ms')
    }
    html.classList.toggle('story-time', !!about && !!story)
    html.classList.toggle('wheel-marks', !!wheels)
    if (story || wheels) {
      const next = Math.min(story || Infinity, wheels || Infinity)
      timer = setTimeout(() => show(false), next - now)
    } else {
      try {
        sessionStorage.removeItem(key)
      } catch {}
    }
  }
  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key))
      const now = Date.now()
      story = saved?.story > now && saved.story <= now + storyLife ? saved.story : 0
      wheels = saved?.wheels > now && saved.wheels <= now + trackLife ? saved.wheels : 0
    } catch {}
    show()
  }
  // A direct jump from the 3D character to About also leaves the room.
  function leave() {
    if (story || wheels) {
      try {
        sessionStorage.setItem(key, JSON.stringify({ story, wheels }))
      } catch {}
    }
    show()
  }
  restore()
  addEventListener('pageshow', (e) => {
    if (e.persisted) restore()
  })
  if (studio) {
    addEventListener('pagehide', () => {
      if (!studio.hidden) leave()
    })
  }
  return {
    leave,
    remember(reading, rolling) {
      if (reading) story = Date.now() + storyLife
      if (rolling) wheels = Date.now() + trackLife
    },
  }
})()
