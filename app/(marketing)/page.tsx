import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Bell, CalendarDays, FileText, ListMusic, ShieldCheck, Smartphone, type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { LANDING_CONTAINER } from '@/components/marketing/marketing-header'
import { LandingCtaButton } from '@/components/marketing/landing-cta-button'
import { ProductPreview } from '@/components/marketing/product-preview'
import { landingContactUrl, resolveLandingCta, type LandingCta } from '@/lib/marketing/cta'
import { publicChurchCreationEnabled } from '@/lib/onboarding/flags'
import { ROUTES } from '@/lib/routes'

const description = 'Monte a escala do bimestre, organize o repertório de cada culto com tom e cifra e avise a equipe automaticamente. Feito para ministérios de louvor.'

export const metadata: Metadata = {
  title: { absolute: 'Worship Flow — escala e repertório para ministérios de louvor' },
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Worship Flow',
    title: 'Worship Flow — escala e repertório para ministérios de louvor',
    description,
    images: [{ url: '/logo-512.png', width: 512, height: 512, alt: 'Worship Flow' }],
  },
  twitter: { card: 'summary', title: 'Worship Flow', description },
}

const features: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: CalendarDays,
    title: 'Escala do bimestre',
    text: 'Monte a escala de quintas, domingos e cultos especiais, revise e publique para toda a equipe de uma vez.',
  },
  {
    icon: ListMusic,
    title: 'Repertório por culto',
    text: 'Cada ministro organiza as músicas do seu culto, com tom, cifra e vídeo de referência no mesmo lugar.',
  },
  {
    icon: FileText,
    title: 'Cifra no tom certo',
    text: 'Abra a cifra direto no app, no tom definido para o culto, no ensaio ou no palco.',
  },
  {
    icon: Bell,
    title: 'Equipe sempre avisada',
    text: 'E-mails quando a escala é publicada e lembretes 7 dias e 1 dia antes. Compartilhe no WhatsApp e sincronize com o Google Agenda.',
  },
  {
    icon: ShieldCheck,
    title: 'Cada um com sua função',
    text: 'Administradores montam a escala, ministros cuidam do repertório e a equipe de mídia consulta o que vai precisar.',
  },
  {
    icon: Smartphone,
    title: 'No celular',
    text: 'Funciona no navegador e pode ser instalado na tela inicial, sem baixar nada da loja de aplicativos.',
  },
]

const steps = [
  { title: 'Crie o ambiente da sua igreja', text: 'Cadastre a igreja e torne-se o administrador do ministério.' },
  { title: 'Convide a equipe', text: 'Cada integrante recebe um convite por e-mail e entra com o próprio login e função.' },
  { title: 'Publique escala e repertório', text: 'Monte o bimestre, publique e deixe os avisos chegarem sozinhos.' },
]

const faq = [
  {
    question: 'Preciso instalar alguma coisa?',
    answer: 'Não. O Worship Flow funciona no navegador do celular ou do computador. Se quiser, você pode adicioná-lo à tela inicial para abrir como um aplicativo.',
  },
  {
    question: 'Cada pessoa da equipe precisa de uma conta?',
    answer: 'Sim. Cada integrante recebe um convite por e-mail e entra com o próprio login. Assim cada um vê a sua escala e só o que a sua função permite.',
  },
  {
    question: 'Os dados da minha igreja ficam separados das outras igrejas?',
    answer: 'Sim. Cada igreja tem um ambiente isolado, e os integrantes só veem as informações das igrejas das quais participam.',
  },
  {
    question: 'Posso participar de mais de uma igreja?',
    answer: 'Sim. Com a mesma conta você pode fazer parte de mais de uma igreja e escolher qual quer acessar.',
  },
  {
    question: 'Quanto custa?',
    answer: 'Estamos finalizando os planos. Assim que estiverem definidos, os valores aparecem na seção de planos desta página.',
  },
]

const plansMessage: Record<LandingCta['kind'], string> = {
  signup: 'Enquanto isso, você já pode cadastrar o ministério da sua igreja.',
  contact: 'Enquanto isso, fale com a gente para levar o Worship Flow ao ministério da sua igreja.',
  unavailable: 'Os valores aparecem aqui assim que estiverem definidos.',
}

