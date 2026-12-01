import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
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

beforeEach(() => {
  useSession.mockReset()
})

describe('App session states', () => {
  it('shows the login button when nobody is logged in', () => {
    useSession.mockReturnValue({ data: null, isPending: false, error: null })
    render(<App />)
    expect(screen.getByRole('button', { name: /login mit github/i })).toBeInTheDocument()
  })

  it('shows the name and a logout button when logged in', () => {
    useSession.mockReturnValue({
      data: { user: { name: 'Ada' } },
      isPending: false,
      error: null,
    })
    render(<App />)
    expect(screen.getByText('Ada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /login mit github/i })).not.toBeInTheDocument()
  })

  it('says the backend cannot be reached and does not show the login button', () => {
    useSession.mockReturnValue({ data: null, isPending: false, error: new Error('Failed to fetch') })
    render(<App />)
    expect(screen.getByText(/couldn't connect/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /login mit github/i })).not.toBeInTheDocument()
  })
})
