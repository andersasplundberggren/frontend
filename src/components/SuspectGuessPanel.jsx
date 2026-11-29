import { useState } from 'react'
import { mediaUrl } from '../lib/map'
import { submitGuess, finalReportQuestions } from '../lib/mystery'
import ContentBlock from './ContentBlock'
import { showToast } from '../lib/toast'
import { detectiveCopy } from '../lib/copy'
import Modal from './Modal'

export default function SuspectGuessPanel({ places, sess, asgn, guess, onGuess, prog = {}, answer, onClose, onLeave }) {
  const allSuspects = places.flatMap(p =>
    (p.content_blocks || [])
      .filter(b => b.type === 'suspect')
      .map(b => ({ ...b, placeTitle: p.title }))
  )

  const [selected, setSelected] = useState(null)
  const [sending, setSending] = useState(false)

  // Gissningen rättas och sparas på servern (i testläget lokalt).
  async function submit(skip = false) {
    if ((!skip && !selected) || sending) return
    setSending(true)
    try {
      onGuess(await submitGuess(sess, allSuspects, skip ? null : selected.id))
    } catch (e) {
      showToast(e.offline ? 'Ingen täckning – försök igen om en stund' : (e.message || 'Kunde inte skicka gissningen'), 'wrong')
    } finally {
      setSending(false)
    }
  }

  const T = detectiveCopy(asgn?.type)
  // Slutrapport: efter "vem" ställs uppdragets slutrapportfrågor (t.ex. motiv,
  // avgörande bevis). Svaren rättas som vanliga frågor och sparas i prog.
  const finals = finalReportQuestions(places)
  const ansOf = q => prog[q.placeId]?.answers?.[q.id]
  const nextFinal = finals.find(q => !ansOf(q))
  if (guess && !guess.skipped && nextFinal) {
    return <FinalReportStep T={T} q={nextFinal} index={finals.indexOf(nextFinal)} total={finals.length}
      asgn={asgn} sess={sess} answer={answer} onClose={onClose} />
  }
  if (guess) return <ResultView guess={guess} allSuspects={allSuspects} onClose={onClose} onLeave={onLeave} T={T}
    report={guess.skipped ? [] : finals.map(q => ({ q, a: ansOf(q) }))} />

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <Modal onClose={onClose} label={T.guessTitle} className="sheet" style={{ maxHeight: '88vh' }}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <button className="sh-action" onClick={onClose}>Stäng</button>
          <div className="sheet-title">{T.guessTitle}</div>
          <div style={{ width: 48 }} />
        </div>

        <div style={{ padding: '0 16px 8px', fontSize: 14, color: 'var(--text2)', flexShrink: 0 }}>
          {T.guessIntro}
        </div>

        <div className="sheet-body" style={{ padding: '4px 0' }}>
          {allSuspects.length === 0 && (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text2)', fontSize: 14 }}>
              Inga misstänkta hittades i uppdraget.
            </div>
          )}
          {allSuspects.map(b => (
            <button
              key={b.id}
              onClick={() => setSelected(s => s?.id === b.id ? null : b)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                width: '100%', margin: '6px 16px', padding: 14,
                background: selected?.id === b.id ? 'rgba(249,115,22,.08)' : 'var(--bg2)',
                border: selected?.id === b.id ? '2px solid var(--accent)' : '2px solid var(--border)',
                borderRadius: 12, cursor: 'pointer', textAlign: 'left',
                fontFamily: 'inherit', color: 'var(--text)',
                transition: 'border-color .15s, background .15s',
              }}
            >
              <SuspectAvatar b={b} size={48} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{b.suspect_name}</div>
                {b.suspect_role && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 1 }}>{b.suspect_role}</div>}
                {b.placeTitle && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>Hittad vid: {b.placeTitle}</div>}
              </div>
              {selected?.id === b.id && (
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5l3.5 3.5L11 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              )}
            </button>
          ))}
        </div>

        <div style={{ padding: '12px 16px 24px', flexShrink: 0 }}>
          <button
            className="btn btn-primary btn-block"
            style={{ background: selected ? '#e11d48' : undefined, marginBottom: 10 }}
            disabled={!selected || sending}
            onClick={() => submit(false)}
          >
            {sending ? 'Skickar…' : 'Bekräfta gissning'}
          </button>
          <button
            className="btn btn-secondary btn-block"
            disabled={sending}
            onClick={() => submit(true)}
            style={{ color: 'var(--text2)', fontSize: 14 }}
          >
            Hoppa över — visa svaret direkt
          </button>
        </div>
      </Modal>
    </>
  )
}

function SuspectAvatar({ b, size }) {
  const src = b.suspect_image_url || (b.suspect_image_id ? mediaUrl(b.suspect_image_id) : null)
  if (src) {
    return (
      <img
        src={src}
        alt={b.suspect_name}
        style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, background: 'var(--bg3)' }}
      />
    )
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'rgba(220,38,38,.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.35, color: 'var(--red-text)', flexShrink: 0,
    }}>
      {b.suspect_name?.[0] || '?'}
    </div>
  )
}

