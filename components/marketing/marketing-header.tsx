import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/routes'
import type { LandingCta } from '@/lib/marketing/cta'
import { LandingCtaButton } from '@/components/marketing/landing-cta-button'

export const LANDING_CONTAINER = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8'

const sections = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#planos', label: 'Planos' },
  { href: '#perguntas', label: 'Perguntas' },
]

export function MarketingHeader({ cta }: { cta: LandingCta }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] supports-[backdrop-filter]:bg-background/80 supports-[backdrop-filter]:backdrop-blur">
      <div className={`${LANDING_CONTAINER} flex h-16 items-center justify-between gap-4`}>
        <Link href={ROUTES.HOME} className="flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
            <img src="/logo.jpg" alt="" className="size-full object-contain" />
          </span>
          <span className="text-base font-semibold text-foreground">Worship Flow</span>
        </Link>

        <nav aria-label="Seções da página" className="hidden items-center gap-1 lg:flex">
          {sections.map(section => (
            <a
              key={section.href}
              href={section.href}
              className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="min-h-11">
            <Link href={ROUTES.AUTH_LOGIN}>Entrar</Link>
          </Button>
          {cta.kind !== 'unavailable' && (
            <LandingCtaButton cta={cta} size="default" className="hidden sm:inline-flex" />
          )}
        </div>
      </div>
    </header>
  )
}
