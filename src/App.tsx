import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ThemeProvider } from './components/ThemeProvider'
import { Onboarding } from './components/Onboarding'
import { useStore } from './store'
import Dashboard from './pages/Dashboard'
import ListEditor from './pages/ListEditor'
import ScanPage from './pages/ScanPage'
import StudyPage from './pages/StudyPage'
import ChatPage from './pages/ChatPage'
import SettingsPage from './pages/SettingsPage'
import KlassenPage from './pages/KlassenPage'
import UpgradePage from './pages/UpgradePage'

export default function App() {
  const { settings } = useStore()

  return (
    <ThemeProvider>
      {!settings.profile.onboarded ? (
        <Onboarding />
      ) : (
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/liste/:listId" element={<ListEditor />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/klassen" element={<KlassenPage />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="/lernen" element={<StudyPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/einstellungen" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      )}
    </ThemeProvider>
  )
}
