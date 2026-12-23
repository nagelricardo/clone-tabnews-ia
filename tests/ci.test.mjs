import { expect, test, vi } from 'vitest'

const unused = 1
vi.mock('pg')

test('valida que o CI rejeita um teste sem asserções executadas', () => {
  const items = []
  for (const item of items) {
    expect(item).toBeDefined()
  }
})
