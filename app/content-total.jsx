'use client'

import { useEffect, useState } from 'react'

const formatTotal = new Intl.NumberFormat('pt-BR')

export default function ContentTotal() {
  const [total, setTotal] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function readTotal() {
      try {
        const response = await fetch('/api/tabnews-total', {
          cache: 'no-store',
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(8000),
          ]),
        })
        const header = response.headers.get('x-pagination-total-rows')
        if (!response.ok || !header || !/^\d+$/.test(header)) {
          throw new Error('Total indisponível')
        }
        setTotal(Number(header))
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    }

    readTotal()
    return () => controller.abort()
  }, [])

  let countMessage = 'Consultando o total de conteúdos…'
  if (failed) countMessage = 'Total de conteúdos indisponível no momento.'

  return (
    <p className="total" role="status">
      {total === null ? (
        countMessage
      ) : (
        <>
          <strong>{formatTotal.format(total)}</strong> conteúdos publicados no
          TabNews
        </>
      )}
    </p>
  )
}
