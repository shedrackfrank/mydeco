import styles from './Chip.module.css'

// Props:
// kind: 'category' | 'status' | 'count' (default 'status')
// tone: for kind='category': 'wedding' | 'birthday' | 'event' | 'interior'
// dot: boolean, shows a teal dot on status chips
// className, children and any span props.
const CATEGORY_CLASS = {
  wedding: styles.wedding,
  birthday: styles.birthday,
  event: styles.event,
  interior: styles.interior,
}

function Chip({ kind = 'status', tone, dot = false, className = '', children, ...rest }) {
  const classes = [
    styles.chip,
    styles[kind],
    kind === 'category' ? CATEGORY_CLASS[tone] || styles.wedding : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <span className={classes} {...rest}>
      {kind === 'status' && dot && <span className={styles.dot} aria-hidden="true" />}
      {children}
    </span>
  )
}

export default Chip
