import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchUserProfile } from '../lib/auth'
import { fetchDecoratorProfile, fetchPortfolioItems } from '../lib/portfolio'
import { findOrCreateConversation } from '../lib/messaging'
import {
  logProfileView,
  fetchDecoratorStats,
  fetchReactionCountsForItems,
  fetchMyReactionsForItems,
  setReaction,
  removeReaction,
  isFollowing,
  followDecorator,
  unfollowDecorator,
  fetchMyReview,
  submitReview,
  deleteReview,
} from '../lib/analytics'
import {
  fileReport,
  hasReported,
  blockUser,
  unblockUser,
  isBlocked,
} from '../lib/moderation'
import { COUNTRIES } from '../lib/countries'
import Icon from '../components/Icon'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Chip from '../components/ui/Chip'
import EmptyState from '../components/ui/EmptyState'
import ImageFrame from '../components/ui/ImageFrame'
import SectionHeader from '../components/ui/SectionHeader'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import Textarea from '../components/ui/Textarea'
import styles from './DecoratorProfilePage.module.css'

const REACTION_TYPES = [
  { type: 'like', icon: 'ti-thumb-up', label: 'Like' },
  { type: 'love', icon: 'ti-heart', label: 'Love' },
  { type: 'wow', icon: 'ti-sparkles', label: 'Wow' },
]

const CATEGORY_META = {
  'Wedding Plans': { label: 'Wedding', tone: 'wedding' },
  'Birthday Plans': { label: 'Birthday', tone: 'birthday' },
  'Event Plans': { label: 'Event', tone: 'event' },
  'Interior Decorator': { label: 'Interior', tone: 'interior' },
}

const COUNTRY_NAME_BY_CODE = Object.fromEntries(
  COUNTRIES.map((country) => [country.code, country.name])
)

const RATING_OPTIONS = [5, 4, 3, 2, 1].map((n) => ({
  value: n,
  label: `${n} star${n === 1 ? '' : 's'}`,
}))

