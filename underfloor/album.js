for (const print of document.querySelectorAll('.prints button')) {
  const toggle = (reverse) => {
    print.setAttribute('aria-pressed', String(reverse))
    print.querySelector('.front').setAttribute('aria-hidden', String(reverse))
    print.querySelector('.reverse').setAttribute('aria-hidden', String(!reverse))
  }
  toggle(false)
  print.onclick = () => toggle(print.getAttribute('aria-pressed') !== 'true')
}

const notes = [...document.querySelectorAll('.notebook details')]
const toggleNotes = document.getElementById('toggle-notes')
function updateLabel() {
  toggleNotes.textContent = notes.every((note) => note.open) ? 'ぜんぶ閉じる' : 'ぜんぶひらく'
}
function revealNote() {
  const target = document.querySelector('.notebook details:target')
  if (target) target.open = true
}
toggleNotes.hidden = false
toggleNotes.onclick = () => {
  const open = notes.some((note) => !note.open)
  for (const note of notes) note.open = open
}
for (const note of notes) note.addEventListener('toggle', updateLabel)
window.addEventListener('hashchange', revealNote)
window.addEventListener('pageshow', updateLabel)
revealNote()
