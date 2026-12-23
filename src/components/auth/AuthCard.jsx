import styles from './AuthCard.module.css'

// Props:
// eyebrow: optional short mono label above the title
// title: heading node (may include <em> for the italic accent)
// children: card body
// footer: optional node pinned to the dark footer strip
function AuthCard({ eyebrow, title, children, footer }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.body}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.title}>{title}</h1>
          {children}
        </div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  )
}

export default AuthCard
