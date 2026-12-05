import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  BookOpen,
  Home,
  Layers,
  MessageCircle,
  Search,
  Settings,
  Star,
} from 'lucide-react'
import { useStore } from '../store'
import { SearchDialog } from './SearchDialog'

function TabItem({
  to,
  icon,
  label,
  end,
}: {
  to: string
  icon: ReactNode
  label: string
  end?: boolean
}) {
  return (
    <NavLink to={to} end={end} className="group flex flex-col items-center gap-1 py-0.5">
      {({ isActive }) => (
        <>
          <span
            className={`grid h-8 w-12 place-items-center rounded-full transition ${
              isActive
                ? 'bg-accent-soft text-accent'
                : 'text-subtle group-hover:bg-surface-2 group-hover:text-ink'
            }`}
          >
            {icon}
          </span>
          <span
            className={`text-[12px] font-bold leading-none tracking-tight transition ${
              isActive ? 'text-accent' : 'text-subtle'
            }`}
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  )
}

const TABS = [
  { to: '/', label: 'Startseite', icon: <Home className="size-[19px]" />, end: true },
  { to: '/klassen', label: 'Klassen', icon: <Layers className="size-[19px]" /> },
  { to: '/upgrade', label: 'Upgrade', icon: <Star className="size-[19px]" /> },
  { to: '/einstellungen', label: 'Einstellungen', icon: <Settings className="size-[19px]" /> },
]

export function Layout({ children }: { children: ReactNode }) {
  const { settings } = useStore()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="app-screen bg-canvas">
      <div className="app-screen relative mx-auto flex w-full max-w-[var(--app-width)] flex-col bg-canvas lg:border-x lg:border-line/70 lg:shadow-[0_0_90px_-46px_rgba(70,40,20,0.55)]">
        <header
          data-app-header
          className="sticky top-0 z-20 flex items-center justify-between gap-2 bg-canvas/92 px-4 pb-3 pt-4 backdrop-blur-xl"
        >
          <NavLink to="/" className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-[13px] bg-accent text-on-accent shadow-md shadow-accent/25">
              <BookOpen className="size-[18px]" />
            </span>
            <span className="truncate text-[20px] font-black tracking-[-0.035em] text-ink">
              Vokabula
            </span>
            {settings.studyMode && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-extrabold uppercase tracking-wide text-accent">
                Fokus
              </span>
            )}
          </NavLink>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Vokabeln durchsuchen"
              className="grid size-9 place-items-center rounded-full text-ink transition hover:bg-surface-2"
            >
              <Search className="size-[19px]" />
            </button>
            <NavLink
              to="/chat"
              aria-label="KI-Chat öffnen"
              className={({ isActive }) =>
                `grid size-9 place-items-center rounded-full transition hover:bg-surface-2 ${
                  isActive ? 'text-accent' : 'text-ink'
                }`
              }
            >
              <MessageCircle className="size-[19px]" />
            </NavLink>
            <NavLink
              to="/einstellungen"
              aria-label="Profil und Einstellungen"
              className="grid size-9 place-items-center rounded-full bg-surface-2 text-[12px] font-black text-ink ring-1 ring-line transition hover:bg-surface-3"
            >
              {settings.profile.name.trim()
                ? settings.profile.name.trim().charAt(0).toUpperCase()
                : settings.profile.grade}
            </NavLink>
          </div>
        </header>

        <main
          data-app-main
          key={location.pathname}
          className="animate-page flex-1 px-4 pb-28 pt-1"
        >
          {children}
        </main>

        <nav
          data-app-nav
          className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[var(--app-width)] border-t border-line/80 bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_35px_-30px_rgba(70,40,20,0.55)] backdrop-blur-xl"
        >
          <div className="grid grid-cols-4 px-2 pb-1.5 pt-2">
            {TABS.map((tab) => (
              <TabItem key={tab.to} {...tab} />
            ))}
          </div>
        </nav>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
