import Link from 'next/link'
import { ROUTES } from '@/lib/routes'
import { LANDING_CONTAINER } from '@/components/marketing/marketing-header'

// Termos de uso e política de privacidade entram aqui quando existirem (pendência D-06 do WF-49).
export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className={`${LANDING_CONTAINER} flex flex-col gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between`}>
        <p>© {new Date().getFullYear()} Worship Flow</p>
        <nav aria-label="Links do rodapé" className="flex flex-wrap gap-x-2">
          <a href="#planos" className="flex min-h-11 items-center px-2 hover:text-foreground">Planos</a>
          <a href="#perguntas" className="flex min-h-11 items-center px-2 hover:text-foreground">Perguntas</a>
          <Link href={ROUTES.AUTH_LOGIN} className="flex min-h-11 items-center px-2 hover:text-foreground">Entrar</Link>
        </nav>
      </div>
    </footer>
  )
}
