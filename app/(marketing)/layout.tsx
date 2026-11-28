import type { ReactNode } from 'react'
import { MarketingHeader } from '@/components/marketing/marketing-header'
import { MarketingFooter } from '@/components/marketing/marketing-footer'
import { landingContactUrl, resolveLandingCta } from '@/lib/marketing/cta'
import { publicChurchCreationEnabled } from '@/lib/onboarding/flags'

// WF-49: layout público, fora do ApplicationShell (sem menu lateral nem dados de sessão).
export default function MarketingLayout({ children }: { children: ReactNode }) {
  const cta = resolveLandingCta({ creationEnabled: publicChurchCreationEnabled(), contactUrl: landingContactUrl() })
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-3 focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>
      <MarketingHeader cta={cta} />
      <div className="flex-1">{children}</div>
      <MarketingFooter />
    </div>
  )
}
