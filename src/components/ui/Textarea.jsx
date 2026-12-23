import { useId } from 'react'
import Field, { getFieldAria } from './Field'
import styles from './Textarea.module.css'

// Props:
// id, label, helper, error, required, disabled, rows (default 4), className
// plus any native <textarea> props.
function Textarea({
  id,
  label,
  helper,
  error,
  required = false,
  disabled = false,
  rows = 4,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const textareaId = id || generatedId

  return (
    <Field
      id={textareaId}
      label={label}
      helper={helper}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <textarea
        id={textareaId}
        rows={rows}
        className={styles.textarea}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={getFieldAria(textareaId, helper, error)}
        {...rest}
      />
    </Field>
  )
}

export default Textarea
