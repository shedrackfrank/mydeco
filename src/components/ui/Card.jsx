import styles from './Card.module.css'

// Props:
// as: element type to render (default 'div', e.g. 'article' or 'li')
// tilt: boolean or number -- true gives -0.35deg, numbers are clamped to +/-0.5deg
// dark: boolean -- ink surface with paper text
// className, style, children and any element props.
function Card({ as: Tag = 'div', tilt = false, dark = false, className = '', style, children, ...rest }) {
  const angle = typeof tilt === 'number'
    ? Math.max(-0.5, Math.min(0.5, tilt))
    : tilt ? -0.35 : 0
  const classes = [
    styles.card,
    tilt ? styles.tilt : '',
    dark ? styles.dark : '',
    className,
  ].filter(Boolean).join(' ')

  const cardStyle = tilt ? { '--card-tilt': `${angle}deg`, ...style } : style

  return (
    <Tag className={classes} style={cardStyle} {...rest}>
      {children}
    </Tag>
  )
}

export default Card
