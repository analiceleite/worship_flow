const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const { test } = require('node:test')
const ts = require('typescript')

// WF-49: página pública de apresentação (Fases 1 e 2).

const root = path.resolve(__dirname, '..')
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8')

function load(relative, mocks = {}) {
  const filename = path.join(root, relative)
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }, fileName: filename,
  })
  const localRequire = createRequire(filename), module = { exports: {} }
  new Function('require', 'module', 'exports', outputText)(id => Object.hasOwn(mocks, id) ? mocks[id] : localRequire(id), module, module.exports)
  return module.exports
}

const { ROUTES } = load('lib/routes.ts')
const cta = load('lib/marketing/cta.ts', { '@/lib/routes': { ROUTES } })
const { siteUrl } = load('lib/marketing/site-url.ts')

test('contato aceita só https: e mailto: bem formados', () => {
  assert.equal(cta.parseContactUrl('https://wa.me/5511999999999'), 'https://wa.me/5511999999999')
  assert.equal(cta.parseContactUrl('  mailto:contato@exemplo.com  '), 'mailto:contato@exemplo.com')
  for (const invalid of [undefined, null, '', '   ', 'javascript:alert(1)', 'http://exemplo.com', 'mailto:', 'mailto:sem-arroba', 'data:text/html,x', 'exemplo.com']) {
    assert.equal(cta.parseContactUrl(invalid), null, String(invalid))
  }
})

test('a chamada principal segue o kill switch do WF-38', () => {
  const contact = 'https://wa.me/5511999999999'
  assert.deepEqual(cta.resolveLandingCta({ creationEnabled: true, contactUrl: contact }),
    { kind: 'signup', href: ROUTES.AUTH_CRIAR_IGREJA, label: 'Cadastrar minha igreja' })
  assert.deepEqual(cta.resolveLandingCta({ creationEnabled: false, contactUrl: contact }),
    { kind: 'contact', href: contact, label: 'Falar com a equipe' })
  assert.equal(cta.resolveLandingCta({ creationEnabled: false, contactUrl: null }).kind, 'unavailable')
})

test('a landing lê WF49_CONTACT_URL validado e o flag do servidor, sem variável pública', () => {
  const previous = process.env.WF49_CONTACT_URL
  try {
    process.env.WF49_CONTACT_URL = 'javascript:alert(1)'
    assert.equal(cta.landingContactUrl(), null)
    process.env.WF49_CONTACT_URL = 'mailto:contato@exemplo.com'
    assert.equal(cta.landingContactUrl(), 'mailto:contato@exemplo.com')
  } finally {
    if (previous === undefined) delete process.env.WF49_CONTACT_URL
    else process.env.WF49_CONTACT_URL = previous
  }
  for (const file of ['app/(marketing)/page.tsx', 'app/(marketing)/layout.tsx']) {
    const text = read(file)
    assert.match(text, /publicChurchCreationEnabled\(\)/, file)
    assert.doesNotMatch(text, /NEXT_PUBLIC_/, file)
    assert.doesNotMatch(text, /^'use client'/m, `${file} deve ser Server Component`)
  }
})

test('URL base malformada não quebra metadados, robots nem sitemap', () => {
  const previous = process.env.APP_BASE_URL
  try {
    process.env.APP_BASE_URL = 'não é url'
    assert.equal(siteUrl().origin, 'http://localhost:3000')
    process.env.APP_BASE_URL = 'https://worshipflow.example'
    assert.equal(siteUrl().origin, 'https://worshipflow.example')
  } finally {
    if (previous === undefined) delete process.env.APP_BASE_URL
    else process.env.APP_BASE_URL = previous
  }
})

test('robots indexa só a raiz e bloqueia autenticação, APIs e área logada', () => {
  const robots = load('app/robots.ts', { '@/lib/marketing/site-url': { siteUrl: () => new URL('https://worshipflow.example') } }).default()
  assert.equal(robots.rules.allow, '/$')
  for (const route of ['/api/', '/auth/', '/platform/', ROUTES.SONGS, ROUTES.REPERTOIRE, ROUTES.SCHEDULE, ROUTES.USERS, ROUTES.PROFILE, ROUTES.RELEASE_NOTES]) {
    assert.ok(robots.rules.disallow.includes(route), route)
  }
  assert.equal(robots.sitemap, 'https://worshipflow.example/sitemap.xml')
  const sitemap = load('app/sitemap.ts', { '@/lib/marketing/site-url': { siteUrl: () => new URL('https://worshipflow.example') } }).default()
  assert.deepEqual(sitemap.map(entry => entry.url), ['https://worshipflow.example/'])
})

test('metadados globais não citam uma igreja específica', () => {
  const layout = read('app/layout.tsx')
  assert.doesNotMatch(layout, /Igreja PV/)
  assert.match(layout, /template: '%s · Worship Flow'/)
})

test('a landing não publica preços antes do catálogo aprovado (WF-37)', () => {
  const page = read('app/(marketing)/page.tsx')
  assert.doesNotMatch(page, /R\$\s*\d/)
  assert.match(page, /id="planos"/)
})

test('o service worker nunca usa a landing como fallback offline', () => {
  const sw = read('public/sw.js')
  assert.doesNotMatch(sw, /caches\.match\('\/'\)/)
  assert.match(sw, /event\.request\.mode === 'navigate'[\s\S]*?offlinePage\(\)/)
  // `promise || fallback` nunca chega ao fallback; os fallbacks devem encadear com .then.
  assert.doesNotMatch(sw, /caches\.match\([^)]*\)\s*\|\|/)
})

test('o app instalado continua abrindo no login', () => {
  assert.match(read('app/manifest.ts'), /start_url: '\/auth\/login'/)
})
