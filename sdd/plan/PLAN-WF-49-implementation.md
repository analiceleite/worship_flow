# Plano de implementação — WF-49

**Issue:** #60 — Criar página pública de apresentação e preços
**SPEC:** `sdd/spec/SPEC-WF-49-pagina-publica-precos.md` (a criar na Fase 0)
**Branch:** `feature/wf-49-pagina-publica`
**Estado:** Fases 1 e 2 implementadas (2026-11-15). Preços e cadastro aberto dependem de WF-37, WF-38/WF-46 e WF-43.

## Objetivo

Página pública com proposta de valor, planos e caminho para cadastro de novas igrejas, com preços vindos do modelo de cobrança (WF-37) e funil medido da visita até o primeiro uso (WF-33).

## Situação atual (inspeção 2026-11-15)

- Não existe `app/page.tsx`. Em `middleware.ts`, visitante sem sessão em `/` é redirecionado para `/auth/login`; usuário logado em `/` vai para a home do papel (admin → dashboard, mídia → repertório, demais → músicas). Esse segundo comportamento deve ser mantido.
- Cadastro de igreja já existe em `/auth/criar-igreja` (WF-04/WF-38), atrás do kill switch `WF38_PUBLIC_CHURCH_CREATION` (`lib/onboarding/flags.ts`), exposto ao navegador por `GET /api/onboarding/availability`. Comentário do flag: só abrir após WF-46 (rate limit de rotas públicas) validado em produção.
- Cota de 1 igreja por identidade com e-mail confirmado já está no banco (`scripts/045_wf38_public_church_quota.sql`).
- `churches.plan` existe (`text NOT NULL DEFAULT 'free'`), mas não há catálogo de planos, cobrança nem gateway de pagamento no código.
- Analytics: `components/privacy-aware-analytics.tsx` usa Vercel Analytics só com page views e **descarta tudo em `/auth/*`**, ou seja, hoje não é possível medir início/conclusão do cadastro. Não há eventos customizados (`track`).
- Metadados globais em `app/layout.tsx` estão específicos de uma igreja (`'Worship Flow - Igreja PV'`), inadequados para página pública/SEO. Não há `robots.ts` nem `sitemap.ts`.
- PWA: `start_url` é `/auth/login` (não muda), mas `public/sw.js` usa `caches.match('/')` como fallback offline de navegação. Se `/` virar a landing, o fallback offline dentro do app passaria a mostrar a página de vendas.
- Conteúdo estático versionado já tem precedente: `content/release-notes.json` (WF-34).
- Não foi possível ler WF-33, WF-37 e WF-43 durante a inspeção (`gh` indisponível). Conteúdo delas deve ser confirmado na Fase 0.

## Princípios

- Não publicar preço ou plano que não tenha sido aprovado em WF-37. Sem preço aprovado, a página mostra "em breve"/contato, nunca valor provisório.
- Não abrir cadastro público por esta página: quem decide é o flag do WF-38. A landing apenas respeita o estado.
- Nenhuma PII em analytics (mesma regra da SPEC WF-04 §15). Tokens de convite e e-mail nunca entram em URL de evento.
- Página majoritariamente Server Component, pouco JS, mobile-first, acessível (padrões WF-16).
- Não alterar o comportamento das rotas autenticadas nem do app instalado (PWA).

## Fase 0 — Decisões bloqueadoras e SPEC

