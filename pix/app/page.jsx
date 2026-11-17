'use client'

import { useEffect, useRef, useState } from 'react'

function farthestCorner(bounds, x, y) {
  const margin = 14
  const right = Math.max(margin, document.documentElement.clientWidth - bounds.width - margin)
  const bottom = Math.max(margin, document.documentElement.clientHeight - bounds.height - margin)
  const corners = [
    { left: margin, top: margin },
    { left: right, top: margin },
    { left: margin, top: bottom },
    { left: right, top: bottom },
  ]
  const distance = ({ left, top }) =>
    Math.hypot(left + bounds.width / 2 - x, top + bounds.height / 2 - y)

  return corners.reduce((best, corner) => distance(corner) > distance(best) ? corner : best)
}

export default function PixPage() {
  const [showPix, setShowPix] = useState(false)
  const [noPosition, setNoPosition] = useState(null)
  const noButton = useRef(null)
  const result = useRef(null)
  const hasEscaped = noPosition !== null

  function dodgePointer(event) {
    event.preventDefault()
    setNoPosition(farthestCorner(
      event.currentTarget.getBoundingClientRect(),
      event.clientX,
      event.clientY,
    ))
  }

  function dodgeFromCurrentPosition() {
    const bounds = noButton.current.getBoundingClientRect()
    setNoPosition(farthestCorner(
      bounds,
      bounds.left + bounds.width / 2,
      bounds.top + bounds.height / 2,
    ))
  }

  useEffect(() => {
    if (!hasEscaped || showPix) return

    window.addEventListener('resize', dodgeFromCurrentPosition)
    return () => window.removeEventListener('resize', dodgeFromCurrentPosition)
  }, [hasEscaped, showPix])

  useEffect(() => {
    if (showPix) result.current.focus()
  }, [showPix])

  return (
    <main>
      {showPix ? (
        <section id="result" ref={result} tabIndex={-1} aria-labelledby="pix-label">
          <img src="/happy-cat.gif" width="200" height="200" alt="Gatinho comemorando do meme Happy Happy Happy" />
          <h2 id="pix-label">Chave Pix</h2>
          <p>07791899906</p>
        </section>
      ) : (
        <section>
          <h1>Você deseja me fazer um pix?</h1>
          <div className="actions">
            <button id="yes" type="button" onClick={() => setShowPix(true)}>SIM</button>
            <span className="no-slot">
              <button
                id="no"
                type="button"
                ref={noButton}
                className={hasEscaped ? 'escaped' : undefined}
                style={noPosition ?? undefined}
                onPointerEnter={dodgePointer}
                onPointerDown={dodgePointer}
                onClick={dodgeFromCurrentPosition}
              >
                NÃO
              </button>
            </span>
          </div>
        </section>
      )}
    </main>
  )
}
