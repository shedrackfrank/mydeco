import ImageFrame from './ImageFrame'
import styles from './Avatar.module.css'

// Props:
// src, alt: image source and alt text
// name: display name used for initials fallback and accessible label
// size: 'sm' | 'md' | 'lg' (default 'md')
// className and any span props.
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function Avatar({ src, alt, name = '', size = 'md', className = '', ...rest }) {
  const label = alt || name || 'Avatar'
  const initials = getInitials(name || alt)

  return (
    <span
      className={[styles.avatar, styles[size] || styles.md, className].filter(Boolean).join(' ')}
      {...rest}
    >
      <ImageFrame
        src={src}
        alt={label}
        aspect="1 / 1"
        className={styles.frame}
        matClassName={styles.mat}
        imageClassName={styles.image}
        fallback={<span className={styles.initials}>{initials}</span>}
        fallbackLabel={label}
        grain={false}
      />
    </span>
  )
}

export default Avatar
