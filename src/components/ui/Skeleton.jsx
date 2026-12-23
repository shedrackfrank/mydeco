import styles from './Skeleton.module.css'

// Props:
// width: CSS width (default '100%')
// height: CSS height (default '1rem', or '0.85rem' for shape='text')
// shape: 'rect' | 'circle' | 'text' (default 'rect')
// className, style and any span props.
function Skeleton({
  width = '100%',
  height,
  shape = 'rect',
  className = '',
  style,
  ...rest
}) {
  const resolvedHeight = height ?? (shape === 'text' ? '0.85rem' : '1rem')

  return (
    <span
      className={[styles.skeleton, styles[shape], className].filter(Boolean).join(' ')}
      style={{ width, height: resolvedHeight, ...style }}
      aria-hidden="true"
      {...rest}
    />
  )
}

export default Skeleton
