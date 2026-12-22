import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { configureMockApi, getBookings, resetMockApi } from './api'

const NOW = Date.parse('2026-12-22T10:00:00+05:30')

beforeEach(() => {
  configureMockApi({ minDelay: 0, maxDelay: 0, failureRate: 0, now: () => NOW })
  resetMockApi()
})

function renderApp(url = '/') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function chooseHouse(night?: string) {
  await screen.findByRole('option', { name: 'Sannidhanam Guest House' })
  await userEvent.selectOptions(screen.getByLabelText('Guest house'), 'sannidhanam')
  if (night) await userEvent.selectOptions(screen.getByLabelText('Night'), night)
}

describe('P1 room list and booking form', () => {
  it('booking 2 of 8 remaining rooms leaves 6', async () => {
    renderApp()
    await chooseHouse('2026-12-23')
    await userEvent.click(await screen.findByRole('radio', { name: /Standard Non-AC/ }))
    expect(screen.getByText('8 of 10 rooms remaining')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Name'), 'Anil Kumar')
    await userEvent.type(screen.getByLabelText('Phone number'), '9400018972')
    await userEvent.type(screen.getByLabelText('Number of rooms'), '2')
    await userEvent.click(screen.getByRole('button', { name: 'Book rooms' }))

    expect(await screen.findByText('6 of 10 rooms remaining')).toBeInTheDocument()
  })

  it('does not allow more rooms than remain', async () => {
    renderApp()
    await chooseHouse('2026-12-23')
    await userEvent.click(await screen.findByRole('radio', { name: /Standard Non-AC/ }))
    await userEvent.type(screen.getByLabelText('Name'), 'Anil Kumar')
    await userEvent.type(screen.getByLabelText('Phone number'), '9400018972')
    await userEvent.type(screen.getByLabelText('Number of rooms'), '9')
    await userEvent.click(screen.getByRole('button', { name: 'Book rooms' }))

    expect(await screen.findByText('You can book at most 8 rooms.')).toBeInTheDocument()
    expect(await getBookings('9400018972')).toHaveLength(0)
  })

  it('disables fully booked room types and nights whose check-in has passed', async () => {
    renderApp()
    await chooseHouse('2026-12-22')
    expect(await screen.findByRole('radio', { name: /Standard Non-AC/ })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /Deluxe AC/ })).toBeDisabled()
    expect(screen.getAllByText('Check-in time has passed').length).toBeGreaterThan(0)
  })
})
