import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthCard from '../components/auth/AuthCard'
import PasswordRuler from '../components/auth/PasswordRuler'
import Icon from '../components/Icon'
import PasswordInput from '../components/PasswordInput'
import Button from '../components/ui/Button'
import Field from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'
import { updatePassword } from '../lib/auth'
import { getPasswordRequirements, isPasswordValid } from '../lib/validation'
import styles from './ResetPasswordPage.module.css'

function ResetPasswordPage() {
  const { user, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const navigate = useNavigate()

  const passwordRequirements = getPasswordRequirements()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!isPasswordValid(password)) {
      setError('Please meet all the password requirements below.')
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords don't match.")
      return
    }

    setSubmitting(true)
    try {
      await updatePassword(password)
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // AuthContext is still figuring out whether the reset link created a
  // valid session -- wait rather than flash the wrong screen.
  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <p>Loading...</p>
      </div>
    )
  }

  // No session means the link was invalid, already used, or expired --
  // Supabase reset links are one-time use.
  if (!user) {
    return (
      <AuthCard
        eyebrow="Password reset"
        title={
          <>
            This reset link isn&apos;t <em className={styles.accent}>valid</em>
          </>
        }
        footer={<Link to="/login">Back to log in</Link>}
      >
        <p className={styles.lead}>
          It may have already been used or expired. Request a new one from the{' '}
          <Link to="/forgot-password" className={styles.inlineLink}>
            forgot password page
          </Link>
          .
        </p>
      </AuthCard>
    )
  }

  if (done) {
    return (
      <AuthCard
        eyebrow="Password reset"
        title={
          <>
            Password <em className={styles.accent}>updated</em>
          </>
        }
      >
        <div className={styles.confirmCard} role="status">
          <span className={styles.stamp}>
            <Icon name="ti-check" aria-hidden="true" />
            Updated
          </span>
          <p className={styles.confirmText}>Your password has been changed.</p>
        </div>

        <Button
          type="button"
          size="lg"
          onClick={() => navigate('/login')}
          className={styles.submit}
        >
          Go to log in
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      eyebrow="New password"
      title={
        <>
          Set a <em className={styles.accent}>new</em> password
        </>
      }
    >
      <p className={styles.lead}>
        Meet the requirements below, then confirm your new password.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <Field id="reset-password" label="Password" required>
          <PasswordInput
            id="reset-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </Field>

        <PasswordRuler password={password} />

        {password.length > 0 && (
          <ul className={styles.requirements}>
            {passwordRequirements.map((requirement) => {
              const met = requirement.test(password)
              return (
                <li key={requirement.id} className={met ? styles.met : styles.unmet}>
                  <Icon name={met ? 'ti-check' : 'ti-x'} aria-hidden="true" />
                  <span>{requirement.label}</span>
                </li>
              )
            })}
          </ul>
        )}

        <Field id="reset-confirm" label="Confirm password" required>
          <PasswordInput
            id="reset-confirm"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </Field>

        {error && (
          <p className={styles.inlineError} role="alert">
            <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
            <span>{error}</span>
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          className={styles.submit}
        >
          {submitting ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </AuthCard>
  )
}

export default ResetPasswordPage