- [ ] **D-01 URL:** landing em `/` (recomendado) ou em domínio/subdomínio separado. Recomendação: `/` no mesmo app, com `/#planos` para preços.
- [ ] **D-02 Fonte dos preços:** consumir o resultado de WF-37. Recomendação: catálogo versionado `content/pricing.json` (mesmo modelo do WF-34), com IDs de plano iguais aos valores de `churches.plan`.
- [ ] **D-03 Cobrança no cadastro:** confirmar com WF-37 se o MVP só registra o plano escolhido (sem pagamento) ou se exige checkout. Este plano assume **sem checkout**; checkout seria issue própria.
- [ ] **D-04 CTA com cadastro fechado:** quando o flag WF-38 estiver desligado, mostrar "Fale conosco" (WhatsApp/e-mail) ou lista de espera. Definir canal e quem atende.
- [ ] **D-05 Funil (WF-33):** definir etapas, ferramenta e armazenamento (ver Fase 5). Confirmar se Vercel Analytics com eventos customizados está disponível no plano contratado; caso contrário, eventos first-party no Supabase.
- [ ] **D-06 Consentimento/LGPD:** decidir se identificador anônimo de visitante (cookie first-party) exige aviso/consentimento. Termos de uso e política de privacidade precisam existir e ser linkados da página e do cadastro (pendência jurídica já citada na SPEC WF-04 §6.1).
- [ ] **D-07 Conteúdo:** proposta de valor, depoimentos (só reais e autorizados), capturas de tela reais sem dados de igreja verdadeiros, FAQ.
- [ ] **D-08 WF-43:** confirmar o que entrega e se bloqueia a publicação.
- [ ] Escrever `sdd/spec/SPEC-WF-49-pagina-publica-precos.md` com as decisões acima e critérios de aceite.

**Saída:** SPEC aprovada; lista explícita do que pode ir ao ar antes de WF-37.

## Fase 1 — Rota pública e infraestrutura (independe de WF-37)

- [x] Criar grupo `app/(marketing)/` com `layout.tsx` próprio (cabeçalho: logo, seções, "Entrar", CTA; rodapé). Termos e privacidade entram no rodapé quando existirem (D-06). Fora do `ApplicationShell`.
- [x] `app/(marketing)/page.tsx` em `/`.
- [x] `middleware.ts`: `pathname === ROUTES.HOME` pública **somente para visitante sem sessão** (correspondência exata). Usuário logado continua indo para a home do papel.
- [x] `ROUTES.LANDING_PLANS` (`/#planos`) em `lib/routes.ts`.
- [x] Metadados: layout raiz genérico (`title.template`, sem "Igreja PV", `metadataBase` via `lib/marketing/site-url.ts`); landing com Open Graph/Twitter card (imagem provisória `logo-512.png`).
- [x] `app/robots.ts` (indexa só `/`, bloqueia `/auth/`, `/api/`, `/platform/` e área logada) e `app/sitemap.ts`.
- [x] `public/sw.js`: navegação offline mostra página offline própria; `CACHE_NAME` → `v5`. Corrigido também o encadeamento `promise || fallback` (nunca chegava ao fallback).
- [x] Link "Conheça o Worship Flow e os planos" na tela de login.

**Notas da implementação (2026-11-15):**
- A página é estática (`○ /` no build). `WF38_PUBLIC_CHURCH_CREATION` e `WF49_CONTACT_URL` são lidos no build: mudar qualquer um exige novo deploy (na Vercel isso já acontece ao alterar variáveis).
- CTA (`lib/marketing/cta.ts`): flag ligado → "Cadastrar minha igreja"; desligado com `WF49_CONTACT_URL` (só `https:`/`mailto:`) → "Falar com a equipe"; sem contato → texto "Cadastro de novas igrejas em breve".

**Saída:** `/` público e indexável para visitantes, sem regressão para usuários logados e PWA.

## Fase 2 — Conteúdo e layout da página

Seções (ordem sugerida):

1. **Hero:** proposta de valor em uma frase + CTA principal (cadastro ou contato, conforme D-04) + CTA secundário "Ver planos".
2. **Problemas → soluções:** escala bimestral sem planilha, repertório com cifra e tom, lembretes por e-mail, app no celular (PWA), papéis (admin/ministro/mídia).
3. **Como funciona:** 3 passos (criar igreja → convidar equipe → publicar escala).
4. **Capturas de tela** reais (desktop e mobile), com dados fictícios.
5. **Planos** (Fase 3).
6. **FAQ** (Accordion já existente em `components/ui/accordion.tsx`).
7. **CTA final** + rodapé.

