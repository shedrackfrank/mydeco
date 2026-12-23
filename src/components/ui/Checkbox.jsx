import { useId } from 'react'
import Icon from '../Icon'
import { getFieldAria } from './Field'
import styles from './Checkbox.module.css'

// Props:
// label: text beside the checkbox
// id, helper, error, disabled, className
// plus any native <input type="checkbox"> props (checked, defaultChecked, onChange, name, value...).
function Checkbox({
  id,
  label,
  helper,
  error,
  disabled = false,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const helperId = helper ? `${inputId}-helper` : undefined
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div
      className={[
        styles.wrapper,
        error ? styles.hasError : '',
        disabled ? styles.disabled : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      <label className={styles.row} htmlFor={inputId}>
        <span className={styles.control}>
          <input
            id={inputId}
            type="checkbox"
            className={styles.input}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={getFieldAria(inputId, helper, error)}
            {...rest}
          />
          <span className={styles.box} aria-hidden="true">
            <Icon name="ti-check" className={styles.check} />
          </span>
        </span>
        <span className={styles.text}>
          <span className={styles.label}>{label}</span>
          {helper && <span id={helperId} className={styles.helper}>{helper}</span>}
        </span>
      </label>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          <Icon name="ti-alert-triangle" className={styles.errorIcon} />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export default Checkbox
