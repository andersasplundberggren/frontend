import { useEffect, useRef } from 'react'

// Panel eller dialog som fungerar med tangentbord och skärmläsare (WCAG
// 2.1.1, 2.4.3, 4.1.2): den är märkt som dialog, får fokus när den öppnas,
// Tab stannar i den, Esc stänger den och fokus går tillbaka dit det var.
// Bara den översta öppna panelen reagerar på tangenterna.

const stack = []
const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])', 'select:not([disabled])',
  'textarea:not([disabled])', 'audio[controls]', 'video[controls]', '[tabindex]:not([tabindex="-1"])',
].join(',')

export default function Modal({ onClose, label, className, style, onClick, children }) {
  const ref = useRef(null)
  const closeFn = useRef(onClose)
  closeFn.current = onClose

  useEffect(() => {
    const el = ref.current
    const prev = document.activeElement
    stack.push(el)
    el.focus({ preventScroll: true })

    const onKey = (e) => {
      if (stack[stack.length - 1] !== el) return
      if (e.key === 'Escape' && closeFn.current) {
        e.preventDefault()
        closeFn.current()
        return
      }
      if (e.key !== 'Tab') return
      const items = [...el.querySelectorAll(FOCUSABLE)].filter(n => n.getClientRects().length > 0)
      if (!items.length) { e.preventDefault(); el.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!el.contains(active)) { e.preventDefault(); first.focus() }
      else if (e.shiftKey && (active === first || active === el)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      const i = stack.indexOf(el)
      if (i >= 0) stack.splice(i, 1)
      if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
         className={className} style={style} onClick={onClick}>
      {children}
    </div>
  )
}
