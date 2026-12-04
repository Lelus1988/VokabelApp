import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Plus,
  School,
  Sparkles,
  Target,
} from 'lucide-react'
import { useStore } from '../store'
import { PageHeader, ProgressBar } from '../components/ui'
import { getDifficulty } from '../lib/difficulty'
import { getLanguage } from '../lib/languages'
import { listMastery } from '../lib/session'
import { schoolLabel } from '../lib/settings'

export default function KlassenPage() {
  const { lists, progress, settings } = useStore()
  const navigate = useNavigate()
  const difficulty = getDifficulty(settings.profile, settings.stats)
  const totalWords = lists.reduce((sum, list) => sum + list.words.length, 0)
  const knownWords = lists.reduce(
    (sum, list) => sum + list.words.filter((word) => progress[word.id]?.known).length,
    0,
  )
  const percent = totalWords ? Math.round((knownWords / totalWords) * 100) : 0

  return (
    <div>
      <PageHeader
        eyebrow="Dein Profil"
        title="Klassen & Kurse"
        description="Dein Niveau passt sich an Klasse, Schulform und deine letzten Antworten an."
        actions={
          <Link
            to="/einstellungen"
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-[12px] font-extrabold text-ink ring-1 ring-line transition hover:bg-surface-2"
          >
            Profil bearbeiten
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <section className="relative overflow-hidden rounded-[28px] bg-linear-to-br from-accent to-accent-strong p-5 text-on-accent shadow-lg shadow-accent/20">
        <div className="absolute -right-10 -top-12 size-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-on-accent/70">
              Klasse {settings.profile.grade}
            </p>
            <h2 className="mt-1 text-[28px] font-black leading-none tracking-tight">
              {schoolLabel(settings.profile.schoolType)}
            </h2>
            <p className="mt-2 text-[12px] font-semibold text-on-accent/80">
              {settings.profile.languages
                .map((code) => `${getLanguage(code).flag} ${getLanguage(code).name}`)
                .join('  ·  ')}
            </p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <School className="size-6" />
          </span>
        </div>

        <div className="relative mt-5 rounded-2xl bg-black/10 p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-on-accent/80">Dein Fortschritt</span>
            <span>{percent}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] font-semibold text-on-accent/75">
            {knownWords} von {totalWords} Vokabeln gelernt
          </p>
        </div>
      </section>

      <section className="card mt-3 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
            <Target className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[14px] font-extrabold">Niveau {difficulty.label}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[10px] font-extrabold text-warn-ink">
                <Sparkles className="size-3" />
                automatisch
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">{difficulty.description}</p>
            <p className="mt-2 text-[10px] font-semibold text-subtle">
              {settings.stats.answered} Antworten ·{' '}
              {settings.stats.answered
                ? Math.round((settings.stats.correct / settings.stats.answered) * 100)
                : 0}
              % richtig
            </p>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[18px] font-black tracking-tight">Deine Kurse</h2>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-[11px] font-extrabold text-ink ring-1 ring-line transition hover:bg-surface-2"
          >
            <Plus className="size-3.5" />
            Neu
          </button>
        </div>

        {lists.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
              <BookOpen className="size-6" />
            </span>
            <p className="mt-3 text-sm font-extrabold">Noch kein Kurs angelegt</p>
            <p className="mt-1 text-xs text-muted">
              Lege auf der Startseite deine erste Lektion an.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-accent"
            >
              Zur Startseite
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {lists.map((list) => {
              const mastery = listMastery(list, progress)
              return (
                <div key={list.id} className="card p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-accent-soft text-accent">
                      <BookOpen className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-extrabold">{list.name}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-subtle">
                        {getLanguage(list.sourceLang).flag} {getLanguage(list.sourceLang).name} →{' '}
                        {getLanguage(list.targetLang).flag} {getLanguage(list.targetLang).name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-extrabold text-muted">
                      {mastery.percent}%
                    </span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar value={mastery.percent} />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/lernen?list=${list.id}`)}
                      disabled={!list.words.length}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent text-[12px] font-extrabold text-on-accent transition hover:bg-accent/90 disabled:opacity-40"
                    >
                      <GraduationCap className="size-4" />
                      Lernen
                    </button>
                    <button
                      onClick={() => navigate(`/liste/${list.id}`)}
                      className="inline-flex h-9 items-center justify-center rounded-xl bg-surface px-3 text-[12px] font-extrabold text-ink ring-1 ring-line transition hover:bg-surface-2"
                    >
                      Bearbeiten
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
