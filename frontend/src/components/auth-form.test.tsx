import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForm } from './auth-form'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({}),
  }))
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('AuthForm — rendu', () => {
  it('affiche le titre Bienvenue par défaut (mode login)', () => {
    render(<AuthForm />)
    expect(screen.getByText('Bienvenue')).toBeInTheDocument()
  })

  it('affiche les champs email et mot de passe', () => {
    render(<AuthForm />)
    expect(screen.getByLabelText('Adresse e-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument()
  })

  it('affiche le titre Créer un compte avec initialMode signup', () => {
    render(<AuthForm initialMode="signup" />)
    expect(screen.getByRole('heading', { name: 'Créer un compte' })).toBeInTheDocument()
  })

  it('affiche le champ nom en mode signup', () => {
    render(<AuthForm initialMode="signup" />)
    expect(screen.getByLabelText('Nom complet')).toBeInTheDocument()
  })
})

describe('AuthForm — changement de mode', () => {
  it('bascule en mode signup via le tab', async () => {
    render(<AuthForm />)
    const tabs = screen.getAllByRole('button', { name: /inscrire/i })
    await userEvent.click(tabs[0])
    expect(screen.getByRole('heading', { name: 'Créer un compte' })).toBeInTheDocument()
  })

  it('bascule en mode reset via le lien mot de passe oublié', async () => {
    render(<AuthForm />)
    await userEvent.click(screen.getByRole('button', { name: /mot de passe oublié/i }))
    expect(screen.getByText('Récupération du mot de passe')).toBeInTheDocument()
  })

  it('revient au login depuis le mode reset', async () => {
    render(<AuthForm />)
    await userEvent.click(screen.getByRole('button', { name: /mot de passe oublié/i }))
    await userEvent.click(screen.getByRole('button', { name: /retour/i }))
    expect(screen.getByText('Bienvenue')).toBeInTheDocument()
  })
})

describe('AuthForm — validation', () => {
  it('affiche une erreur email requis à la soumission du formulaire vide', async () => {
    const { container } = render(<AuthForm />)
    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => {
      expect(screen.getByText("L'adresse e-mail est requise")).toBeInTheDocument()
    })
  })

  it('affiche une erreur pour un email invalide', async () => {
    render(<AuthForm />)
    const emailInput = screen.getByLabelText('Adresse e-mail')
    await userEvent.type(emailInput, 'pasunemail')
    fireEvent.blur(emailInput)
    await waitFor(() => {
      expect(screen.getByText('Veuillez saisir une adresse e-mail valide')).toBeInTheDocument()
    })
  })

  it('affiche une erreur mot de passe requis', async () => {
    const { container } = render(<AuthForm />)
    const emailInput = screen.getByLabelText('Adresse e-mail')
    await userEvent.type(emailInput, 'test@example.com')
    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => {
      expect(screen.getByText('Le mot de passe est requis')).toBeInTheDocument()
    })
  })

  it('en mode signup, affiche erreur si nom manquant', async () => {
    const { container } = render(<AuthForm initialMode="signup" />)
    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => {
      expect(screen.getByText('Le nom est requis')).toBeInTheDocument()
    })
  })
})

describe('AuthForm — toggle visibilité mot de passe', () => {
  it('le champ est de type password par défaut', () => {
    render(<AuthForm />)
    const input = screen.getByLabelText('Mot de passe') as HTMLInputElement
    expect(input.type).toBe('password')
  })

  it('devient type text après le clic sur afficher', async () => {
    render(<AuthForm />)
    const input = screen.getByLabelText('Mot de passe') as HTMLInputElement
    await userEvent.click(screen.getByRole('button', { name: /afficher le mot de passe/i }))
    expect(input.type).toBe('text')
  })

  it('repasse à type password après un second clic', async () => {
    render(<AuthForm />)
    const input = screen.getByLabelText('Mot de passe') as HTMLInputElement
    await userEvent.click(screen.getByRole('button', { name: /afficher le mot de passe/i }))
    await userEvent.click(screen.getByRole('button', { name: /masquer le mot de passe/i }))
    expect(input.type).toBe('password')
  })
})

describe('AuthForm — indicateur de force du mot de passe', () => {
  it('affiche Très faible pour un mot de passe court', async () => {
    render(<AuthForm initialMode="signup" />)
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'abc')
    expect(screen.getByText('Très faible')).toBeInTheDocument()
  })

  it('affiche Fort pour un mot de passe complexe', async () => {
    render(<AuthForm initialMode="signup" />)
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'Str0ng@Pass!')
    expect(screen.getByText('Fort')).toBeInTheDocument()
  })

  it('n\'affiche pas l\'indicateur en mode login', async () => {
    render(<AuthForm />)
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'abc')
    expect(screen.queryByText('Très faible')).not.toBeInTheDocument()
  })
})
