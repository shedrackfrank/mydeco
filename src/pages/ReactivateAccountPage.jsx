import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { AUTH_IMAGES } from '../components/auth/images'
import Icon from '../components/Icon'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ImageFrame from '../components/ui/ImageFrame'
import { useAuth } from '../context/AuthContext'
import { reactivateAccount, signOut } from '../lib/auth'
import { supabase } from '../lib/supabaseClient'
import styles from './ReactivateAccountPage.module.css'

const GRACE_PERIOD_DAYS = 30

function ReactivationAside({ username, counts }) {
  const rows = []
  if (typeof counts.portfolioItems === 'number') {
    rows.push({ label: 'Portfolio items', value: counts.portfolioItems })
  }
  if (typeof counts.conversations === 'number') {
    rows.push({ label: 'Conversations', value: counts.conversations })
  }

  return (
    <div className={styles.aside}>
      <div className={styles.asideTop} aria-hidden="true">
        <span className={styles.regMark}>+</span>
        <span className={styles.asideLabel}>Account archive</span>
      </div>

      <div className={styles.asideBody}>
        {rows.length > 0 && (
          <div className={styles.receipt}>
            <div className={styles.receiptHead}>
              <span>Restoration receipt</span>
              <span aria-hidden="true">+</span>
            </div>
            <p className={styles.receiptName}>{username}</p>
            <ul className={styles.receiptList}>
              {rows.map((row) => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                </li>
              ))}
            </ul>
            <p className={styles.receiptNote}>Kept while your account is paused.</p>
          </div>
        )}

        <figure className={styles.plate}>
          <ImageFrame
            src={AUTH_IMAGES.wedding}
            alt="A wedding table set with candles and warm florals."
            aspect="4 / 3"
            className={styles.plateFrame}
          />
        </figure>
      </div>

      <div className={styles.asideFoot} aria-hidden="true">
        <span>My Deco</span>
        <span className={styles.regMark}>+</span>
      </div>
    </div>
  )
}

function ReactivateAccountPage() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [counts, setCounts] = useState({ portfolioItems: null, conversations: null })

  const profileId = profile?.id
  const profileRole = profile?.role

  // Real counts of what is kept during the 30-day pause. Any count that
  // fails (or does not apply to this role) stays null and its row is skipped.
  useEffect(() => {
    if (!profileId) return undefined
    let active = true

    async function loadCounts() {
      const queries = [
        supabase
          .from('conversations')
          .select('id', { count: 'exact', head: true })
          .or(`customer_id.eq.${profileId},decorator_id.eq.${profileId}`),
      ]

      if (profileRole === 'decorator') {
        queries.push(
          supabase
            .from('portfolio_items')
            .select('id', { count: 'exact', head: true })
            .eq('decorator_id', profileId)
        )
      }

      const results = await Promise.allSettled(queries)
      if (!active) return

      const conversationsResult = results[0]
      const conversations = conversationsResult.status === 'fulfilled'
        && !conversationsResult.value.error
        && typeof conversationsResult.value.count === 'number'
        ? conversationsResult.value.count
        : null

      let portfolioItems = null
      if (profileRole === 'decorator') {
        const portfolioResult = results[1]
        if (
          portfolioResult.status === 'fulfilled'
          && !portfolioResult.value.error
          && typeof portfolioResult.value.count === 'number'
        ) {
          portfolioItems = portfolioResult.value.count
        }
      }

      setCounts({ portfolioItems, conversations })
    }

    loadCounts()
    return () => {
      active = false
    }
  }, [profileId, profileRole])

  if (!profile) return null

  const deactivatedAt = new Date(profile.deactivated_at)
  const deleteAt = new Date(deactivatedAt.getTime() + GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000)
  const daysLeft = Math.max(0, Math.ceil((deleteAt - Date.now()) / (24 * 60 * 60 * 1000)))

  async function handleReactivate() {
    setError(null)
    setLoading(true)
    try {
      await reactivateAccount(profile.id, profile.role)
      // Pulls the now-updated profile (deactivated_at is null again)
      // into AuthContext directly, so ProtectedRoute stops redirecting
      // here on the very next render instead of needing a full reload.
      await refreshProfile()
      navigate(profile.role === 'decorator' ? '/dashboard' : '/browse', { replace: true })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  async function handleConfirmDelete() {
    setDeleteDialogOpen(false)
    try {
      await handleSignOut()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AuthLayout
      aside={<ReactivationAside username={profile.username} counts={counts} />}
    >
      <div className={styles.inner}>
        <div className={styles.statusRow}>
          <span className={styles.statusStamp}>Account paused</span>
          {user?.email && <span className={styles.statusEmail}>{user.email}</span>}
        </div>

        <h1 className={styles.title}>
          Welcome back to <em className={styles.accent}>My Deco</em>.
        </h1>

        <div className={styles.daysCard}>
          <div className={styles.daysStamp}>
            <span className={styles.daysFigure}>{daysLeft}</span>
            <span className={styles.daysUnit}>{daysLeft === 1 ? 'day left' : 'days left'}</span>
          </div>
          <div className={styles.daysCopy}>
            <p className={styles.daysLabel}>Time left to reactivate</p>
            <p className={styles.daysText}>
              Your account was deactivated on {deactivatedAt.toLocaleDateString()}.
              Nothing is permanently removed until {deleteAt.toLocaleDateString()}.
            </p>
          </div>
        </div>

        {error && (
          <p className={styles.inlineError} role="alert">
            <Icon name="ti-alert-triangle" aria-hidden="true" className={styles.errorIcon} />
            <span>{error}</span>
          </p>
        )}

        <div className={styles.actions}>
          <Button
            type="button"
            size="lg"
            onClick={handleReactivate}
            loading={loading}
            className={styles.reactivateButton}
          >
            {loading ? 'Reactivating…' : 'Reactivate my account'}
          </Button>
          <button
            type="button"
            className={styles.deleteLink}
            onClick={() => setDeleteDialogOpen(true)}
            disabled={loading}
          >
            Delete permanently
          </button>
        </div>

        <p className={styles.scheduleNote}>
          Scheduled for permanent removal on {deleteAt.toLocaleDateString()} if not reactivated.
        </p>

        <ConfirmDialog
          open={deleteDialogOpen}
          title="Delete permanently?"
          description={`Your account is already scheduled for permanent deletion on ${deleteAt.toLocaleDateString()}, and nothing is removed sooner from here. Signing out keeps that schedule in place. Sign back in before then to reactivate.`}
          confirmLabel="Sign out"
          cancelLabel="Stay signed in"
          destructive
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteDialogOpen(false)}
        />
      </div>
    </AuthLayout>
  )
}

export default ReactivateAccountPage
