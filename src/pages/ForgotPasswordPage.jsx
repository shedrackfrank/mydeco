import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import HCaptcha from '@hcaptcha/react-hcaptcha'
import AuthCard from '../components/auth/AuthCard'
import Icon from '../components/Icon'
import Button from '../components/ui/Button'
import TextInput from '../components/ui/TextInput'
import { requestPasswordReset } from '../lib/auth'
import styles from './ForgotPasswordPage.module.css'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [captchaToken, setCaptchaToken] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const captchaRef = useRef(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!captchaToken) {
      setError('Please complete the CAPTCHA before submitting.')
      return
    }

    setLoading(true)

    try {
      await requestPasswordReset(email, captchaToken)
      setSubmitted(true)
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } catch (err) {
      setError(err.message)
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setError(null)
    setResent(false)

    if (!captchaToken) {
      setError('Please complete the CAPTCHA before resending.')
      return
    }

    setResending(true)
    try {
      await requestPasswordReset(email, captchaToken)
      setResent(true)
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } catch (err) {
      setError(err.message)
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setResending(false)
    }
  }

  const footer = (
    <>
      <span>Remembered it?</span>
      <Link to="/login">Back to log in</Link>
    </>
  )

  if (submitted) {
    return (
      <AuthCard
        eyebrow="Password recovery"
        title={
          <>
            Check your <em className={styles.accent}>inbox</em>
          </>
        }
        footer={footer}
      >
        {/* Deliberately doesn't confirm whether an account exists --
            matches Supabase's own privacy-conscious behavior, so this
            form can't be used to check who's registered. */}
        <p className={styles.lead}>
          If an account exists for <strong>{email}</strong>, we&apos;ve sent a link
          to reset its password.
        </p>

        <div className={styles.confirmCard} role="status">
          <span className={styles.stamp}>Sent</span>
          <p className={styles.confirmText}>
            Not there? Check your spam folder before requesting another link.
          </p>
        </div>

        <div className={styles.captcha}>
          <HCaptcha
            ref={captchaRef}
            sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
          />
        </div>

        {resent && (
          <p className={styles.success} role="status">
            If that email has an account, another reset link is on its way.
          </p>
        )}

        {error && (
          <p className={styles.inlineError} role="alert">
            <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
            <span>{error}</span>
          </p>
        )}

        <Button
          type="button"
          variant="link"
          onClick={handleResend}
          loading={resending}
          className={styles.resendButton}
        >
          {resending ? 'Sending…' : 'Resend reset link'}
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      eyebrow="Password recovery"
      title={
        <>
          Forgot your <em className={styles.accent}>password</em>?
        </>
      }
      footer={footer}
    >
      <p className={styles.lead}>
        Enter your email and we&apos;ll send you a link to reset it.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <TextInput
          id="forgot-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <div className={styles.captcha}>
          <HCaptcha
            ref={captchaRef}
            sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
          />
        </div>

        {error && (
          <p className={styles.inlineError} role="alert">
            <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
            <span>{error}</span>
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          loading={loading}
          className={styles.submit}
        >
          {loading ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </AuthCard>
  )
}

export default ForgotPasswordPage