function FinalReportStep({ T, q, index, total, asgn, sess, answer, onClose }) {
  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <Modal onClose={onClose} label={T.reportTitle} className="sheet" style={{ maxHeight: '88vh' }}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <button className="sh-action" onClick={onClose}>Stäng</button>
          <div className="sheet-title">{T.reportTitle}</div>
          <div style={{ width: 48 }} />
        </div>
        <div style={{ padding: '0 16px 8px', fontSize: 13, color: 'var(--text2)' }}>
          {T.reportIntro} · Fråga {index + 2} av {total + 1}
        </div>
        <div className="sheet-body" style={{ padding: '4px 16px 24px' }}>
          <ContentBlock key={q.id} block={q} asgn={asgn} sess={sess} placeId={q.placeId}
            ans={null} canAnswer onAnswer={a => answer?.(q.placeId, q.id, a)} />
        </div>
      </Modal>
    </>
  )
}

function ResultView({ guess, allSuspects, onClose, onLeave, T, report = [] }) {
  const culprit = allSuspects.find(b => b.id === guess.culprit_block_id) || allSuspects.find(b => b.suspect_name === guess.culprit_name)

  return (
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <Modal onClose={onClose} label="Resultat" className="sheet" style={{ maxHeight: '88vh' }}>
        <div className="sheet-handle" />

        <div className="sheet-body" style={{ padding: '24px 16px 8px', textAlign: 'center' }}>
          {!guess.culprit_name && (
            <>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🔍</div>
              <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>Fallet är avslutat</div>
              <div style={{ fontSize: 15, color: 'var(--text2)', marginBottom: 20 }}>
                {guess.skipped ? 'Det här uppdraget har inget facit för vem som är skyldig.' : `Du pekade ut ${guess.suspect_name}.`}
              </div>
            </>
          )}
          {guess.culprit_name && !guess.skipped && (
            <>
              <div style={{ fontSize: 40, marginBottom: 8 }}>{guess.is_correct ? '🎉' : T.wrongEmoji}</div>
              <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>
                {guess.is_correct ? T.rightTitle : T.wrongTitle}
              </div>
              <div style={{ fontSize: 15, color: 'var(--text2)', marginBottom: 20 }}>
                {guess.is_correct ? T.rightText(guess.culprit_name) : T.wrongText(guess.culprit_name)}
              </div>
            </>
          )}
          {guess.culprit_name && guess.skipped && (
            <>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🔍</div>
              <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>Svaret</div>
              <div style={{ fontSize: 15, color: 'var(--text2)', marginBottom: 20 }}>
                {guess.culprit_name} är skyldig.
              </div>
            </>
          )}

          {culprit && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
              background: guess.is_correct ? 'rgba(34,197,94,.06)' : 'var(--bg2)',
              border: `1px solid ${guess.is_correct ? 'rgba(34,197,94,.25)' : 'var(--border)'}`,
              borderRadius: 12, padding: 14, marginBottom: 16,
            }}>
              <SuspectAvatar b={culprit} size={52} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{culprit.suspect_name}</div>
                {culprit.suspect_role && <div style={{ fontSize: 13, color: 'var(--text2)' }}>{culprit.suspect_role}</div>}
              </div>
            </div>
          )}

          {report.length > 0 && (
            <div style={{ textAlign: 'left', marginBottom: 16, padding: '10px 14px', background: 'var(--bg2)', borderRadius: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--text2)', marginBottom: 6 }}>{T.reportTitle}</div>
              <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                {guess.is_correct ? '✅' : '⬜'} {T.reportWho}
                {report.map(({ q, a }) => (
                  <div key={q.id}>{a?.is_correct === true ? '✅' : a?.pending ? '⏳' : '⬜'} {q.title || q.body}</div>
                ))}
              </div>
            </div>
          )}

          {guess.explanation && (
            <div style={{
              textAlign: 'left', borderLeft: '3px solid var(--accent)',
              padding: '10px 14px', marginBottom: 16,
              background: 'var(--bg2)', borderRadius: '0 8px 8px 0',
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--accent-text)', marginBottom: 4 }}>Förklaring</div>
              <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6, fontStyle: 'italic' }}>{guess.explanation}</div>
            </div>
          )}
          {guess.culprit_audio_url && (
            <audio controls src={guess.culprit_audio_url} style={{ width: '100%', marginBottom: 16 }} />
          )}
        </div>

        <div style={{ padding: '8px 16px 28px', flexShrink: 0 }}>
          <button className="btn btn-primary btn-block" style={{ marginBottom: 10 }} onClick={onLeave}>
            Avsluta till startsidan
          </button>
          <button className="btn btn-secondary btn-block" onClick={onClose}>
            Stanna kvar och utforska
          </button>
        </div>
      </Modal>
    </>
  )
}
