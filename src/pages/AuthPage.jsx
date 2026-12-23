import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import HCaptcha from '@hcaptcha/react-hcaptcha'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordRuler from '../components/auth/PasswordRuler'
import Icon from '../components/Icon'
import PasswordInput from '../components/PasswordInput'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import Select from '../components/ui/Select'
import TextInput from '../components/ui/TextInput'
import { useAuth } from '../context/AuthContext'
import { signInWithEmail, signInWithGoogle, signUpWithEmail } from '../lib/auth'
import { COUNTRIES } from '../lib/countries'
import {
  formatPhoneNumberE164,
  getPasswordRequirements,
  isDisposableEmail,
  isPasswordValid,
  isValidPhoneNumber,
} from '../lib/validation'
import styles from './AuthPage.module.css'

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 60_000

function ModeTabs({ active }) {
  return (
    <nav className={styles.tabs} aria-label="Account access">
      <Link
        to="/signup"
        className={`${styles.tab} ${active === 'signup' ? styles.tabActive : ''}`}
        aria-current={active === 'signup' ? 'page' : undefined}
      >
        Sign up
      </Link>
      <Link
        to="/login"
        className={`${styles.tab} ${active === 'login' ? styles.tabActive : ''}`}
        aria-current={active === 'login' ? 'page' : undefined}
      >
        Log in
      </Link>
    </nav>
  )
}

function InlineError({ children }) {
  return (
    <p className={styles.inlineError} role="alert">
      <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
      <span>{children}</span>
    </p>
  )
}

function PasswordRequirements({ password }) {
  const requirements = getPasswordRequirements()
  if (!password) return null

  return (
    <ul className={styles.requirements}>
      {requirements.map((requirement) => {
        const met = requirement.test(password)
        return (
          <li key={requirement.id} className={met ? styles.met : styles.unmet}>
            <Icon name={met ? 'ti-check' : 'ti-x'} aria-hidden="true" />
            <span>{requirement.label}</span>
          </li>
        )
      })}
    </ul>
  )
}

function GoogleDivider() {
  return (
    <div className={styles.divider} aria-hidden="true">
      <span>or</span>
    </div>
  )
}

