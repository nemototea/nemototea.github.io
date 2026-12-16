for (const print of document.querySelectorAll('.prints button')) {
  const toggle = (reverse) => {
    print.setAttribute('aria-pressed', String(reverse))
    print.querySelector('.front').setAttribute('aria-hidden', String(reverse))
    print.querySelector('.reverse').setAttribute('aria-hidden', String(!reverse))
  }
  toggle(false)
  print.onclick = () => toggle(print.getAttribute('aria-pressed') !== 'true')
}
