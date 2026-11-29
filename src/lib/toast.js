let timer = null
let live = null

// Notiser läses upp av skärmläsare via en dold yta som finns hela tiden
// (en yta som skapas samtidigt som texten läses ofta inte upp). Den synliga
// notisen döljs för skärmläsare så att texten inte läses två gånger.
// WCAG 4.1.3.
function liveRegion() {
  if (live && document.body.contains(live)) return live
  live = document.createElement('div')
  live.className = 'sr-only'
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  document.body.appendChild(live)
  return live
}
if (typeof document !== 'undefined' && document.body) liveRegion()

export function showToast(msg, type = 'info', duration = 2500) {
  document.querySelectorAll('.toast').forEach(e => e.remove())
  const el = document.createElement('div')
  el.className = `toast toast-${type}`
  el.setAttribute('aria-hidden', 'true')
  el.textContent = msg
  document.body.appendChild(el)
  const region = liveRegion()
  region.textContent = ''
  setTimeout(() => { region.textContent = msg }, 50)
  clearTimeout(timer)
  timer = setTimeout(() => el.remove(), duration)
}
