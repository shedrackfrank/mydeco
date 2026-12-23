import { useState, useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabaseClient'
import { isValidUsername, isValidPhoneNumber, formatPhoneNumberE164 } from '../lib/validation'
import { COUNTRIES } from '../lib/countries'
import Icon from '../components/Icon'
import ImageFrame from '../components/ui/ImageFrame'
import TextInput from '../components/ui/TextInput'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import { AUTH_IMAGES } from '../components/auth/images'
import styles from './ChooseRolePage.module.css'

function ChooseRolePage() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const [role, setRole] = useState(null)
  const [username, setUsername] = useState('')
  const [usernameStatus, setUsernameStatus] = useState('idle') // idle | checking | available | taken | invalid
  const [country, setCountry] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  // Carry over the country/phone captured at signup so they don't have to be
  // typed twice. They still pass through the same validation on submit.
  useEffect(() => {
    if (!user) return
    const metadata = user.user_metadata || {}
    if (metadata.country) setCountry((prev) => prev || metadata.country)
    if (metadata.phone_number) setPhoneNumber((prev) => prev || metadata.phone_number)
  }, [user])

  // Same debounced availability check as SignupPage -- all hooks stay
  // above the early returns below, since conditionally skipping a
  // hook call between renders is exactly what React's rules of hooks
  // forbid.
  useEffect(() => {
    if (!username) {
      setUsernameStatus('idle')
      return
    }
    if (!isValidUsername(username)) {
      setUsernameStatus('invalid')
      return
    }

    setUsernameStatus('checking')
    const timeout = setTimeout(async () => {
      try {
        const { data, error: rpcError } = await supabase.rpc('is_username_taken', {
          check_username: username,
        })
        if (rpcError) throw rpcError
        setUsernameStatus(data ? 'taken' : 'available')
      } catch {
        setUsernameStatus('idle')
      }
    }, 500)

    return () => clearTimeout(timeout)
  }, [username])

  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.loading}>Loading...</p>
      </div>
    )
  }

  // Not logged in at all -- shouldn't normally happen (Google sign-in
  // is what lands people here), but guard it anyway.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Already has a profile -- nothing left to choose, send them in.
  if (profile) {
    return <Navigate to="/browse" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!role) {
      setError('Please choose a role to continue.')
      return
    }

    if (!isValidUsername(username)) {
      setError('Username must be 3-20 characters: letters, numbers, underscores, and periods only.')
      return
    }

    if (usernameStatus === 'taken') {
      setError('That username is already taken. Please choose another.')
      return
    }

    if (!country) {
      setError('Please select your country.')
      return
    }

    if (role === 'decorator') {
      if (!phoneNumber) {
        setError('Please enter a phone number.')
        return
      }
      if (!isValidPhoneNumber(phoneNumber, country)) {
        setError('Please enter a valid phone number for the selected country.')
        return
      }
    }

    setSubmitting(true)

    const { error: insertError } = await supabase
      .from('user_profiles')
      .insert({
        id: user.id,
        role,
        username,
        country,
        // E.164 ("+2348012345678"), not the raw local input --
        // see the note in validation.js for why.
        phone_number: role === 'decorator' ? formatPhoneNumberE164(phoneNumber, country) : null,
      })

    if (insertError) {
      setError(insertError.message)
      setSubmitting(false)
      return
    }

    // Updates AuthContext immediately, so the navbar and every
    // ProtectedRoute check see the new profile without a page reload.
    await refreshProfile()
    navigate('/browse')
  }

  const statusMessage = (() => {
    if (usernameStatus === 'checking') return 'Checking availability…'
    if (usernameStatus === 'available') return 'Username available'
    if (usernameStatus === 'taken') return 'Username already taken'
    if (usernameStatus === 'invalid' && username.length > 0) {
      return '3-20 characters: letters, numbers, underscores, and periods only'
    }
    return ''
  })()

  const statusClass = {
    checking: styles.statusChecking,
    available: styles.statusAvailable,
    taken: styles.statusTaken,
    invalid: styles.statusInvalid,
  }[usernameStatus] || ''

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.headingBlock}>
          <p className={styles.eyebrow}>Account setup</p>
          <h1 className={styles.title}>
            Who are you <em className={styles.accent}>here</em> as?
          </h1>
          <p className={styles.lead}>
            Pick one role to finish setting up your profile.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <fieldset className={styles.roleSet}>
            <legend className={styles.srOnly}>Choose your role</legend>

            <div className={styles.roleGrid}>
              <label className={`${styles.roleCard} ${role === 'customer' ? styles.roleSelected : ''}`}>
                <input
                  className={styles.roleInput}
                  type="radio"
                  name="role"
                  value="customer"
                  checked={role === 'customer'}
                  onChange={() => setRole('customer')}
                />
                <span className={styles.roleInner}>
                  <span className={styles.roleTop}>
                    <span className={styles.roleIndex}>01 / Customer</span>
                    {role === 'customer' && (
                      <span className={styles.roleBadge}>
                        <Icon name="ti-check" aria-hidden="true" />
                        Selected
                      </span>
                    )}
                  </span>
                  <ImageFrame
                    src={AUTH_IMAGES.customer}
                    alt="A decorated celebration table ready for guests."
                    aspect="4 / 3"
                    className={styles.roleFrame}
                  />
                  <span className={styles.roleCopy}>
                    <span className={styles.roleTitle}>I&apos;m looking for a decorator</span>
                    <span className={styles.roleText}>
                      Browse real portfolios and message decorators directly to plan your event.
                    </span>
                  </span>
                </span>
              </label>

              <label className={`${styles.roleCard} ${role === 'decorator' ? styles.roleSelected : ''}`}>
                <input
                  className={styles.roleInput}
                  type="radio"
                  name="role"
                  value="decorator"
                  checked={role === 'decorator'}
                  onChange={() => setRole('decorator')}
                />
                <span className={styles.roleInner}>
                  <span className={styles.roleTop}>
                    <span className={styles.roleIndex}>02 / Decorator</span>
                    {role === 'decorator' && (
                      <span className={styles.roleBadge}>
                        <Icon name="ti-check" aria-hidden="true" />
                        Selected
                      </span>
                    )}
                  </span>
                  <ImageFrame
                    src={AUTH_IMAGES.decorator}
                    alt="Flowers being arranged at an event table in progress."
                    aspect="4 / 3"
                    className={styles.roleFrame}
                  />
                  <span className={styles.roleCopy}>
                    <span className={styles.roleTitle}>I&apos;m a decorator</span>
                    <span className={styles.roleText}>
                      Share your portfolio and talk to customers in one place.
                    </span>
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          {role && (
            <div className={styles.profileCard}>
              <h2 className={styles.profileTitle}>
                Finish your <em className={styles.accent}>profile</em>
              </h2>

              <div className={styles.fields}>
                <div className={styles.fieldGroup}>
                  <TextInput
                    id="choose-username"
                    label="Username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                  />
                  {statusMessage && (
                    <p className={`${styles.usernameStatus} ${statusClass}`} role="status">
                      {usernameStatus === 'available' && <Icon name="ti-check" aria-hidden="true" />}
                      {usernameStatus === 'taken' && <Icon name="ti-x" aria-hidden="true" />}
                      {usernameStatus === 'invalid' && <Icon name="ti-alert-triangle" aria-hidden="true" />}
                      <span>{statusMessage}</span>
                    </p>
                  )}
                </div>

                <Select
                  id="choose-country"
                  label="Country"
                  placeholder="Select your country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                  options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
                />

                {role === 'decorator' && (
                  <TextInput
                    id="choose-phone"
                    label="Phone number"
                    type="tel"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Phone number"
                    required
                    autoComplete="tel"
                  />
                )}
              </div>
            </div>
          )}

          {error && (
            <p className={styles.inlineError} role="alert">
              <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
              <span>{error}</span>
            </p>
          )}

          <div className={styles.footerBar}>
            <p className={styles.footerNote}>
              {role
                ? role === 'decorator'
                  ? 'Your phone number is only shown when you choose to share it.'
                  : 'You can update your profile later in Settings.'
                : 'Pick one role to continue.'}
            </p>
            <Button
              type="submit"
              size="lg"
              loading={submitting}
              disabled={!role || submitting}
              className={styles.continueButton}
            >
              {submitting ? 'Saving…' : 'Continue'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ChooseRolePage
