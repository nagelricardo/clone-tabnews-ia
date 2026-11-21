'use client'

import { lazy, Suspense, useEffect, useState } from 'react'

const Confetti = lazy(() => import('react-confetti'))
const canvasStyle = { position: 'fixed', pointerEvents: 'none' }

export default function Celebration() {
  const [viewport, setViewport] = useState(null)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (finished) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function resize() {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }

    function updateMotion() {
      if (motion.matches) {
        window.removeEventListener('resize', resize)
        setViewport(null)
      } else {
        resize()
        window.addEventListener('resize', resize)
      }
    }

    updateMotion()
    motion.addEventListener('change', updateMotion)
    return () => {
      window.removeEventListener('resize', resize)
      motion.removeEventListener('change', updateMotion)
    }
  }, [finished])

  if (!viewport || finished) return null

  return (
    <Suspense fallback={null}>
      <Confetti
        {...viewport}
        aria-hidden="true"
        recycle={false}
        numberOfPieces={150}
        onConfettiComplete={() => setFinished(true)}
        style={canvasStyle}
      />
    </Suspense>
  )
}
