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

// A fresh SWR cache per test, otherwise the cards of one test leak into the next.
function renderApp() {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <App />
    </SWRConfig>,
  )
}

beforeEach(() => {
  useSession.mockReset()
  useSession.mockReturnValue({ data: { user: { name: 'Ada' } }, isPending: false, error: null })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App card list', () => {
  it('shows a loading state while the cards are loading', () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(() => {})))
    renderApp()

    expect(screen.getByText(/loading cards/i)).toBeInTheDocument()
  })

  it('shows one card at a time from GET /api/cards and the next one after a click on Next', async () => {
    const cards = [
      { id: 'c1', question: 'What is CORS?', answer: 'Cross-Origin Resource Sharing', topic: '', known: false },
      { id: 'c2', question: 'What is SWR?', answer: 'stale-while-revalidate', topic: 'react', known: true },
    ]
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(cards), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    renderApp()

    expect(await screen.findByText(/What is CORS\?/)).toBeInTheDocument()
    expect(screen.queryByText(/What is SWR\?/)).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/cards')

    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getByText(/What is SWR\?/)).toBeInTheDocument()
    expect(screen.queryByText(/What is CORS\?/)).not.toBeInTheDocument()
  })

  it('shows an empty state when there are no cards', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })))
    renderApp()

    expect(await screen.findByText(/no cards yet/i)).toBeInTheDocument()
  })

  it('shows an error state when the backend answers with an error', async () => {
    const body = JSON.stringify({ error: 'boom' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: 500 })))
    renderApp()

    expect(await screen.findByText(/could not load the cards/i)).toBeInTheDocument()
    expect(screen.queryByText(/no cards yet/i)).not.toBeInTheDocument()
  })

  it('shows an error state when the backend cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    renderApp()

    expect(await screen.findByText(/could not load the cards/i)).toBeInTheDocument()
  })
})
