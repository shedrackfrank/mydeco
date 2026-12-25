import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, fetchDecorators, fetchPortfolioSummaries } from '../lib/portfolio'
import { fetchAverageRatings } from '../lib/analytics'
import { COUNTRIES } from '../lib/countries'
import Icon from '../components/Icon'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Chip from '../components/ui/Chip'
import EmptyState from '../components/ui/EmptyState'
import ImageFrame from '../components/ui/ImageFrame'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import styles from './BrowsePage.module.css'

const CATEGORY_META = {
  'Wedding Plans': { label: 'Wedding', tone: 'wedding' },
  'Birthday Plans': { label: 'Birthday', tone: 'birthday' },
  'Event Plans': { label: 'Event', tone: 'event' },
  'Interior Decorator': { label: 'Interior', tone: 'interior' },
}

const FILTER_CATEGORIES = [
  'Wedding Plans',
  'Birthday Plans',
  'Event Plans',
  'Interior Decorator',
].filter((item) => CATEGORIES.includes(item))

const COUNTRY_NAME_BY_CODE = Object.fromEntries(
  COUNTRIES.map((country) => [country.code, country.name])
)

const COUNTRY_OPTIONS = COUNTRIES.map((country) => ({
  value: country.code,
  label: country.name,
}))

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'name', label: 'Name A–Z' },
]