- [x] Componentes em `components/marketing/` reutilizando `Button`, `Badge`, `Accordion` e tokens do tema (claro/escuro).
- [x] Sem animações; sem imagens grandes. A prévia do produto é HTML (`product-preview.tsx`) com dados fictícios e legenda "Exemplo ilustrativo".
- [ ] Trocar a prévia ilustrativa por capturas reais do app com dados fictícios (D-07).
- [x] Acessibilidade: link "Pular para o conteúdo", hierarquia h1→h2→h3, `aria-labelledby` nas seções, alvos de toque ≥ 44px (exceto link inline no texto), FAQ com Radix (teclado).
- [x] Verificado com Chrome headless (desktop 1440px claro/escuro, mobile 390px): 200 em `/`, sem rolagem horizontal, FAQ abre, `/songs` sem sessão → login, `robots.txt`/`sitemap.xml` 200. Único erro de console: script do Vercel Analytics, que só existe na Vercel.
- Testes: `pnpm test:wf49` (17 testes).

**Saída:** página completa com placeholder de planos, pronta para receber preços.

## Fase 3 — Planos e preços (depende de WF-37)

- [ ] `content/pricing.json`: lista de planos com `id` (igual a `churches.plan`), nome, preço (centavos + moeda + período), limites, recursos, destaque, `status: draft | published`, `updatedAt`.
- [ ] `lib/pricing.ts`: schema `zod` validando o catálogo no build/servidor; filtra planos não publicados; formata preço em `pt-BR` (`Intl.NumberFormat`).
- [ ] `components/marketing/pricing-table.tsx`: cards responsivos, plano destacado, preços com `tabular-nums`, comparação de recursos legível no mobile.
- [ ] Sem nenhum plano publicado: seção mostra "Planos em breve" + CTA de contato, nunca valores provisórios.
- [ ] CTA de cada plano leva a `/auth/criar-igreja?plano=<id>`.

**Saída:** textos e preços vindos somente do catálogo aprovado em WF-37.

## Fase 4 — Caminho para o cadastro

- [ ] Landing lê `publicChurchCreationEnabled()` diretamente no servidor (sem fetch extra) e escolhe o CTA: cadastro aberto → "Cadastrar minha igreja"; fechado → contato/lista de espera (D-04).
- [ ] `/auth/criar-igreja` aceita `?plano=` validado contra o catálogo (valor inválido é ignorado), mostra o plano escolhido e permite trocar.
- [ ] Registrar o plano escolhido na criação da igreja. Se for gravado em `churches.plan`, criar migração nova (046+) ajustando `wf38_create_church_for_identity` para receber plano validado; se não houver cobrança no MVP (D-03), avaliar manter `free` e guardar apenas a "intenção de plano".
- [ ] Preservar parâmetros de origem (UTM) da landing até o fim do cadastro, sem colocá-los em logs de servidor.

**Saída:** visitante vai da landing ao cadastro com plano pré-selecionado, respeitando o kill switch do WF-38.

## Fase 5 — Funil medido (alinhar com WF-33)

Etapas propostas:

| Etapa | Onde acontece | Origem do evento |
|---|---|---|
| `landing_view` | `/` | cliente |
| `pricing_view` | seção de planos visível | cliente |
| `cta_click` (com `plan_id`) | landing | cliente |
| `signup_start` | `/auth/criar-igreja` | cliente |
| `account_created` / `email_confirmed` | cadastro | servidor |
| `church_created` | `wf38_create_church_for_identity` | servidor |
| `first_use` | primeiro valor real (ex.: primeira música cadastrada ou primeira escala publicada, definir em WF-33) | servidor |

