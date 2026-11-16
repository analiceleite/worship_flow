import { ROUTES } from '@/lib/routes'

// WF-49: chamada principal da página pública.
// A landing nunca abre o cadastro por conta própria: segue o kill switch do WF-38.
// Com cadastro fechado, oferece contato (WF49_CONTACT_URL, só no servidor) ou avisa que está em breve.

export type LandingCta =
  | { kind: 'signup'; href: string; label: string }
  | { kind: 'contact'; href: string; label: string }
  | { kind: 'unavailable'; label: string }

const ALLOWED_CONTACT_PROTOCOLS = new Set(['https:', 'mailto:'])

/** Aceita apenas https: ou mailto: bem formados; qualquer outro valor é ignorado. */
export function parseContactUrl(raw: string | undefined | null): string | null {
  const value = raw?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    if (!ALLOWED_CONTACT_PROTOCOLS.has(url.protocol)) return null
    if (url.protocol === 'mailto:' && !url.pathname.includes('@')) return null
    return url.toString()
  } catch {
    return null
  }
}

export function resolveLandingCta(options: { creationEnabled: boolean; contactUrl: string | null }): LandingCta {
  if (options.creationEnabled) {
    return { kind: 'signup', href: ROUTES.AUTH_CRIAR_IGREJA, label: 'Cadastrar minha igreja' }
  }
  if (options.contactUrl) {
    return { kind: 'contact', href: options.contactUrl, label: 'Falar com a equipe' }
  }
  return { kind: 'unavailable', label: 'Cadastro de novas igrejas em breve' }
}

export function landingContactUrl(): string | null {
  return parseContactUrl(process.env.WF49_CONTACT_URL)
}
