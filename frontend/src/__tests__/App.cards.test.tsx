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

// GET /api/cards answers with the cards saved so far, POST answers with `postResponse`.
function stubBackend(postResponse: () => Response, saved: unknown[] = []) {
  vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      const response = postResponse()
      if (response.ok) saved.push(await response.clone().json())
      return response
    }
    return new Response(JSON.stringify(saved), { status: 200 })
  }))
}

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText(/question/i), 'What is CORS?')
  await user.type(screen.getByLabelText(/answer/i), 'Cross-Origin Resource Sharing')
  await user.click(screen.getByRole('button', { name: /add card/i }))
}

beforeEach(() => {
  useSession.mockReset()
  useSession.mockReturnValue({ data: { user: { name: 'Ada' } }, isPending: false, error: null })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App cards', () => {
  it('shows a card in the list after it was added with the form', async () => {
    const card = { id: 'c1', question: 'What is CORS?', answer: 'Cross-Origin Resource Sharing', topic: '', known: false }
    stubBackend(() => new Response(JSON.stringify(card), { status: 201 }))
    renderApp()

    await fillAndSubmit()

    expect(await screen.findByText('What is CORS?')).toBeInTheDocument()
  })

  it('shows the message of the backend when the card is invalid', async () => {
    const body = JSON.stringify({ error: 'question is required, at most 200 characters' })
    stubBackend(() => new Response(body, { status: 400 }))
    renderApp()

    await fillAndSubmit()

    expect(await screen.findByText('question is required, at most 200 characters')).toBeInTheDocument()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })
})
