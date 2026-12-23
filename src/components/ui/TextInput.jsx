import { useId } from 'react'
import Field, { getFieldAria } from './Field'
import styles from './TextInput.module.css'

// Props:
// id, label, helper, error, required, disabled, className
// plus any native <input> props (type, value, defaultValue, onChange, placeholder, name, etc.).
function TextInput({
  id,
  label,
  helper,
  error,
  required = false,
  disabled = false,
  className = '',
  ...rest
}) {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <Field
      id={inputId}
      label={label}
      helper={helper}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <input
        id={inputId}
        className={styles.input}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={getFieldAria(inputId, helper, error)}
        {...rest}
      />
    </Field>
  )
}

export default TextInput