function LoginForm() {
  const { user, profile, loading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [captchaToken, setCaptchaToken] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [needsVerification, setNeedsVerification] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(null)
  const [now, setNow] = useState(Date.now())
  const captchaRef = useRef(null)
  const navigate = useNavigate()

  // Handles landing here already authenticated -- which now happens
  // on purpose: signUpWithEmail's emailRedirectTo and signInWithGoogle's
  // redirectTo both point at /login specifically (see auth.js for why),
  // so a confirmation-link click or a completed Google sign-in both
  // land here. Once AuthContext finishes picking up that session, this
  // moves the person forward instead of leaving them stuck looking at
  // a login form they don't need.
  useEffect(() => {
    if (authLoading || !user) return
    navigate(profile ? '/browse' : '/choose-role', { replace: true })
  }, [authLoading, user, profile, navigate])

  // Ticks once a second while locked out, purely so the countdown
  // message stays accurate and the form re-enables itself the moment
  // the lockout expires -- no page refresh needed.
  useEffect(() => {
    if (!lockedUntil) return
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [lockedUntil])

  const isLocked = lockedUntil !== null && now < lockedUntil
  const secondsRemaining = isLocked ? Math.ceil((lockedUntil - now) / 1000) : 0
  const minutes = Math.floor(secondsRemaining / 60)
  const seconds = secondsRemaining % 60
  const countdown = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setNeedsVerification(false)

    if (isLocked) return

    if (!captchaToken) {
      setError('Please complete the CAPTCHA before submitting.')
      return
    }

    setLoading(true)

    try {
      await signInWithEmail(email, password, captchaToken)
      setFailedAttempts(0)
      navigate('/browse')
    } catch (err) {
      if (err.code === 'email_not_confirmed') {
        setNeedsVerification(true)
      } else {
        setError('Incorrect email or password. Please try again.')

        const nextAttempts = failedAttempts + 1
        setFailedAttempts(nextAttempts)

        // Soft, client-side speed bump only -- see note above. Real
        // brute-force protection is server-side (Supabase rate limits
        // + CAPTCHA), not this.
        if (nextAttempts >= MAX_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCKOUT_MS)
          setNow(Date.now())
        }
      }

      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleLogin() {
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AuthLayout>
      <div className={styles.inner}>
        <ModeTabs active="login" />

        <header className={styles.headingBlock}>
          <p className={styles.eyebrow}>Account access</p>
          <h1 className={styles.title}>
            Welcome <em className={styles.accent}>back</em>
          </h1>
          <p className={styles.lead}>
            Log in to browse portfolios and message decorators directly.
          </p>
        </header>

        {needsVerification && (
          <p className={styles.notice} role="status">
            This account exists, but its email hasn't been verified yet.
            Check your inbox for the verification link before logging in.
          </p>
        )}

        {isLocked && (
          <div className={styles.ticket} role="status" aria-live="polite">
            <div className={styles.ticketMain}>
              <div className={styles.ticketMetaRow}>
                <span className={styles.ticketStamp}>Locked</span>
                <span className={styles.ticketMeta}>Too many attempts</span>
              </div>
              <p className={styles.ticketTitle}>
                5 attempts used. Try again in {countdown}.
              </p>
              <p className={styles.ticketText}>
                Too many password mismatches on this email. Wait for the timer, or
                reset your password if you&apos;ve lost it.
              </p>
            </div>
            <div className={styles.ticketSide}>
              <span className={styles.ticketSideLabel}>Retry in</span>
              <strong className={styles.ticketTimer} aria-label={`${secondsRemaining} seconds remaining`}>
                {countdown}
              </strong>
              <span className={styles.ticketMeta}>
                {Math.min(failedAttempts, MAX_ATTEMPTS)} / {MAX_ATTEMPTS} used
              </span>
            </div>
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <TextInput
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={isLocked}
          />

          <Field
            id="login-password"
            label="Password"
            required
            disabled={isLocked}
          >
            <PasswordInput
              id="login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={isLocked}
            />
          </Field>

          <p className={styles.forgotRow}>
            <Link to="/forgot-password" className={styles.textLink}>
              Forgot password?
            </Link>
          </p>

          <div className={styles.captcha}>
            <HCaptcha
              ref={captchaRef}
              sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
              onVerify={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken(null)}
            />
          </div>

          {error && <InlineError>{error}</InlineError>}

          <Button
            type="submit"
            size="lg"
            loading={loading}
            disabled={isLocked}
            className={styles.submit}
          >
            {loading ? 'Logging in…' : 'Log in'}
          </Button>
        </form>

        <GoogleDivider />
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={handleGoogleLogin}
          className={styles.googleButton}
        >
          Continue with Google
        </Button>
      </div>
    </AuthLayout>
  )
}

function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [country, setCountry] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [captchaToken, setCaptchaToken] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const captchaRef = useRef(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (isDisposableEmail(email)) {
      setError("Please sign up with a permanent email address -- temporary/disposable emails aren't accepted.")
      return
    }

    if (!isPasswordValid(password)) {
      setError('Please meet all the password requirements below.')
      return
    }

    if (!country) {
      setError('Please select your country.')
      return
    }

    if (!phoneNumber) {
      setError('Please enter a phone number.')
      return
    }

    if (!isValidPhoneNumber(phoneNumber, country)) {
      setError('Please enter a valid phone number for the selected country.')
      return
    }

    if (!captchaToken) {
      setError('Please complete the CAPTCHA before submitting.')
      return
    }

    setLoading(true)

    try {
      await signUpWithEmail({
        email,
        password,
        country,
        // Stored as full E.164 ("+2348012345678"), not the raw local
        // input ("8012345678") -- a bare local number is ambiguous
        // outside its own country and isn't directly usable on its own.
        // isValidPhoneNumber already confirmed this parses cleanly.
        // Role and username are chosen on /choose-role after verifying.
        phoneNumber: formatPhoneNumberE164(phoneNumber, country),
        captchaToken,
      })
      setSubmitted(true)
    } catch (err) {
      setError(
        err.message && err.message !== '{}'
          ? err.message
          : 'Something went wrong creating your account. Please try again in a moment.'
      )
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSignup() {
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(
        err.message && err.message !== '{}'
          ? err.message
          : 'Something went wrong signing up with Google. Please try again.'
      )
    }
  }

  if (submitted) {
    return (
      <AuthLayout>
        <div className={styles.inner}>
          <ModeTabs active="signup" />

          <header className={styles.headingBlock}>
            <p className={styles.eyebrow}>Account created</p>
            <h1 className={styles.title}>
              Check your <em className={styles.accent}>inbox</em>
            </h1>
            <p className={styles.lead}>
              One last step before you can choose your role and set up your profile.
            </p>
          </header>

          <div className={styles.confirmCard} role="status">
            <span className={styles.stamp}>Verification sent</span>
            <p>
              We sent a verification link to <strong>{email}</strong>. Click it to
              activate your account, then come back and log in.
            </p>
          </div>

          <Button to="/login" size="lg" className={styles.submit}>
            Go to log in
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className={styles.inner}>
        <ModeTabs active="signup" />

        <header className={styles.headingBlock}>
          <p className={styles.eyebrow}>New account</p>
          <h1 className={styles.title}>
            Create your <em className={styles.accent}>account</em>
          </h1>
          <p className={styles.lead}>
            Verify your email first. You&apos;ll choose your role right after.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <TextInput
            id="signup-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Field id="signup-password" label="Password" required>
            <PasswordInput
              id="signup-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </Field>

          <PasswordRuler password={password} />
          <PasswordRequirements password={password} />

          <div className={styles.phoneRow}>
            <Select
              id="signup-country"
              label="Country"
              placeholder="Select country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
            />
            <TextInput
              id="signup-phone"
              label="Phone number"
              type="tel"
              inputMode="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="801 234 5678"
              required
              autoComplete="tel"
            />
          </div>

          <div className={styles.captcha}>
            <HCaptcha
              ref={captchaRef}
              sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
              onVerify={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken(null)}
            />
          </div>

          {error && <InlineError>{error}</InlineError>}

          <Button
            type="submit"
            size="lg"
            loading={loading}
            className={styles.submit}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <GoogleDivider />
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={handleGoogleSignup}
          className={styles.googleButton}
        >
          Continue with Google
        </Button>
      </div>
    </AuthLayout>
  )
}

// Props: mode: 'login' | 'signup'. Both routes render this same page
// shell with one real state at a time, switched by the stamped tabs.
function AuthPage({ mode }) {
  return mode === 'signup' ? <SignupForm /> : <LoginForm />
}

export default AuthPage
