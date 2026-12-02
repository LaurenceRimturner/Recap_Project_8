import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { authClient } from '../auth-client'

vi.mock('../auth-client', () => ({
  authClient: {
    useSession: vi.fn(),
    signIn: { social: vi.fn() },
    signOut: vi.fn(),
  },
}))

const useSession = vi.mocked(authClient.useSession) as unknown as ReturnType<typeof vi.fn>

function renderApp() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <App />
    </SWRConfig>,
  )
}

beforeEach(() => {
  useSession.mockReset()
  useSession.mockReturnValue({ data: { user: { id: 'u1', name: 'Ada' } }, isPending: false, error: null })
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response('[]', { status: 200 })))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App known filter', () => {
  it('loads all cards first, without a query', async () => {
    renderApp()

    expect(await screen.findByText(/no cards yet/i)).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/cards')
  })

  it('asks for known cards after choosing "Known"', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /show/i }), 'true')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?known=true')
  })

  it('asks for cards not known yet after choosing "Not known yet"', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /show/i }), 'false')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?known=false')
  })

  it('asks for all cards again after choosing "All"', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)
    const select = screen.getByRole('combobox', { name: /show/i })

    await userEvent.selectOptions(select, 'true')
    await userEvent.selectOptions(select, 'all')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards')
  })

  it('asks for the cards of one topic when a topic is typed', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.type(screen.getByLabelText(/filter by topic/i), 'web')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?topic=web')
  })

  it('combines the known filter and the topic filter', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /show/i }), 'false')
    await userEvent.type(screen.getByLabelText(/filter by topic/i), 'web')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?known=false&topic=web')
  })

  it('ignores spaces around the topic', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.type(screen.getByLabelText(/filter by topic/i), ' web ')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?topic=web')
  })

  it('asks for the cards of one topic when a topic is typed', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.type(screen.getByLabelText(/filter by topic/i), 'web')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?topic=web')
  })

  it('combines the known filter and the topic filter', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: /show/i }), 'false')
    await userEvent.type(screen.getByLabelText(/filter by topic/i), 'web')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?known=false&topic=web')
  })

  it('ignores spaces around the topic', async () => {
    renderApp()
    await screen.findByText(/no cards yet/i)

    await userEvent.type(screen.getByLabelText(/filter by topic/i), ' web ')

    expect(fetch).toHaveBeenLastCalledWith('/api/cards?topic=web')
  })
})
