import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { authClient } from './auth-client'

vi.mock('./auth-client', () => ({
  authClient: {
    useSession: vi.fn(),
    signIn: { social: vi.fn() },
    signOut: vi.fn(),
  },
}))

const useSession = vi.mocked(authClient.useSession) as unknown as ReturnType<typeof vi.fn>

beforeEach(() => {
  useSession.mockReset()
  useSession.mockReturnValue({ data: { user: { name: 'Ada' } }, isPending: false, error: null })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App cards', () => {
  it('shows the empty state before a card is added', () => {
    render(<App />)
    expect(screen.getByText(/no cards yet/i)).toBeInTheDocument()
  })

  it('shows a card in the list after it was added with the form', async () => {
    const card = { id: 'c1', question: 'What is CORS?', answer: 'Cross-Origin Resource Sharing', topic: 'web', known: false }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(card), { status: 201 })))
    render(<App />)

    const user = userEvent.setup()
    await user.type(screen.getByLabelText(/question/i), card.question)
    await user.type(screen.getByLabelText(/answer/i), card.answer)
    await user.click(screen.getByRole('button', { name: /add card/i }))

    expect(await screen.findByText('What is CORS?')).toBeInTheDocument()
    expect(screen.queryByText(/no cards yet/i)).not.toBeInTheDocument()
  })
})
