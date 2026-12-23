import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { signOut } from '../lib/auth'
import Icon from './Icon'
import Avatar from './ui/Avatar'
import Button from './ui/Button'
import styles from './Navbar.module.css'

// In-page links for the signed-out landing page. They only render on "/",
// where these section ids actually exist (see LandingPage.jsx).
const IN_PAGE_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Categories', href: '#categories' },
  { label: 'About', href: '#about' },
]

function Navbar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)

  const hamburgerRef = useRef(null)
  const drawerRef = useRef(null)
  const accountMenuRef = useRef(null)
  const accountTriggerRef = useRef(null)

  // /reset-password uses a short-lived Supabase "recovery" session --
  // technically a real, valid session, so `user` really is truthy
  // there. But showing Inbox/Dashboard/Settings while someone is
  // specifically in the middle of resetting their password is
  // confusing, not helpful, so this route always gets the logged-out
  // nav regardless of session state.
  const isRecoveryFlow = location.pathname === '/reset-password'
  const isMinimal = isRecoveryFlow || location.pathname === '/forgot-password'
  const signedIn = Boolean(user && !isRecoveryFlow)
  const isDecorator = signedIn && profile?.role === 'decorator'
  const isLanding = location.pathname === '/'
  const displayName = profile?.username ?? user?.email ?? ''
  const homeTo = isMinimal ? '/' : signedIn ? (isDecorator ? '/dashboard' : '/browse') : '/'

  // Navbar persists across route changes rather than remounting, so both
  // menus need an explicit reset whenever the route changes.
  useEffect(() => {
    setDrawerOpen(false)
    setAccountMenuOpen(false)
  }, [location.pathname, location.search, location.hash])

  // Account dropdown: close on outside click or Escape.
  useEffect(() => {
    if (!accountMenuOpen) return undefined

    function handlePointerDown(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false)
        accountTriggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountMenuOpen])

  // Mobile drawer: lock page scroll, move focus inside, trap Tab and
  // close on Escape. Escape returns focus to the hamburger trigger.
  useEffect(() => {
    if (!drawerOpen) return undefined

    const drawer = drawerRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function getFocusable() {
      if (!drawer) return []
      return Array.from(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((element) => element.offsetParent !== null)
    }

    getFocusable()[0]?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setDrawerOpen(false)
        hamburgerRef.current?.focus()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !drawer?.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !drawer?.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [drawerOpen])

  async function handleSignOut() {
    setAccountMenuOpen(false)
    setDrawerOpen(false)
    await signOut()
    navigate('/login')
  }

  function closeDrawer() {
    setDrawerOpen(false)
  }

  function handleBrandClick() {
    if (isLanding) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  // messaging.js has no unread-count helper (conversations carry no read
  // state), so there is no chip to render beside Inbox. No query is added
  // here; if an unread count is added to messaging.js later, mount it here.
  const inboxActive = location.pathname === '/inbox' || location.pathname.startsWith('/chat/')

  const navLinks = isDecorator
    ? [
        { label: 'Dashboard', to: '/dashboard', active: location.pathname === '/dashboard' },
        { label: 'Inbox', to: '/inbox', active: inboxActive },
        {
          label: 'View my profile',
          to: `/decorator/${user.id}`,
          active: location.pathname === `/decorator/${user.id}`,
        },
      ]
    : [
        {
          label: 'Browse',
          to: '/browse',
          active: location.pathname === '/browse' || location.pathname.startsWith('/decorator/'),
        },
        { label: 'Inbox', to: '/inbox', active: inboxActive },
      ]

  const accountMenuItems = isDecorator
    ? [{ label: 'Settings', to: '/settings' }]
    : [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Settings', to: '/settings' },
      ]

  return (
    <header className={styles.header}>
      <div className={styles.topStrip} aria-hidden="true">
        <div className={styles.topStripInner}>
          <span className={styles.regMark}>+</span>
        </div>
      </div>

      <nav className={styles.navBar} aria-label="Main navigation">
        <Link className={styles.brand} to={homeTo} onClick={handleBrandClick}>
          My Deco
        </Link>

        {!isMinimal && (
          <div className={styles.desktopNav}>
            {signedIn ? (
            <div className={styles.navLinks}>
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={styles.navLink}
                  aria-current={link.active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ) : isLanding ? (
            <div className={styles.navLinks}>
              {IN_PAGE_LINKS.map((link) => (
                <a key={link.href} href={link.href} className={styles.navLink}>
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}

          <div className={styles.actions}>
            {signedIn ? (
              <div className={styles.account} ref={accountMenuRef}>
                <button
                  ref={accountTriggerRef}
                  type="button"
                  className={styles.accountButton}
                  aria-label={`Account menu for ${displayName}`}
                  aria-expanded={accountMenuOpen}
                  aria-controls="account-menu"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                >
                  <Avatar src={profile?.avatar_url} name={displayName} size="sm" />
                  <Icon name="ti-chevron-down" className={styles.accountChevron} />
                </button>

                {accountMenuOpen && (
                  <div id="account-menu" className={styles.accountMenu}>
                    {accountMenuItems.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={styles.menuItem}
                        onClick={() => setAccountMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      className={`${styles.menuItem} ${styles.signOutItem}`}
                      onClick={handleSignOut}
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button variant="secondary" to="/login" className={styles.navCta}>
                  Sign in
                </Button>
                <Button variant="primary" to="/signup" className={styles.navCta}>
                  Get started
                </Button>
              </>
            )}
          </div>
          </div>
        )}

        {/* Only visible below the mobile breakpoint (see Navbar.module.css) --
            on desktop this button is hidden and the desktop nav always shows. */}
        {!isMinimal && (
          <button
            ref={hamburgerRef}
            type="button"
            className={styles.menuToggle}
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? 'mobile-menu' : undefined}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            <Icon name={drawerOpen ? 'ti-x' : 'ti-menu-2'} />
          </button>
        )}
      </nav>

      {drawerOpen && !isMinimal && (
        <>
          <div className={styles.backdrop} aria-hidden="true" onClick={closeDrawer} />
          <div
            ref={drawerRef}
            id="mobile-menu"
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className={styles.drawerHeader}>
              <span className={styles.drawerLabel}>Menu</span>
              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close menu"
                onClick={closeDrawer}
              >
                <Icon name="ti-x" />
              </button>
            </div>

            {signedIn ? (
              <>
                <div className={styles.drawerAccount}>
                  <Avatar src={profile?.avatar_url} name={displayName} size="sm" />
                  <span className={styles.drawerName}>{displayName}</span>
                </div>

                <nav className={styles.drawerLinks} aria-label="Mobile navigation">
                  {navLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={styles.drawerLink}
                      aria-current={link.active ? 'page' : undefined}
                      onClick={closeDrawer}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                <div className={styles.drawerSecondary}>
                  {accountMenuItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={styles.drawerLink}
                      onClick={closeDrawer}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <button type="button" className={styles.drawerLink} onClick={handleSignOut}>
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <>
                {isLanding && (
                  <nav className={styles.drawerLinks} aria-label="Mobile navigation">
                    {IN_PAGE_LINKS.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className={styles.drawerLink}
                        onClick={closeDrawer}
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                )}

                <div className={styles.drawerActions}>
                  <Button
                    variant="secondary"
                    to="/login"
                    className={styles.drawerButton}
                    onClick={closeDrawer}
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="primary"
                    to="/signup"
                    className={styles.drawerButton}
                    onClick={closeDrawer}
                  >
                    Get started
                  </Button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </header>
  )
}

export default Navbar
