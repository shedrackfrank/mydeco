import { useId } from 'react'
import Icon from '../Icon'
import styles from './Field.module.css'

export function getFieldAria(id, helper, error) {
  return [helper ? `${id}-helper` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ') || undefined
}

// Props:
// id: id of the control (generated when omitted)
// label: label text, rendered above in mono caps
// htmlFor: optional explicit control id for a custom child
// helper: helper text string
// error: error message string; adds aria-invalid context and an icon
// required, disabled: booleans
// hideLabel: boolean -- keeps the label available to screen readers only
// children: node, or a render function ({ id, describedBy, invalid, disabled }) => node
// className and any div props.
function Field({
  id,
  label,
  htmlFor,
  helper,
  error,
  required = false,
  disabled = false,
  hideLabel = false,
  className = '',
  children,
  ...rest
}) {
  const generatedId = useId()
  const fieldId = htmlFor || id || generatedId
  const helperId = helper ? `${fieldId}-helper` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div
      className={[styles.field, disabled ? styles.disabled : '', error ? styles.hasError : '', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {label && (
        <label htmlFor={fieldId} className={[styles.label, hideLabel ? styles.srOnly : ''].filter(Boolean).join(' ')}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </label>
      )}
      {typeof children === 'function'
        ? children({ id: fieldId, describedBy, invalid: Boolean(error), disabled })
        : children}
      {helper && <p id={helperId} className={styles.helper}>{helper}</p>}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          <Icon name="ti-alert-triangle" className={styles.errorIcon} />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

export default Field
