import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Crown,
  Download,
  GraduationCap,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { PageHeader } from '../components/ui'

const FEATURES = [
  {
    icon: <GraduationCap className="size-5" />,
    title: 'Alle Lernmodi',
    text: 'Karteikarten, Abfrage, Lernzettel und Multiple Choice.',
  },
  {
    icon: <BookOpenCheck className="size-5" />,
    title: 'Unbegrenzte Lektionen',
    text: 'So viele Listen und Vokabeln, wie du brauchst.',
  },
  {
    icon: <Volume2 className="size-5" />,
    title: 'Vorlesen',
    text: 'Wörter und Übersetzungen mit der Stimme deines Browsers anhören.',
  },
  {
    icon: <Download className="size-5" />,
    title: 'Backup',
    text: 'Alle Listen und Lernstände als JSON sichern und wieder einlesen.',
  },
]

export default function UpgradePage() {
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader
        eyebrow="Vokabula Plus"
        title="Mehr Raum für deine Vokabeln."
        description="Alles, was du zum Lernen brauchst – ohne Abo und ohne versteckte Kosten."
      />

      <section className="relative overflow-hidden rounded-[28px] bg-linear-to-br from-accent to-accent-strong p-5 text-on-accent shadow-lg shadow-accent/25">
        <div className="absolute -right-8 -top-10 size-36 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <Crown className="size-7" />
          </span>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide">
              <Sparkles className="size-3" />
              Aktuell freigeschaltet
            </span>
            <h2 className="mt-2 text-[24px] font-black leading-tight">Alles inklusive.</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-on-accent/80">
              Vokabula ist ein lokales Lernprojekt. Alle Funktionen stehen dir kostenlos zur
              Verfügung – es gibt kein Abo.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/')}
          className="relative mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-surface text-[13px] font-extrabold text-ink transition hover:bg-surface/90"
        >
          Weiterlernen
          <ArrowRight className="size-4" />
        </button>
      </section>

      <section className="mt-4 space-y-2">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="card flex items-start gap-3 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
              {feature.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold">{feature.title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{feature.text}</p>
            </div>
            <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-ok-soft text-ok-ink">
              <Check className="size-3.5" />
            </span>
          </div>
        ))}
      </section>

      <section className="card mt-4 p-4">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-subtle">
          Gut zu wissen
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-muted">
          Deine Listen bleiben auf diesem Gerät. Es gibt keine Zahlungsdaten, keine Werbung und
          keinen Cloud-Zwang. Sichere deine Daten regelmäßig über „Import &amp; Export“.
        </p>
        <button
          onClick={() => navigate('/einstellungen')}
          className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-extrabold text-accent"
        >
          Zu den Einstellungen
          <ArrowRight className="size-3.5" />
        </button>
      </section>
    </div>
  )
}
