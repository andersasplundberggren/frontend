import { useEffect, useRef } from 'react'

// Bild som går att förstora: en riktig knapp, så att den nås med tangentbord
// och skärmläsare (WCAG 2.1.1). `block` = bilden tar hela bredden.
export function ZoomImage({ src, alt, style, block = false, onZoom }) {
  return (
    <button
      type="button"
      className="zoom-btn"
      aria-label={alt ? `Förstora bilden: ${alt}` : 'Förstora bilden'}
      onClick={onZoom}
      style={block ? { display: 'block', width: '100%' } : { display: 'inline-flex', flexShrink: 0, borderRadius: style?.borderRadius }}
    >
      <img src={src} alt="" style={{ ...style, cursor: 'zoom-in' }} loading="lazy" />
    </button>
  )
}

// Förstorad bild över hela skärmen. Fokus flyttas till stängknappen, Esc
// stänger och fokus går tillbaka dit det var.
export function Lightbox({ src, onClose }) {
  const closeRef = useRef(null)
  const closeFn = useRef(onClose)
  closeFn.current = onClose
  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeFn.current() }
      if (e.key === 'Tab') { e.preventDefault(); closeRef.current?.focus() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      if (prev && typeof prev.focus === 'function') prev.focus()
    }
  }, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Förstorad bild"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,.93)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <img
        src={src}
        alt=""
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '100%', maxHeight: '100dvh', objectFit: 'contain', borderRadius: 6, touchAction: 'pinch-zoom' }}
      />
      <button
        ref={closeRef}
        type="button"
        aria-label="Stäng förstorad bild"
        onClick={onClose}
        style={{ position: 'absolute', top: 20, right: 20, width: 44, height: 44, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 20, color: '#fff', fontFamily: 'inherit' }}
      >✕</button>
    </div>
  )
}
