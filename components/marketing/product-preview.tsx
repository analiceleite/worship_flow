import { CalendarDays, FileText, Youtube } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

// Ilustração do produto com dados fictícios. Substituir por capturas reais quando houver (D-07 do WF-49).
const team = [
  { role: 'Ministro', name: 'Ana' },
  { role: 'Violão', name: 'Lucas' },
  { role: 'Teclado', name: 'Marina' },
  { role: 'Bateria', name: 'Pedro' },
]

const songs = [
  { title: 'Canção de abertura', tone: 'G' },
  { title: 'Adoração', tone: 'D' },
  { title: 'Ministração', tone: 'Em' },
]

export function ProductPreview() {
  return (
    <figure
      role="img"
      aria-label="Exemplo ilustrativo: escala de domingo com a equipe escalada e o repertório do culto com tom e cifra"
      className="relative mx-auto w-full max-w-md"
    >
      <div aria-hidden="true" className="rounded-2xl border border-border bg-card p-4 shadow-lg sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Próximo culto</p>
            <p className="mt-1 flex items-center gap-2 text-base font-semibold text-foreground">
              <CalendarDays className="size-4 text-primary" />
              Domingo · 19h
            </p>
          </div>
          <Badge>Publicada</Badge>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {team.map(member => (
            <div key={member.role} className="rounded-lg border border-border bg-background px-3 py-2">
              <p className="text-xs text-muted-foreground">{member.role}</p>
              <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Repertório</p>
        <ol className="mt-2 divide-y divide-border rounded-lg border border-border bg-background">
          {songs.map((song, index) => (
            <li key={song.title} className="flex items-center gap-3 px-3 py-2.5">
              <span className="w-4 text-sm tabular-nums text-muted-foreground">{index + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{song.title}</span>
              <Badge variant="secondary" className="font-mono text-xs">{song.tone}</Badge>
              <FileText className="size-4 text-muted-foreground" />
              <Youtube className="size-4 text-muted-foreground" />
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">Exemplo ilustrativo</figcaption>
    </figure>
  )
}
