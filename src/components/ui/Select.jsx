import { useId } from 'react'
import Icon from '../Icon'
import Field, { getFieldAria } from './Field'
import styles from './Select.module.css'

// Props:
// id, label, helper, error, required, disabled, placeholder, className
// options: array of { value, label } (or pass <option> children instead)
// plus any native <select> props.
function Select({
  id,
  label,
  helper,
  error,
  required = false,
  disabled = false,
  placeholder,
  options,
  className = '',
  children,
  ...rest
}) {
  const generatedId = useId()
  const selectId = id || generatedId

  return (
    <Field
      id={selectId}
      label={label}
      helper={helper}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <div className={styles.wrapper}>
        <select
          id={selectId}
          className={styles.select}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={getFieldAria(selectId, helper, error)}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options
            ? options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            : children}
        </select>
        <Icon name="ti-chevron-down" className={styles.chevron} />
      </div>
    </Field>
  )
}

export default Select
