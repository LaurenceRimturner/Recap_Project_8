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
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(card), { status: 201 })))
    render(<App />)

    await fillAndSubmit()

    expect(await screen.findByText('What is CORS?')).toBeInTheDocument()
  })

  it('shows the message of the backend when the card is invalid', async () => {
    const body = JSON.stringify({ error: 'question is required, at most 200 characters' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: 400 })))
    render(<App />)

    await fillAndSubmit()

    expect(await screen.findByText('question is required, at most 200 characters')).toBeInTheDocument()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })
})
