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

// A tiny backend: GET lists the card, PUT replaces it, like the real one.
function stubBackend() {
  let card = { id: 'c1', question: 'What is CORS?', answer: 'A rule of browsers', topic: '', known: false }
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'PUT') {
      card = { id: 'c1', ...JSON.parse(init.body as string) }
      return new Response(JSON.stringify(card), { status: 200 })
    }
    return new Response(JSON.stringify([card]), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  useSession.mockReset()
  useSession.mockReturnValue({ data: { user: { id: 'u1', name: 'Ada' } }, isPending: false, error: null })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App edit card', () => {
  it('shows the new text in the list after saving', async () => {
    const fetchMock = stubBackend()
    renderApp()
    await screen.findByText('What is CORS?')

    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))
    await userEvent.clear(screen.getByLabelText(/edit question/i))
    await userEvent.type(screen.getByLabelText(/edit question/i), 'What is SWR?')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(await screen.findByText('What is SWR?')).toBeInTheDocument()
    expect(screen.queryByText('What is CORS?')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/cards/c1', expect.objectContaining({ method: 'PUT' }))
  })

  it('keeps the card marked as known after the list was loaded again', async () => {
    stubBackend()
    renderApp()
    await screen.findByText('What is CORS?')

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(await screen.findByRole('checkbox', { name: /known/i })).toBeChecked()
  })
})
