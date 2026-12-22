import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import * as api from './api'

// Wrap the real createBooking in a spy so we can count calls and read their arguments.
vi.mock('./api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api')>()
  return { ...actual, createBooking: vi.fn(actual.createBooking) }
})

const NOW = Date.parse('2026-12-22T10:00:00+05:30')
const PHONE = '9400018972'

beforeEach(() => {
  vi.mocked(api.createBooking).mockClear()
  api.configureMockApi({
    minDelay: 0,
    maxDelay: 0,
    failureRate: 0,
    lostResponseRatio: 0.5,
    now: () => NOW,
  })
  api.resetMockApi()
})

async function openForm(rooms = '2') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/?house=sannidhanam&date=2026-12-23']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await userEvent.click(await screen.findByRole('radio', { name: /Standard Non-AC/ }))
  await userEvent.type(screen.getByLabelText('Name'), 'Anil Kumar')
  await userEvent.type(screen.getByLabelText('Phone number'), PHONE)
  await userEvent.type(screen.getByLabelText('Number of rooms'), rooms)
}

const bookButton = () => screen.getByRole('button', { name: 'Book rooms' })
const keyOf = (call: number) => vi.mocked(api.createBooking).mock.calls[call][0].idempotencyKey

describe('P3 safe submit', () => {
  it('submitting twice in the same tick sends one request and creates one booking', async () => {
    await openForm()
    const form = bookButton().closest('form')!
    await act(async () => {
      fireEvent.submit(form)
      fireEvent.submit(form)
    })
    expect(await screen.findByRole('status')).toHaveTextContent(/confirmed/)
    expect(api.createBooking).toHaveBeenCalledTimes(1)
    expect(await api.getBookings(PHONE)).toHaveLength(1)
  })

  it('keeps the form values after a failure, and a retry succeeds without a second booking', async () => {
    await openForm()
    // The server saves the booking but the response is lost.
    api.configureMockApi({ failureRate: 1, lostResponseRatio: 1 })
    await userEvent.click(bookButton())
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i)
    expect(screen.getByLabelText('Name')).toHaveValue('Anil Kumar')
    expect(screen.getByLabelText('Number of rooms')).toHaveValue(2)

    api.configureMockApi({ failureRate: 0 })
    expect(await api.getBookings(PHONE)).toHaveLength(1) // it really did reach the server

    await userEvent.click(bookButton())
    expect(await screen.findByRole('status')).toHaveTextContent(/confirmed/)
    expect(await api.getBookings(PHONE)).toHaveLength(1) // still one booking
    expect(keyOf(1)).toBe(keyOf(0)) // the retry reused the same idempotency key
  })

  it('uses a new key when the devotee changes the details before retrying', async () => {
    await openForm('2')
    api.configureMockApi({ failureRate: 1, lostResponseRatio: 0 }) // never reached the server
    await userEvent.click(bookButton())
    expect(await screen.findByRole('alert')).toBeInTheDocument()

    api.configureMockApi({ failureRate: 0 })
    await userEvent.clear(screen.getByLabelText('Number of rooms'))
    await userEvent.type(screen.getByLabelText('Number of rooms'), '1')
    await userEvent.click(bookButton())

    expect(await screen.findByRole('status')).toHaveTextContent(/1 x Standard Non-AC/)
    expect(keyOf(1)).not.toBe(keyOf(0))
    const bookings = await api.getBookings(PHONE)
    expect(bookings).toHaveLength(1)
    expect(bookings[0].rooms).toBe(1)
  })
})
