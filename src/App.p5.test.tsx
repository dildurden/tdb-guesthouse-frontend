import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import { configureMockApi, getBookings, resetMockApi } from './api'
import { I18nProvider } from './i18n/I18nProvider'

const NOW = Date.parse('2026-12-22T10:00:00+05:30')
const PHONE = '9400018972'
const SHARED_LINK = '/?house=sannidhanam&date=2026-12-23' // Standard Non-AC has 8 of 10 left

beforeEach(() => {
  localStorage.clear()
  configureMockApi({ minDelay: 0, maxDelay: 0, failureRate: 0, now: () => NOW })
  resetMockApi()
})

afterEach(() => {
  localStorage.clear()
})

function renderApp(url = SHARED_LINK) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <I18nProvider>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[url]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nProvider>,
  )
}

describe('P5 keyboard use and screen readers', () => {
  it('completes the whole booking with the keyboard only and moves focus to the result', async () => {
    renderApp()

    // Space selects the focused room type (radio buttons are keyboard-native).
    const radio = await screen.findByRole('radio', { name: /Standard Non-AC/ })
    radio.focus()
    await userEvent.keyboard(' ')
    expect(radio).toBeChecked()

    // Fill the form with typing and Tab only, then submit with Enter.
    screen.getByLabelText('Name').focus()
    await userEvent.keyboard('Anil Kumar')
    await userEvent.tab()
    await userEvent.keyboard(PHONE)
    await userEvent.tab()
    await userEvent.keyboard('2{Enter}')

    const result = await screen.findByRole('status')
    expect(result).toHaveTextContent(/confirmed/)
    await waitFor(() => expect(result).toHaveFocus()) // focus lands on the confirmation
    expect(await getBookings(PHONE)).toHaveLength(1)
  })

  it('gives every control a name a screen reader announces', async () => {
    renderApp()
    await userEvent.click(await screen.findByRole('radio', { name: /Standard Non-AC/ }))

    expect(screen.getByRole('combobox', { name: 'Guest house' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Night' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Room type' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Phone number' })).toBeInTheDocument()
    expect(screen.getByRole('spinbutton', { name: 'Number of rooms' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Book rooms' })).toBeInTheDocument()
  })

  it('announces a booking error through an alert', async () => {
    renderApp()
    await userEvent.click(await screen.findByRole('radio', { name: /Standard Non-AC/ }))
    configureMockApi({ failureRate: 1, lostResponseRatio: 0 })
    await userEvent.type(screen.getByLabelText('Name'), 'Anil Kumar')
    await userEvent.type(screen.getByLabelText('Phone number'), PHONE)
    await userEvent.type(screen.getByLabelText('Number of rooms'), '2')
    await userEvent.click(screen.getByRole('button', { name: 'Book rooms' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i)
  })
})

describe('P5 English / Malayalam', () => {
  it('switches labels, buttons and date formatting, and remembers the choice', async () => {
    const view = renderApp()
    const room = await screen.findByRole('radio', { name: /Standard Non-AC/ })
    expect(room).toBeInTheDocument()
    expect(screen.getAllByText(/Check-in: 23 Dec 2026/).length).toBeGreaterThan(0)

    await userEvent.click(screen.getByRole('button', { name: 'മലയാളം' }))

    // Labels and buttons
    expect(screen.getByLabelText('അതിഥി മന്ദിരം')).toBeInTheDocument()
    expect(screen.getByLabelText('രാത്രി')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'എന്റെ ബുക്കിംഗുകൾ' })).toBeInTheDocument()
    expect(screen.getByText('മുറിയുടെ തരം')).toBeInTheDocument()
    expect(screen.queryByText('Room type')).not.toBeInTheDocument()

    // Names that come from the API are translated too
    expect(screen.getByRole('radio', { name: /സാധാരണ നോൺ-എസി/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'സന്നിധാനം അതിഥി മന്ദിരം' })).toBeInTheDocument()
    expect(screen.queryByText('Standard Non-AC')).not.toBeInTheDocument()

    // Dates follow the language: Malayalam month name instead of "Dec"
    const checkIn = screen.getAllByText(/ചെക്ക്-ഇൻ:/)[0]
    expect(checkIn).toHaveTextContent(/ഡിസം/)
    expect(checkIn).not.toHaveTextContent('Dec')

    // The page language is set for screen readers, and the choice is saved.
    expect(document.documentElement.lang).toBe('ml')
    expect(localStorage.getItem('lang')).toBe('ml')

    // A fresh visit starts in Malayalam.
    view.unmount()
    renderApp()
    expect(await screen.findByLabelText('അതിഥി മന്ദിരം')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'മലയാളം' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows form errors in Malayalam', async () => {
    renderApp()
    await userEvent.click(screen.getByRole('button', { name: 'മലയാളം' }))
    await userEvent.click(await screen.findByRole('radio', { name: /സാധാരണ നോൺ-എസി/ }))
    const form = screen.getByRole('button', { name: 'മുറികൾ ബുക്ക് ചെയ്യുക' })
    await userEvent.click(form)
    const nameField = screen.getByLabelText('പേര്')
    expect(nameField).toHaveAttribute('aria-invalid', 'true')
    expect(within(nameField.parentElement!).getByText(/ഭക്തന്റെ പേര്/)).toBeInTheDocument()
  })
})
