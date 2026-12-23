import styles from './EmptyState.module.css'

// Props:
// title: short serif title
// description: one supporting line
// action: optional ReactNode (usually a Button)
// className and any div props.
function EmptyState({ title, description, action, className = '', ...rest }) {
  return (
    <div className={[styles.empty, className].filter(Boolean).join(' ')} {...rest}>
      <div className={styles.content}>
        <h2 className={styles.title}>{title}</h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}

export default EmptyState
