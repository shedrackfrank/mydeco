import { useId, useState } from 'react'
import Icon from '../Icon'
import { getFieldAria } from './Field'
import styles from './Toggle.module.css'

// Props:
// label: text for the switch
// id, helper, error, disabled, className
// checked + onChange(event), or defaultChecked for an uncontrolled switch
// plus any native <input type="checkbox" role="switch"> props.
function Toggle({
  id,
  label,
  helper,
  error,
  disabled = false,
  checked,
  defaultChecked = false,
  onChange,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const labelId = `${inputId}-label`
  const stateId = `${inputId}-state`
  const helperId = helper ? `${inputId}-helper` : undefined
  const errorId = error ? `${inputId}-error` : undefined

  const isControlled = checked !== undefined
  const [uncontrolledOn, setUncontrolledOn] = useState(Boolean(defaultChecked))
  const isOn = isControlled ? Boolean(checked) : uncontrolledOn

  function handleChange(event) {
    if (!isControlled) setUncontrolledOn(event.target.checked)
    onChange?.(event)
  }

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
        <span className={styles.text}>
          <span id={labelId} className={styles.label}>{label}</span>
          {helper && <span id={helperId} className={styles.helper}>{helper}</span>}
        </span>
        <span className={styles.control}>
          <span id={stateId} className={styles.state} aria-hidden="true">
            {isOn ? 'On' : 'Off'}
          </span>
          <span className={styles.switchWrap}>
            <input
              id={inputId}
              type="checkbox"
              role="switch"
              className={styles.input}
              disabled={disabled}
              aria-labelledby={labelId}
              aria-describedby={getFieldAria(inputId, helper, error)}
              aria-invalid={error ? true : undefined}
              onChange={handleChange}
              {...(isControlled ? { checked: isOn } : { defaultChecked })}
              {...rest}
            />
            <span className={styles.track} aria-hidden="true">
              <span className={styles.knob} />
            </span>
          </span>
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

export default Toggle
