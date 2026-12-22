import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import * as api from './api'
import type { RoomType } from './api'

vi.mock('./api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api')>()
  return { ...actual, getRooms: vi.fn() }
})

const NOW = Date.parse('2026-12-22T10:00:00+05:30')

beforeEach(() => {
  api.configureMockApi({ minDelay: 0, maxDelay: 0, failureRate: 0, now: () => NOW })
})

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

const room = (id: string, name: string, guestHouseId: string): RoomType => ({
  id,
  guestHouseId,
  name,
  date: '2026-12-23',
  checkInTime: '2026-12-23T12:00:00+05:30',
  totalRooms: 5,
  remainingRooms: 5,
})

describe('P2 out-of-order responses', () => {
  it('a slow response for an earlier selection does not overwrite the current one', async () => {
    const slow = deferred<RoomType[]>() // Sannidhanam: answers last
    const fast = deferred<RoomType[]>() // Pamba: answers first
    vi.mocked(api.getRooms).mockImplementation((houseId) =>
      houseId === 'sannidhanam' ? slow.promise : fast.promise,
    )

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/?house=sannidhanam&date=2026-12-23']}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    // The devotee switches guest house while the first request is still in flight.
    await screen.findByRole('option', { name: 'Pamba Guest House' })
    await userEvent.selectOptions(screen.getByLabelText('Guest house'), 'pamba')

    await act(async () => fast.resolve([room('p1', 'Pamba Deluxe', 'pamba')]))
    expect(await screen.findByText('Pamba Deluxe')).toBeInTheDocument()

    // The older response now arrives late.
    await act(async () => slow.resolve([room('s1', 'Sannidhanam Suite', 'sannidhanam')]))

    expect(screen.queryByText('Sannidhanam Suite')).not.toBeInTheDocument()
    expect(screen.getByText('Pamba Deluxe')).toBeInTheDocument()
  })
})