function formatPrice(value) {
  return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

// Props: idPrefix (keeps the desktop rail and mobile drawer ids unique),
// category, country, sort, onCategoryChange, onCountryChange, onSortChange,
// onClearAll, hasActiveFilters, optional onClose + closeButtonRef for the
// mobile drawer header.
function FilterControls({
  idPrefix,
  category,
  country,
  sort,
  onCategoryChange,
  onCountryChange,
  onSortChange,
  onClearAll,
  hasActiveFilters,
  onClose,
  closeButtonRef,
}) {
  return (
    <div className={styles.filterPanel}>
      <div className={styles.filterHead}>
        <h2 id={`${idPrefix}-filters-title`} className={styles.filterTitle}>
          Filters
        </h2>
        <button
          type="button"
          className={styles.clearText}
          onClick={onClearAll}
          disabled={!hasActiveFilters}
        >
          Clear all
        </button>
        {onClose && (
          <button
            type="button"
            ref={closeButtonRef}
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close filters"
          >
            <Icon name="ti-x" />
          </button>
        )}
      </div>

      <fieldset className={styles.filterGroup}>
        <legend id={`${idPrefix}-category-label`} className={styles.filterLabel}>
          Category
        </legend>
        <div className={styles.categoryGrid}>
          {FILTER_CATEGORIES.map((item) => {
            const meta = CATEGORY_META[item]
            const selected = category === item
            return (
              <button
                key={item}
                type="button"
                className={[
                  styles.categoryToggle,
                  styles[meta.tone],
                  selected ? styles.categorySelected : '',
                ].filter(Boolean).join(' ')}
                aria-pressed={selected}
                onClick={() => onCategoryChange(selected ? '' : item)}
              >
                {selected && <Icon name="ti-check" aria-hidden="true" />}
                <span>{meta.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <Select
        id={`${idPrefix}-country`}
        label="Country"
        placeholder="All countries"
        value={country}
        onChange={(event) => onCountryChange(event.target.value)}
        options={COUNTRY_OPTIONS}
      />

      <Select
        id={`${idPrefix}-sort`}
        label="Sort by"
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
        options={SORT_OPTIONS}
      />
    </div>
  )
}

// Props: decorator (decorator profile + portfolio summary + rating),
// tilt (boolean -- slight rotation on every third card, never on hover).
function DecoratorCard({ decorator, tilt }) {
  const meta = CATEGORY_META[decorator.category]
  const displayName = decorator.user_profiles?.username || 'Decorator'
  const countryCode = decorator.user_profiles?.country
  const countryName = COUNTRY_NAME_BY_CODE[countryCode] || countryCode
  const metaLine = [countryName, meta?.label || decorator.category]
    .filter(Boolean)
    .join(' · ')
  const portfolio = decorator.portfolio
  const rating = decorator.rating
  const reviewCount = rating?.count ?? 0

  return (
    <Card
      as="article"
      className={[styles.resultCard, tilt ? styles.cardTilt : ''].filter(Boolean).join(' ')}
    >
      <div className={styles.cardHead}>
        <Chip kind="category" tone={meta?.tone}>
          {meta?.label || decorator.category}
        </Chip>
      </div>

      <ImageFrame
        src={portfolio?.imageUrl}
        alt={`Portfolio work by ${displayName}`}
        aspect="4 / 3"
        fallback="No photo yet"
      />

      <div className={styles.cardBody}>
        <div className={styles.titleRow}>
          <h2 className={styles.cardName}>{displayName}</h2>
          {reviewCount > 0 && (
            <p
              className={styles.rating}
              aria-label={`Rated ${rating.average.toFixed(1)} out of 5 from ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`}
            >
              <span aria-hidden="true">
                {rating.average.toFixed(1)} ★ ({reviewCount})
              </span>
            </p>
          )}
        </div>
        <p className={styles.cardMeta}>{metaLine}</p>
        {decorator.bio && <p className={styles.bio}>{decorator.bio}</p>}
      </div>

      <div className={styles.cardFooter}>
        {portfolio?.startingPrice !== null && portfolio?.startingPrice !== undefined && (
          <p className={styles.price}>
            <span className={styles.priceLabel}>Starting at</span>
            <span className={styles.priceValue}>{formatPrice(portfolio.startingPrice)}</span>
          </p>
        )}
        <Button
          variant="secondary"
          to={`/decorator/${decorator.user_id}`}
          className={styles.profileButton}
        >
          View profile
        </Button>
      </div>
    </Card>
  )
}

function ResultsSkeleton() {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className={`${styles.resultCard} ${styles.skeletonCard}`}>
          <Skeleton width="5.5rem" height="1.65rem" />
          <Skeleton width="100%" height="auto" style={{ aspectRatio: '4 / 3', height: 'auto' }} />
          <div className={styles.cardBody}>
            <Skeleton width="55%" height="1.6rem" />
            <Skeleton width="78%" height="0.85rem" shape="text" />
            <Skeleton width="100%" height="0.85rem" shape="text" />
            <Skeleton width="86%" height="0.85rem" shape="text" />
          </div>
          <div className={styles.skeletonFooter}>
            <Skeleton width="4.5rem" height="1.1rem" shape="text" />
            <Skeleton width="6rem" height="2.75rem" />
          </div>
        </Card>
      ))}
    </div>
  )
}

function BrowsePage() {
  const { profile } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [decorators, setDecorators] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerRef = useRef(null)
  const closeButtonRef = useRef(null)
  const filtersButtonWrapRef = useRef(null)

  const categoryParam = searchParams.get('category') || ''
  const category = CATEGORY_META[categoryParam] ? categoryParam : ''
  const countryParam = searchParams.get('country') || ''
  const country = COUNTRY_NAME_BY_CODE[countryParam] ? countryParam : ''
  const search = (searchParams.get('q') || '').trim()
  const sortParam = searchParams.get('sort') || 'newest'
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : 'newest'

  const [searchInput, setSearchInput] = useState(search)

  const updateParams = useCallback((changes) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      Object.entries(changes).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '') next.delete(key)
        else next.set(key, value)
      })
      return next
    }, { replace: true })
  }, [setSearchParams])

  // Keep the input in step when the query string changes from back/forward
  // navigation or an active-filter chip, without trimming spaces mid-typing.
  useEffect(() => {
    setSearchInput((current) => (current.trim() === search ? current : search))
  }, [search])

  // Waits 400ms after typing stops before updating the query string, which
  // triggers the search instead of firing a request on every keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim()
    if (trimmed === search) return undefined
    const timeout = setTimeout(() => {
      updateParams({ q: trimmed })
    }, 400)
    return () => clearTimeout(timeout)
  }, [searchInput, search, updateParams])

  useEffect(() => {
    let isMounted = true

    async function loadDecorators() {
      setLoading(true)
      setLoadError(null)
      try {
        const rows = await fetchDecorators({
          category: category || undefined,
          country: country || undefined,
          search: search || undefined,
        })
        const ids = rows.map((decorator) => decorator.user_id)
        const [portfolioSummaries, ratings] = await Promise.all([
          fetchPortfolioSummaries(ids),
          fetchAverageRatings(ids),
        ])
        if (!isMounted) return
        setDecorators(rows.map((decorator) => ({
          ...decorator,
          portfolio: portfolioSummaries[decorator.user_id] ?? {
            count: 0,
            imageUrl: null,
            startingPrice: null,
          },
          rating: ratings[decorator.user_id],
        })))
      } catch (err) {
        if (isMounted) setLoadError(err.message)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadDecorators()
    return () => { isMounted = false }
  }, [category, country, search, reloadKey])

  const hasActiveFilters = Boolean(category || country || search)
  const activeFilterCount = [category, country, search].filter(Boolean).length

  const displayedDecorators = useMemo(() => {
    if (sort !== 'name') return decorators
    return [...decorators].sort((a, b) => {
      const nameA = a.user_profiles?.username || ''
      const nameB = b.user_profiles?.username || ''
      return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
    })
  }, [decorators, sort])

  function clearFilters() {
    setSearchInput('')
    updateParams({ category: null, country: null, q: null })
  }

  function handleSearchSubmit(event) {
    event.preventDefault()
    updateParams({ q: searchInput.trim() })
  }

  function handleCountryChange(value) {
    updateParams({ country: value })
  }

  function handleSortChange(value) {
    updateParams({ sort: value === 'newest' ? null : value })
  }

  function closeDrawer() {
    setDrawerOpen(false)
    filtersButtonWrapRef.current?.querySelector('button')?.focus()
  }

  // Lock page scroll, close on Escape, trap focus in the drawer and restore
  // focus to the Filters trigger when it closes.
  useEffect(() => {
    if (!drawerOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeDrawer()
        return
      }
      if (event.key !== 'Tab' || !drawerRef.current) return

      const focusable = drawerRef.current.querySelectorAll(
        'button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href]'
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [drawerOpen])

  // Close the mobile drawer if the viewport grows into the desktop rail.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 960px)')
    function handleChange(event) {
      if (event.matches) setDrawerOpen(false)
    }
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  if (profile.role !== 'customer') {
    return <Navigate to="/dashboard" replace />
  }

  let resultLabel = `${displayedDecorators.length} ${displayedDecorators.length === 1 ? 'decorator' : 'decorators'}`
  if (hasActiveFilters && !loading && !loadError) resultLabel += ' matching'
  if (loading) resultLabel = 'Loading decorators'
  if (loadError) resultLabel = 'Unable to load decorators'

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroHeading}>
            <p className={styles.eyebrow}>Decorator directory</p>
            <h1 className={styles.heroTitle}>
              Find a <em className={styles.heroAccent}>decorator</em>
            </h1>
          </div>

          <div className={styles.heroSearch}>
            <p className={styles.resultCount} role="status" aria-live="polite">
              {resultLabel}
            </p>
            <form className={styles.searchForm} role="search" onSubmit={handleSearchSubmit}>
              <div className={styles.searchField}>
                <Icon name="ti-search" className={styles.searchIcon} aria-hidden="true" />
                <input
                  id="browse-search"
                  type="search"
                  className={styles.searchInput}
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Decorator username…"
                  aria-label="Search decorators by username"
                  autoComplete="off"
                />
              </div>
              <Button type="submit" className={styles.searchButton}>
                Search
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className={styles.content}>
        <div className={styles.layout}>
          <aside className={styles.rail} aria-label="Filters">
            <FilterControls
              idPrefix="rail"
              category={category}
              country={country}
              sort={sort}
              onCategoryChange={(value) => updateParams({ category: value })}
              onCountryChange={handleCountryChange}
              onSortChange={handleSortChange}
              onClearAll={clearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </aside>

          <div className={styles.resultsColumn}>
            <div className={`${styles.toolbar} ${hasActiveFilters ? '' : styles.toolbarEmpty}`}>
              <span ref={filtersButtonWrapRef} className={styles.filtersButtonWrap}>
                <Button
                  variant="secondary"
                  className={styles.filtersButton}
                  onClick={() => setDrawerOpen(true)}
                  aria-expanded={drawerOpen}
                  aria-controls={drawerOpen ? 'browse-filters-drawer' : undefined}
                  aria-label={
                    activeFilterCount > 0
                      ? `Filters, ${activeFilterCount} active`
                      : 'Filters'
                  }
                >
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </Button>
              </span>

              {hasActiveFilters && (
                <div className={styles.activeFilters} aria-label="Active filters">
                  {category && (
                    <button
                      type="button"
                      className={styles.activeChip}
                      onClick={() => updateParams({ category: null })}
                      aria-label={`Remove category filter: ${category}`}
                    >
                      <span>Category: {category}</span>
                      <Icon name="ti-x" aria-hidden="true" />
                    </button>
                  )}
                  {country && (
                    <button
                      type="button"
                      className={styles.activeChip}
                      onClick={() => updateParams({ country: null })}
                      aria-label={`Remove country filter: ${COUNTRY_NAME_BY_CODE[country]}`}
                    >
                      <span>Country: {COUNTRY_NAME_BY_CODE[country]}</span>
                      <Icon name="ti-x" aria-hidden="true" />
                    </button>
                  )}
                  {search && (
                    <button
                      type="button"
                      className={styles.activeChip}
                      onClick={() => updateParams({ q: null })}
                      aria-label={`Remove search filter: ${search}`}
                    >
                      <span>Search: “{search}”</span>
                      <Icon name="ti-x" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className={styles.results} aria-busy={loading}>
              {loading && <ResultsSkeleton />}

              {!loading && loadError && (
                <EmptyState
                  role="alert"
                  title="Could not load decorators"
                  description={loadError || 'Something went wrong while loading decorators. Please try again.'}
                  action={(
                    <Button variant="secondary" onClick={() => setReloadKey((key) => key + 1)}>
                      Try again
                    </Button>
                  )}
                />
              )}

              {!loading && !loadError && displayedDecorators.length === 0 && (
                <EmptyState
                  title={hasActiveFilters ? 'No decorators match these filters' : 'No decorators yet'}
                  description={
                    hasActiveFilters
                      ? 'Try a different category, country, or search term.'
                      : 'Decorator profiles will appear here as soon as they set one up.'
                  }
                  action={
                    hasActiveFilters
                      ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
                      : undefined
                  }
                />
              )}

              {!loading && !loadError && displayedDecorators.length > 0 && (
                <div className={styles.grid}>
                  {displayedDecorators.map((decorator, index) => (
                    <DecoratorCard
                      key={decorator.user_id}
                      decorator={decorator}
                      tilt={index % 3 === 2}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className={styles.drawerBackdrop} onClick={closeDrawer}>
          <div
            id="browse-filters-drawer"
            ref={drawerRef}
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-filters-title"
            onClick={(event) => event.stopPropagation()}
          >
            <FilterControls
              idPrefix="drawer"
              category={category}
              country={country}
              sort={sort}
              onCategoryChange={(value) => updateParams({ category: value })}
              onCountryChange={handleCountryChange}
              onSortChange={handleSortChange}
              onClearAll={clearFilters}
              hasActiveFilters={hasActiveFilters}
              onClose={closeDrawer}
              closeButtonRef={closeButtonRef}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default BrowsePage
