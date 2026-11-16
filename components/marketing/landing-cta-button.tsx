import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { LandingCta } from '@/lib/marketing/cta'

// Renders the landing's main call to action according to WF-38 availability.
export function LandingCtaButton({ cta, size = 'lg', className }: {
  cta: LandingCta
  size?: 'default' | 'lg'
  className?: string
}) {
  const classes = cn('min-h-11', size === 'lg' && 'h-12 px-6 text-base', className)

  if (cta.kind === 'unavailable') {
    return <p className={cn('text-sm font-medium text-muted-foreground', className)}>{cta.label}</p>
  }

  if (cta.kind === 'contact') {
    const external = cta.href.startsWith('https:')
    return (
      <Button asChild size={size} className={classes}>
        <a href={cta.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {cta.label}
          <ArrowRight aria-hidden="true" />
        </a>
      </Button>
    )
  }

  return (
    <Button asChild size={size} className={classes}>
      <Link href={cta.href}>
        {cta.label}
        <ArrowRight aria-hidden="true" />
      </Link>
    </Button>
  )
}
