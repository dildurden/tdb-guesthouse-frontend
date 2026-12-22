import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { configureMockApi, resetMockApi } from './api'

const NOW = Date.parse('2026-12-22T10:00:00+05:30')

beforeEach(() => {
  configureMockApi({ minDelay: 0, maxDelay: 0, failureRate: 0, now: () => NOW })
  resetMockApi()
})

/** Stands in for the browser Back button. */
function BackButton() {
  const navigate = useNavigate()
  return <button onClick={() => navigate(-1)}>Back</button>
}

function renderAt(url: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[url]}>
        <BackButton />
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('P2 shareable filters', () => {
  it('opening a shared link shows the same guest house and night', async () => {
    renderAt('/?house=pamba&date=2026-12-25')
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toHaveValue('pamba'))
    expect(screen.getByLabelText('Night')).toHaveValue('2026-12-25')
    expect(await screen.findByRole('radio', { name: /Standard Non-AC/ })).toBeInTheDocument()
  })

  it('browser Back returns to the previous selection', async () => {
    renderAt('/?house=sannidhanam&date=2026-12-23')
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toHaveValue('sannidhanam'))

    await userEvent.selectOptions(screen.getByLabelText('Guest house'), 'pamba')
    expect(screen.getByLabelText('Guest house')).toHaveValue('pamba')

    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.getByLabelText('Guest house')).toHaveValue('sannidhanam'))
    expect(screen.getByLabelText('Night')).toHaveValue('2026-12-23')
  })

  it('falls back to a valid night when the link has a bad date', async () => {
    renderAt('/?house=pamba&date=1999-01-01')
    await waitFor(() => expect(screen.getByLabelText('Night')).toHaveValue('2026-12-22'))
  })
})
