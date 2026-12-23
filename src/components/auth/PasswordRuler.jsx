import { getPasswordStrength } from '../../lib/validation'
import styles from './PasswordRuler.module.css'

const TICK_COUNT = 12

// Strength meter drawn as ruler ticks. The filled tick count comes from the
// existing getPasswordStrength() score (0-4), so it reflects the same rules
// used by signup and reset validation. Deliberately shows a word, not a
// numeric score.
// Props:
// password: current password string
function PasswordRuler({ password }) {
  const strength = password ? getPasswordStrength(password) : null
  const filledTicks = strength ? Math.round((strength.score / 4) * TICK_COUNT) : 0

  return (
    <div className={styles.ruler}>
      <div className={styles.head}>
        <span className={styles.label}>Password strength</span>
        <span className={styles.value} aria-live="polite">
          {strength ? strength.label : 'Start typing'}
        </span>
      </div>
      <div
        className={styles.ticks}
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength ? strength.score : 0}
        aria-valuetext={strength ? strength.label : 'Empty'}
      >
        {Array.from({ length: TICK_COUNT }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={[
              styles.tick,
              index % 3 === 0 ? styles.tickMajor : '',
              index < filledTicks ? styles.tickOn : '',
              index < filledTicks && strength && strength.score <= 1 ? styles.tickWeak : '',
            ].filter(Boolean).join(' ')}
          />
        ))}
      </div>
    </div>
  )
}

export default PasswordRuler
