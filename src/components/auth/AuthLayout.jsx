import ImageFrame from '../ui/ImageFrame'
import { AUTH_IMAGES } from './images'
import styles from './AuthLayout.module.css'

const PLATES = [
  {
    key: 'wedding',
    src: AUTH_IMAGES.wedding,
    alt: 'A wedding reception table set with cream linen, candles and warm florals.',
    caption: '01 / Wedding',
  },
  {
    key: 'interior',
    src: AUTH_IMAGES.interior,
    alt: 'A calm living room corner styled with cushions, a ceramic vase and dried branches.',
    caption: '02 / Interior',
  },
  {
    key: 'event',
    src: AUTH_IMAGES.event,
    alt: 'An evening event table under draped fabric and warm string lights.',
    caption: '03 / Event',
  },
]

// The right-hand ink panel on auth screens: three tilted ImageFrames and a
// taped paper note. Hidden below 900px by AuthLayout.module.css.
export function AuthPromoPanel() {
  return (
    <div className={styles.promo}>
      <div className={styles.promoTop} aria-hidden="true">
        <span className={styles.regMark}>+</span>
        <span className={styles.promoLabel}>My Deco</span>
      </div>

      <div className={styles.plates}>
        {PLATES.map((plate, index) => (
          <figure
            key={plate.key}
            className={`${styles.plate} ${styles[`plate${index + 1}`]}`}
          >
            <ImageFrame
              src={plate.src}
              alt={plate.alt}
              aspect="4 / 3"
              loading="eager"
              className={styles.frame}
            />
            <figcaption className={styles.caption}>{plate.caption}</figcaption>
          </figure>
        ))}

        <div className={styles.note}>
          <p>Every decorator here has a real portfolio.</p>
        </div>
      </div>

      <div className={styles.promoFoot} aria-hidden="true">
        <span className={styles.regMark}>+</span>
      </div>
    </div>
  )
}

// Props:
// children: the form content shown on the bone left side.
// aside: optional custom node for the dark right panel (defaults to the promo panel).
function AuthLayout({ children, aside }) {
  return (
    <div className={styles.layout}>
      <div className={styles.formSide}>
        <div className={styles.formInner}>{children}</div>
      </div>
      <aside className={styles.artSide} aria-label="My Deco">
        {aside ?? <AuthPromoPanel />}
      </aside>
    </div>
  )
}

export default AuthLayout
