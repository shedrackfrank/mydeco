import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

// Footer links: About, Privacy and Terms all live on the existing /info page.
const FOOTER_LINKS = [
  { label: 'About', to: '/info' },
  { label: 'Privacy', to: '/info' },
  { label: 'Terms', to: '/info' },
  { label: 'Settings', to: '/settings' },
]

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav className={styles.links} aria-label="Footer navigation">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.label} to={link.to} className={styles.link}>
              {link.label}
            </Link>
          ))}
        </nav>
        <p className={styles.wordmark}>MY DECO</p>
      </div>
    </footer>
  )
}

export default Footer
