import { useEffect, useState } from 'react'
import Icon from '../Icon'
import styles from './ImageFrame.module.css'

// Props:
// src, alt: image source and alt text
// aspect: CSS aspect-ratio value, e.g. '4 / 3', '1 / 1' (default '4 / 3')
// loading: 'lazy' (default) or 'eager'
// duotone: boolean -- optional duotone effect on hover
// fallback: string or ReactNode shown when src is missing/fails (default 'No photo yet')
// fallbackLabel: accessible label for a custom ReactNode fallback
// grain: boolean (default true) -- subtle grain overlay
// className, matClassName, imageClassName, onError and any <img> props.
function ImageFrame({
  src,
  alt = '',
  aspect = '4 / 3',
  loading = 'lazy',
  duotone = false,
  fallback = 'No photo yet',
  fallbackLabel,
  grain = true,
  className = '',
  matClassName = '',
  imageClassName = '',
  onError,
  ...rest
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const showImage = Boolean(src) && !failed
  const label = fallbackLabel || (typeof fallback === 'string' ? fallback : 'No photo yet')

  return (
    <div className={[styles.frame, duotone ? styles.duotone : '', className].filter(Boolean).join(' ')}>
      <div
        className={[styles.mat, matClassName].filter(Boolean).join(' ')}
        style={{ aspectRatio: aspect }}
      >
        {showImage ? (
          <>
            <img
              src={src}
              alt={alt}
              loading={loading}
              decoding="async"
              className={[styles.image, imageClassName].filter(Boolean).join(' ')}
              onError={(event) => {
                setFailed(true)
                onError?.(event)
              }}
              {...rest}
            />
            {duotone && <span className={styles.duotoneOverlay} aria-hidden="true" />}
          </>
        ) : (
          <div className={styles.fallback} role="img" aria-label={label}>
            {typeof fallback === 'string' ? (
              <>
                <Icon name="ti-photo" className={styles.fallbackIcon} />
                <span>{fallback}</span>
              </>
            ) : fallback}
          </div>
        )}
        {grain && <span className={styles.grain} aria-hidden="true" />}
      </div>
    </div>
  )
}

export default ImageFrame