export default function LandingPage() {
  const cta = resolveLandingCta({ creationEnabled: publicChurchCreationEnabled(), contactUrl: landingContactUrl() })

  return (
    <main id="conteudo">
      {/* ── Hero ── */}
      <section className="border-b border-border">
        <div className={`${LANDING_CONTAINER} grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-24`}>
          <div className="max-w-xl">
            <Badge variant="secondary" className="mb-5">Para ministérios de louvor</Badge>
            <h1 className="text-balance text-4xl font-bold leading-tight text-foreground sm:text-5xl">
              Escala, repertório e cifras do ministério em um só lugar
            </h1>
            <p className="mt-5 text-pretty text-lg text-muted-foreground">
              Monte a escala do bimestre, organize as músicas de cada culto e avise a equipe automaticamente,
              sem planilha e sem depender de mensagens perdidas no grupo.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LandingCtaButton cta={cta} />
              <Button asChild variant="outline" size="lg" className="h-12 min-h-11 px-6 text-base">
                <a href="#planos">Ver planos</a>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Já faz parte de uma equipe?{' '}
              <Link href={ROUTES.AUTH_LOGIN} className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
                Entrar
              </Link>
            </p>
          </div>
          <ProductPreview />
        </div>
      </section>

      {/* ── Recursos ── */}
      <section id="recursos" aria-labelledby="recursos-titulo" className="scroll-mt-20 py-16 sm:py-20">
        <div className={LANDING_CONTAINER}>
          <div className="max-w-2xl">
            <h2 id="recursos-titulo" className="text-balance text-3xl font-bold text-foreground">
              Tudo o que o ministério usa na semana do culto
            </h2>
            <p className="mt-3 text-pretty text-muted-foreground">
              Da montagem da escala até a cifra aberta no palco, cada pessoa encontra o que precisa sem perguntar no grupo.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(feature => (
              <li key={feature.title} className="rounded-xl border border-border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Como funciona ── */}
      <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="scroll-mt-20 border-y border-border bg-card py-16 sm:py-20">
        <div className={LANDING_CONTAINER}>
          <h2 id="como-funciona-titulo" className="text-balance text-3xl font-bold text-foreground">Como funciona</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 md:flex-col">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background text-base font-semibold tabular-nums text-foreground">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Planos (WF-49 Fase 3: preços entram pelo catálogo aprovado no WF-37) ── */}
      <section id="planos" aria-labelledby="planos-titulo" className="scroll-mt-20 py-16 sm:py-20">
        <div className={LANDING_CONTAINER}>
          <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center sm:p-10">
            <h2 id="planos-titulo" className="text-balance text-3xl font-bold text-foreground">Planos</h2>
            <p className="mt-3 text-pretty text-muted-foreground">
              Estamos finalizando os planos e preços. {plansMessage[cta.kind]}
            </p>
            <div className="mt-6 flex justify-center">
              <LandingCtaButton cta={cta} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Perguntas frequentes ── */}
      <section id="perguntas" aria-labelledby="perguntas-titulo" className="scroll-mt-20 border-t border-border bg-card py-16 sm:py-20">
        <div className={`${LANDING_CONTAINER} max-w-3xl`}>
          <h2 id="perguntas-titulo" className="text-balance text-3xl font-bold text-foreground">Perguntas frequentes</h2>
          <Accordion type="single" collapsible className="mt-8">
            {faq.map((item, index) => (
              <AccordionItem key={item.question} value={`pergunta-${index}`}>
                <AccordionTrigger className="min-h-11 text-left text-base">{item.question}</AccordionTrigger>
                <AccordionContent className="text-pretty text-base leading-relaxed text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ── Chamada final ── */}
      <section aria-labelledby="chamada-final-titulo" className="py-16 sm:py-20">
        <div className={`${LANDING_CONTAINER} text-center`}>
          <h2 id="chamada-final-titulo" className="text-balance text-3xl font-bold text-foreground">
            Menos tempo organizando, mais tempo ensaiando
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">
            Leve a escala e o repertório do seu ministério para um lugar que toda a equipe consegue acompanhar.
          </p>
          <div className="mt-8 flex justify-center">
            <LandingCtaButton cta={cta} />
          </div>
        </div>
      </section>
    </main>
  )
}