function formatMonthYear(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(date)
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') return null
  const amount = Number(value)
  if (!Number.isFinite(amount)) return null
  return `$${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

// Splits a username so the last word/segment can take the italic accent
// while the visible text stays exactly the stored username.
function splitName(name) {
  const trimmed = (name || '').trim()
  const match = trimmed.match(/^(.*[\s_.])([^\s_.]+)$/)
  if (!match) return { lead: '', last: trimmed }
  return { lead: match[1], last: match[2] }
}

function DecoratorProfilePage() {
  const { id: decoratorId } = useParams()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const isOwnProfile = user?.id === decoratorId
  const canInteract = !isOwnProfile && profile?.role === 'customer'

  const [decoratorUser, setDecoratorUser] = useState(null)
  const [decoratorProfile, setDecoratorProfile] = useState(null)
  const [portfolioItems, setPortfolioItems] = useState([])
  const [stats, setStats] = useState(null)
  const [reactionCounts, setReactionCounts] = useState({}) // { [itemId]: { like: N, ... } }
  const [myReactions, setMyReactions] = useState({}) // { [itemId]: type }
  const [following, setFollowing] = useState(false)
  const [myReview, setMyReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [messageError, setMessageError] = useState(null)
  const [messaging, setMessaging] = useState(false)
  const [reportedDecorator, setReportedDecorator] = useState(false)
  const [reportedReviewIds, setReportedReviewIds] = useState(new Set())
  const [reportActionError, setReportActionError] = useState(null)
  const [blocked, setBlocked] = useState(false)
  const [blockLoading, setBlockLoading] = useState(false)
  const [blockError, setBlockError] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuWrapRef = useRef(null)
  const menuTriggerRef = useRef(null)

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSaving, setReviewSaving] = useState(false)
  const [reviewError, setReviewError] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const [userRow, profileRow, items, decoratorStats] = await Promise.all([
          fetchUserProfile(decoratorId),
          fetchDecoratorProfile(decoratorId),
          fetchPortfolioItems(decoratorId),
          fetchDecoratorStats(decoratorId),
        ])

        if (!isMounted) return

        setDecoratorUser(userRow)
        setDecoratorProfile(profileRow)
        setPortfolioItems(items)
        setStats(decoratorStats)

        const itemIds = items.map((item) => item.id)
        const counts = await fetchReactionCountsForItems(itemIds)
        if (!isMounted) return
        setReactionCounts(counts)

        // The reaction/follow/review/block checks below only matter for
        // a customer looking at someone else's profile -- skipped
        // entirely when a decorator is previewing their own page or
        // another decorator's page.
        if (user && canInteract && profileRow) {
          logProfileView(decoratorId, user.id)
          const [myItemReactions, follows, existingReview, alreadyReported, alreadyBlocked] = await Promise.all([
            fetchMyReactionsForItems(itemIds, user.id),
            isFollowing(decoratorId, user.id),
            fetchMyReview(decoratorId, user.id),
            hasReported(user.id, 'user', decoratorId),
            isBlocked(user.id, decoratorId),
          ])
          if (!isMounted) return
          setMyReactions(myItemReactions)
          setFollowing(follows)
          setMyReview(existingReview)
          setReportedDecorator(alreadyReported)
          setBlocked(alreadyBlocked)
          if (existingReview) {
            setReviewRating(existingReview.rating)
            setReviewComment(existingReview.comment || '')
          }
        }
      } catch (err) {
        if (isMounted) setLoadError(err.message)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => { isMounted = false }
  }, [decoratorId, user, canInteract])

  // Close the overflow menu on an outside press, on Escape, or when
  // focus leaves it, and move focus to the first item when it opens.
  useEffect(() => {
    if (!menuOpen) return undefined

    function handlePointerDown(event) {
      if (menuWrapRef.current && !menuWrapRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuTriggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    const firstItem = menuWrapRef.current?.querySelector('[role="menuitem"]:not(:disabled)')
    firstItem?.focus()

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.stateWrap}>
          <span className="sr-only" role="status">Loading profile…</span>
          <Skeleton width="10rem" height="1rem" shape="text" />
          <Skeleton width="min(100%, 20rem)" height="3.25rem" />
          <Skeleton width="min(100%, 32rem)" height="1rem" shape="text" />
          <Skeleton width="min(100%, 26rem)" height="1rem" shape="text" />
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className={styles.page}>
        <div className={styles.stateWrap}>
          <EmptyState
            role="alert"
            title="Could not load this profile"
            description={loadError}
            action={(
              <Button variant="secondary" to={profile?.role === 'customer' ? '/browse' : '/dashboard'}>
                {profile?.role === 'customer' ? 'Back to browse' : 'Back to dashboard'}
              </Button>
            )}
          />
        </div>
      </div>
    )
  }

  if (!decoratorProfile) {
    if (isOwnProfile) {
      return (
        <div className={styles.page}>
          <div className={styles.stateWrap}>
            <EmptyState
              title="You haven't set up your profile yet"
              description="Go to Settings to add a bio and choose your category."
              action={<Button variant="secondary" to="/settings">Go to Settings</Button>}
            />
          </div>
        </div>
      )
    }
    return (
      <div className={styles.page}>
        <div className={styles.stateWrap}>
          <EmptyState
            title="Profile not available"
            description="This decorator's profile doesn't exist or isn't currently visible."
            action={profile?.role === 'customer' ? <Button variant="secondary" to="/browse">Back to browse</Button> : undefined}
          />
        </div>
      </div>
    )
  }

  const displayName = decoratorUser?.username || 'Decorator'
  const meta = CATEGORY_META[decoratorProfile.category]
  const categoryLabel = meta?.label || decoratorProfile.category
  const countryCode = decoratorUser?.country
  const countryName = COUNTRY_NAME_BY_CODE[countryCode] || countryCode || ''
  const metaLine = countryName
  const initial = displayName[0]?.toUpperCase() || '?'
  const nameParts = splitName(displayName)
  const reviews = stats?.reviews || []
  const reviewCount = stats?.reviewCount || 0
  const averageRating = stats?.averageRating
  const hasReviews = reviewCount > 0 && averageRating != null
  const memberSince = formatMonthYear(decoratorProfile.created_at || decoratorUser?.created_at)
  const backTarget = profile?.role === 'customer'
    ? { to: '/browse', label: 'Back to browse' }
    : !isOwnProfile
      ? { to: '/dashboard', label: 'Back to dashboard' }
      : null
  const actionError = messageError || reportActionError || blockError

  function closeMenu({ returnFocus = false } = {}) {
    setMenuOpen(false)
    if (returnFocus) menuTriggerRef.current?.focus()
  }

  function handleMenuKeyDown(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const items = [...(menuWrapRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || [])]
    if (items.length === 0) return
    event.preventDefault()
    const currentIndex = items.indexOf(document.activeElement)
    let nextIndex
    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length
    } else {
      nextIndex = currentIndex === -1 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length
    }
    items[nextIndex].focus()
  }

  function handleMenuBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
  }

  async function handleToggleFollow() {
    try {
      if (following) {
        await unfollowDecorator(decoratorId, user.id)
        setFollowing(false)
        setStats((prev) => ({ ...prev, followerCount: prev.followerCount - 1 }))
      } else {
        await followDecorator(decoratorId, user.id)
        setFollowing(true)
        setStats((prev) => ({ ...prev, followerCount: prev.followerCount + 1 }))
      }
    } catch (err) {
      setLoadError(err.message)
    }
  }

  async function handleMessage() {
    setMessageError(null)
    setMessaging(true)
    try {
      const conversation = await findOrCreateConversation(user.id, decoratorId)
      navigate(`/chat/${conversation.id}`)
    } catch (err) {
      setMessageError(err.message)
    } finally {
      setMessaging(false)
    }
  }

  async function handleReaction(itemId, type) {
    const currentReaction = myReactions[itemId]
    try {
      if (currentReaction === type) {
        await removeReaction(itemId, user.id)
        setMyReactions((prev) => ({ ...prev, [itemId]: null }))
        setReactionCounts((prev) => ({
          ...prev,
          [itemId]: { ...prev[itemId], [type]: Math.max((prev[itemId]?.[type] || 1) - 1, 0) },
        }))
      } else {
        await setReaction(itemId, user.id, type)
        setReactionCounts((prev) => {
          const counts = { ...(prev[itemId] || {}) }
          if (currentReaction) counts[currentReaction] = Math.max((counts[currentReaction] || 1) - 1, 0)
          counts[type] = (counts[type] || 0) + 1
          return { ...prev, [itemId]: counts }
        })
        setMyReactions((prev) => ({ ...prev, [itemId]: type }))
      }
    } catch (err) {
      setLoadError(err.message)
    }
  }

  async function handleReportDecorator() {
    closeMenu({ returnFocus: true })
    const reason = window.prompt('Briefly, why are you reporting this decorator?')
    if (!reason) return

    setReportActionError(null)
    try {
      await fileReport({ reporterId: user.id, targetType: 'user', targetId: decoratorId, reason })
      setReportedDecorator(true)
    } catch (err) {
      setReportActionError(err.message)
    }
  }

  async function handleToggleBlock() {
    closeMenu({ returnFocus: true })
    setBlockError(null)
    setBlockLoading(true)
    try {
      if (blocked) {
        await unblockUser(user.id, decoratorId)
        setBlocked(false)
      } else {
        await blockUser(user.id, decoratorId)
        setBlocked(true)
      }
    } catch (err) {
      setBlockError(err.message)
    } finally {
      setBlockLoading(false)
    }
  }

  async function handleReportReview(reviewId) {
    const reason = window.prompt('Briefly, why are you reporting this review?')
    if (!reason) return

    setReportActionError(null)
    try {
      await fileReport({ reporterId: user.id, targetType: 'review', targetId: reviewId, reason })
      setReportedReviewIds((prev) => new Set(prev).add(reviewId))
    } catch (err) {
      setReportActionError(err.message)
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault()
    setReviewError(null)
    setReviewSaving(true)
    try {
      const saved = await submitReview({
        decoratorId,
        customerId: user.id,
        rating: reviewRating,
        comment: reviewComment,
      })
      setMyReview(saved)
      // Refetches rather than hand-rolling the average/count update
      // twice -- fine at this scale, and it keeps the review list and
      // the math it drives from ever drifting apart.
      setStats(await fetchDecoratorStats(decoratorId))
    } catch (err) {
      setReviewError(err.message)
    } finally {
      setReviewSaving(false)
    }
  }

  async function handleReviewDelete() {
    if (!myReview) return
    setReviewSaving(true)
    try {
      await deleteReview(myReview.id)
      setMyReview(null)
      setReviewRating(5)
      setReviewComment('')
      setStats(await fetchDecoratorStats(decoratorId))
    } catch (err) {
      setReviewError(err.message)
    } finally {
      setReviewSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.topRow}>
            {backTarget ? (
              <Link to={backTarget.to} className={styles.backLink}>
                <span aria-hidden="true">←</span> {backTarget.label}
              </Link>
            ) : (
              <span className={styles.ownTag}>Your public profile</span>
            )}
          </div>

          <div className={styles.heroGrid}>
            <div className={styles.avatarWrap}>
              <ImageFrame
                className={styles.avatarFrame}
                src={decoratorUser?.avatar_url || undefined}
                alt={`${displayName} portrait`}
                aspect="1 / 1"
                loading="eager"
                fallback={<span className={styles.avatarInitial}>{initial}</span>}
                fallbackLabel={`${displayName} avatar`}
              />
            </div>

            <div className={styles.heroBody}>
              <div className={styles.chipRow}>
                {decoratorProfile.category && (
                  <Chip kind="category" tone={meta?.tone}>
                    {categoryLabel}
                  </Chip>
                )}
                {hasReviews && (
                  <p
                    className={styles.heroRating}
                    aria-label={`Rated ${averageRating.toFixed(1)} out of 5 from ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`}
                  >
                    <span aria-hidden="true">
                      {averageRating.toFixed(1)} ★ ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </p>
                )}
              </div>

              <h1 className={styles.name}>
                {nameParts.lead}
                <em className={styles.nameAccent}>{nameParts.last}</em>
              </h1>

              {metaLine && <p className={styles.metaLine}>{metaLine}</p>}
              {decoratorProfile.bio && <p className={styles.bio}>{decoratorProfile.bio}</p>}

              {canInteract && (
                <div className={styles.actions}>
                  <Button
                    type="button"
                    onClick={handleMessage}
                    loading={messaging}
                    disabled={messaging}
                    className={styles.messageButton}
                  >
                    <Icon name="ti-messages" className={styles.messageIcon} aria-hidden="true" />
                    {messaging ? 'Opening…' : 'Message'}
                  </Button>
                  <Button type="button" variant="secondary" onClick={handleToggleFollow}>
                    {following ? 'Following' : 'Follow'}
                  </Button>
                  <div
                    ref={menuWrapRef}
                    className={styles.menuWrap}
                    onKeyDown={handleMenuKeyDown}
                    onBlur={handleMenuBlur}
                  >
                    <button
                      ref={menuTriggerRef}
                      type="button"
                      className={styles.menuTrigger}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      aria-controls={menuOpen ? 'profile-actions-menu' : undefined}
                      aria-label="More actions"
                      onClick={() => setMenuOpen((open) => !open)}
                    >
                      <Icon name="ti-dots" aria-hidden="true" />
                    </button>
                    {menuOpen && (
                      <div
                        id="profile-actions-menu"
                        role="menu"
                        aria-label="Profile actions"
                        className={styles.menu}
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.menuItem}
                          disabled={reportedDecorator}
                          onClick={handleReportDecorator}
                        >
                          {reportedDecorator ? 'Reported' : 'Report'}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.menuItem}
                          disabled={blockLoading}
                          onClick={handleToggleBlock}
                        >
                          {blockLoading
                            ? (blocked ? 'Unblocking…' : 'Blocking…')
                            : blocked ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {isOwnProfile && (
                <div className={styles.ownNotice}>
                  <p>This is how customers see your profile.</p>
                  <Button variant="secondary" to="/settings">Edit profile</Button>
                </div>
              )}

              {actionError && (
                <p className={styles.actionError} role="alert">{actionError}</p>
              )}
              {canInteract && blocked && (
                <p className={styles.blockedNotice} role="status">
                  You&apos;ve blocked this person. Neither of you can send new messages here until you unblock them.
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className={styles.content}>
        <div className={styles.layout}>
          <section className={styles.portfolioCol} aria-label="Portfolio">
            <SectionHeader
              eyebrow="01 / Portfolio"
              title={<>Recent <em>work</em></>}
            />

            {portfolioItems.length === 0 ? (
              <EmptyState
                title="No products yet"
                description={
                  isOwnProfile
                    ? 'Products you add from your dashboard will appear here.'
                    : 'This decorator has not added any products yet.'
                }
              />
            ) : (
              <div className={styles.masonry}>
                {portfolioItems.map((item) => {
                  const itemCounts = reactionCounts[item.id] || {}
                  const myReaction = myReactions[item.id]
                  const priceLabel = formatPrice(item.price)
                  return (
                    <Card key={item.id} as="article" className={styles.productCard}>
                      <ImageFrame
                        src={item.image_url || undefined}
                        alt={item.caption || 'Product photo'}
                        aspect="4 / 3"
                        fallback="No photo yet"
                      />

                      {(item.caption || priceLabel) && (
                        <div className={styles.productHead}>
                          {item.caption && (
                            <h3 className={styles.productTitle}>{item.caption}</h3>
                          )}
                          {priceLabel && (
                            <span className={styles.priceTag}>
                              <span className={styles.priceTagText}>{priceLabel}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {canInteract && (
                        <div
                          className={styles.reactions}
                          role="group"
                          aria-label={`Reactions for ${item.caption || 'this product'}`}
                        >
                          {REACTION_TYPES.map(({ type, icon, label }) => {
                            const count = itemCounts[type] || 0
                            const active = myReaction === type
                            return (
                              <button
                                key={type}
                                type="button"
                                className={styles.reactionBtn}
                                onClick={() => handleReaction(item.id, type)}
                                aria-pressed={active}
                                aria-label={`${label} reaction, ${count}`}
                              >
                                <Icon name={icon} aria-hidden="true" />
                                <span>{label}</span>
                                <span className={styles.reactionCount}>{count}</span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </Card>
                  )
                })}
              </div>
            )}
          </section>

          <Card as="aside" className={styles.quickFacts} aria-label="Quick facts">
            <h2 className={styles.factsTitle}>Quick <em>facts</em></h2>
            <dl className={styles.factsList}>
              {memberSince && (
                <div className={styles.factRow}>
                  <dt>Member since</dt>
                  <dd>{memberSince}</dd>
                </div>
              )}
              <div className={styles.factRow}>
                <dt>Portfolio items</dt>
                <dd>{portfolioItems.length}</dd>
              </div>
              <div className={styles.factRow}>
                <dt>Followers</dt>
                <dd>{stats?.followerCount ?? 0}</dd>
              </div>
              {hasReviews && (
                <div className={styles.factRow}>
                  <dt>Rating</dt>
                  <dd>{averageRating.toFixed(1)} ★ ({reviewCount})</dd>
                </div>
              )}
            </dl>
          </Card>
        </div>
      </div>

      <section className={styles.reviews} aria-labelledby="reviews-heading">
        <div className={styles.reviewsInner}>
          <header className={styles.reviewsHead}>
            <div className={styles.reviewsHeadingGroup}>
              <p className={styles.reviewsEyebrow}>03 / Reviews</p>
              <h2 id="reviews-heading" className={styles.reviewsTitle}>
                What customers <em>remember</em>.
              </h2>
            </div>
            {hasReviews && (
              <p className={styles.reviewsSummary}>
                {averageRating.toFixed(1)} ★ · {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
              </p>
            )}
          </header>

          {canInteract && (
            <Card className={styles.reviewFormCard}>
              <h3 className={styles.formTitle}>
                {myReview ? 'Update your review' : 'Leave a review'}
              </h3>
              <form className={styles.reviewForm} onSubmit={handleReviewSubmit}>
                <Select
                  id="review-rating"
                  label="Rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  options={RATING_OPTIONS}
                />
                <Textarea
                  id="review-comment"
                  label="Comment (optional)"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                />
                {reviewError && (
                  <p className={styles.formError} role="alert">{reviewError}</p>
                )}
                <div className={styles.formActions}>
                  <Button type="submit" loading={reviewSaving} disabled={reviewSaving}>
                    {reviewSaving ? 'Saving…' : myReview ? 'Update review' : 'Submit review'}
                  </Button>
                  {myReview && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleReviewDelete}
                      disabled={reviewSaving}
                    >
                      Delete review
                    </Button>
                  )}
                </div>
              </form>
            </Card>
          )}

          {reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description={
                canInteract
                  ? 'Be the first to share what working with this decorator was like.'
                  : 'Customer reviews will appear here once someone leaves one.'
              }
            />
          ) : (
            <div className={styles.reviewGrid}>
              {reviews.map((review) => {
                const reviewerName = review.user_profiles?.username || 'A customer'
                const reviewDate = formatMonthYear(review.created_at)
                const roundedRating = Math.max(0, Math.min(5, Math.round(Number(review.rating) || 0)))
                return (
                  <Card key={review.id} as="article" className={styles.reviewCard}>
                    <div className={styles.reviewTop}>
                      <p className={styles.reviewer}>{reviewerName}</p>
                      <p className={styles.reviewMeta}>
                        <span
                          className={styles.stars}
                          role="img"
                          aria-label={`${roundedRating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, index) => (
                            <span
                              key={index}
                              aria-hidden="true"
                              className={index < roundedRating ? styles.starOn : styles.starOff}
                            >
                              ★
                            </span>
                          ))}
                        </span>
                        {reviewDate && <span>{reviewDate}</span>}
                      </p>
                    </div>
                    {review.comment && <p className={styles.reviewText}>{review.comment}</p>}
                    {canInteract && (
                      <div className={styles.reviewFooter}>
                        <button
                          type="button"
                          className={styles.reportBtn}
                          onClick={() => handleReportReview(review.id)}
                          disabled={reportedReviewIds.has(review.id)}
                          aria-label={
                            reportedReviewIds.has(review.id)
                              ? 'Review reported'
                              : `Report review by ${reviewerName}`
                          }
                        >
                          {reportedReviewIds.has(review.id) ? 'Reported' : 'Report review'}
                        </button>
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default DecoratorProfilePage
