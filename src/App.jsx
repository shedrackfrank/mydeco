import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import BrowsePage from './pages/BrowsePage'
import ChatPage from './pages/ChatPage'
import ChooseRolePage from './pages/ChooseRolePage'
import DashboardPage from './pages/DashboardPage'
import DecoratorProfilePage from './pages/DecoratorProfilePage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import InboxPage from './pages/InboxPage'
import InfoPage from './pages/InfoPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import ReactivateAccountPage from './pages/ReactivateAccountPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import SettingsPage from './pages/SettingsPage'
import SignupPage from './pages/SignupPage'
import styles from './App.module.css'

const protectedPage = (page) => <ProtectedRoute>{page}</ProtectedRoute>

// Auth flow pages draw their own full-bleed surfaces, so the shared main
// wrapper must not add its default max width or padding.
const BLEED_ROUTES = new Set([
  '/signup',
  '/login',
  '/forgot-password',
  '/reset-password',
  '/choose-role',
  '/reactivate',
  '/browse',
])

// Decorator profiles are dynamic routes and draw their own full-bleed
// header and reviews band.
const BLEED_PREFIXES = ['/decorator/']

// Recovery pages show only the wordmark, with no footer navigation.
const WORDMARK_ONLY_ROUTES = new Set(['/forgot-password', '/reset-password'])

// Development-only styleguide; the dynamic import is removed from
// production builds because import.meta.env.DEV is statically false.
const StyleguidePage = import.meta.env.DEV
  ? lazy(() => import('./pages/StyleguidePage'))
  : null

// Split out from App so it has Router context. The shared Navbar renders
// on every route: signed out on "/" it becomes the landing header with
// in-page links, and on every other route it shows the signed-in nav.
function AppShell() {
  const location = useLocation()
  const isBleed = BLEED_ROUTES.has(location.pathname)
    || BLEED_PREFIXES.some((prefix) => location.pathname.startsWith(prefix))
  const hideFooter = WORDMARK_ONLY_ROUTES.has(location.pathname)

  return (
    <>
      <Navbar />
      <main className={isBleed ? styles.mainBleed : undefined}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Deliberately NOT wrapped in ProtectedRoute -- each of
              these runs its own lighter auth check instead.
              ProtectedRoute would redirect these visitors away
              before their special session (a password-recovery
              link, or a fresh Google sign-in with no profile row
              yet) has a chance to be handled correctly. */}
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/choose-role" element={<ChooseRolePage />} />

          <Route path="/browse" element={protectedPage(<BrowsePage />)} />
          <Route path="/decorator/:id" element={protectedPage(<DecoratorProfilePage />)} />
          <Route path="/dashboard" element={protectedPage(<DashboardPage />)} />
          <Route path="/inbox" element={protectedPage(<InboxPage />)} />
          <Route path="/chat/:conversationId" element={protectedPage(<ChatPage />)} />
          <Route path="/settings" element={protectedPage(<SettingsPage />)} />
          <Route path="/reactivate" element={protectedPage(<ReactivateAccountPage />)} />
          {/* Deliberately public -- FAQs/Privacy/Terms should be
              readable without an account, unlike every other page
              in this app. */}
          <Route path="/info" element={<InfoPage />} />
          {StyleguidePage && (
            <Route
              path="/styleguide"
              element={(
                <Suspense fallback={<p>Loading styleguide…</p>}>
                  <StyleguidePage />
                </Suspense>
              )}
            />
          )}
          {/* "/" is now the real front door, so an unmatched path goes
              there instead of straight to /login. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideFooter && <Footer />}
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App