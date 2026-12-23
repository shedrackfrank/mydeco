import { Link } from 'react-router-dom'
import styles from './Button.module.css'

// Props:
// variant: 'primary' | 'secondary' | 'dark' | 'link' (default 'primary')
// size: 'md' | 'lg' (default 'md')
// loading: boolean -- shows a spinner and disables the action
// disabled: boolean
// to: string -- renders a React Router <Link> instead of a <button>
// type, onClick, className, children and any native button/link props.
function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  to,
  type = 'button',
  className = '',
  children,
  onClick,
  ...rest
}) {
  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    loading ? styles.loading : '',
    className,
  ].filter(Boolean).join(' ')

  const content = (
    <>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      <span className={styles.label}>{children}</span>
    </>
  )

  if (to) {
    function handleLinkClick(event) {
      if (disabled || loading) {
        event.preventDefault()
        return
      }
      onClick?.(event)
    }

    return (
      <Link
        to={to}
        className={classes}
        aria-disabled={disabled || loading ? true : undefined}
        aria-busy={loading ? true : undefined}
        onClick={handleLinkClick}
        {...rest}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading ? true : undefined}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  )
}

export default Button