- [ ] Identificador anônimo de visita (cookie first-party, sem PII), vinculado à igreja somente no momento da criação, para ligar visita → igreja → primeiro uso.
- [ ] Opção recomendada se Vercel Analytics não tiver eventos customizados: tabela `funnel_events` (sem e-mail/nome/token; `visitor_id`, `church_id` opcional, `step`, `plan_id`, `utm_*`, `created_at`), escrita apenas por `service_role` via rota com rate limit (reusar mecanismo do WF-46).
- [ ] Ajustar `privacy-aware-analytics.tsx` para continuar bloqueando `/auth/*` em page views, mas permitir os eventos explícitos do funil sem URL sensível.
- [ ] Consulta/visão para o admin da plataforma: conversão por etapa e por plano (pode ser SQL salvo no MVP).

**Saída:** funil mensurável da visita ao primeiro uso, sem PII.

## Fase 6 — Testes e validação

- [ ] `tests/wf49-landing.test.cjs` (padrão `node --test` do repositório):
  - `/` sem sessão responde 200; com sessão redireciona para a home do papel.
  - `/auth/*` continua `noindex`; `/` indexável; `robots`/`sitemap` corretos.
  - Catálogo: schema inválido falha; planos `draft` não aparecem; `?plano=` inválido é ignorado.
  - CTA muda conforme `WF38_PUBLIC_CHURCH_CREATION`.
- [ ] Teste de navegador (padrão `*.browser.test.cjs` com `playwright-core`): desktop 1440px e mobile 390px, clique no CTA de plano chega ao cadastro com o plano selecionado, tema claro/escuro.
- [ ] Funil: eventos gravados na ordem certa e sem PII (inspecionar payloads).
- [ ] PWA: app instalado continua abrindo em `/auth/login`; offline não mostra a landing.
- [ ] Lighthouse/Core Web Vitals da landing (meta: LCP < 2,5s em 4G, CLS < 0,1) e acessibilidade sem erros críticos.
- [ ] Adicionar script `test:wf49` ao `package.json`.

## Fase 7 — Publicação

- [ ] Deploy em duas etapas: (1) landing institucional com CTA de contato e "planos em breve"; (2) preços publicados após WF-37 e cadastro aberto após WF-38/WF-46 validados.
- [ ] Nota em `content/release-notes.json` apenas quando relevante para usuários existentes (WF-34).
- [ ] Atualizar SPEC com decisões finais e evidências no PR.

## Dependências

| Issue | O que bloqueia aqui |
|---|---|
| WF-37 | Textos, planos e preços (Fase 3) e decisão sobre checkout (D-03) |
| WF-38 | Cadastro público (já implementado atrás de flag) |
| WF-46 | Pré-condição para ligar o flag do WF-38 e para a rota pública de eventos |
| WF-43 | A confirmar (D-08) |
| WF-33 | Definição das etapas e da ferramenta do funil (Fase 5) |

## Riscos

- Mudar `/` afeta todo visitante sem sessão: links antigos para `/` deixam de cair direto no login. Mitigação: botão "Entrar" visível no topo da landing.
- Fallback offline do service worker apontando para `/` mostraria a landing no app; corrigir na Fase 1.
- Publicar preço antes de WF-37 cria compromisso comercial; o catálogo com `status` evita isso.
- Analytics de cadastro esbarra na regra atual de não rastrear `/auth/*`; eventos explícitos e sem URL resolvem sem enfraquecer a proteção.
- Cookie de visitante pode exigir aviso de privacidade (D-06).

## Estimativa grosseira

| Fase | Esforço |
|---|---|
| 0 — Decisões/SPEC | 0,5–1 dia (depende de respostas) |
| 1 — Rota e infra | 1 dia |
| 2 — Conteúdo/layout | 2–3 dias |
| 3 — Planos | 1 dia |
| 4 — Cadastro | 1 dia (+1 se houver migração de plano) |
| 5 — Funil | 2 dias |
| 6 — Testes | 1–2 dias |
