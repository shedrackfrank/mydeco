import { useEffect, useId, useRef } from 'react'
import Button from './Button'
import Icon from '../Icon'
import styles from './ConfirmDialog.module.css'

// Props:
// open: boolean -- controls the modal
// title: dialog heading
// description: supporting copy (or pass children)
// confirmLabel, cancelLabel: button labels (default 'Confirm', 'Cancel')
// onConfirm, onCancel: callbacks; Escape and backdrop click call onCancel
// destructive: boolean -- uses the dark confirm button
// loading: boolean -- disables actions and shows progress on confirm
// children: optional extra content below description.
function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
  loading = false,
  children,
}) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleCancel(event) {
    event.preventDefault()
    if (!loading) onCancel?.()
  }

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current && !loading) onCancel?.()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description || children ? descriptionId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.icon} aria-hidden="true">
            <Icon name="ti-alert-triangle" />
          </span>
          <h2 id={titleId} className={styles.title}>{title}</h2>
        </div>
        {(description || children) && (
          <div id={descriptionId} className={styles.body}>
            {description && <p>{description}</p>}
            {children}
          </div>
        )}
        <div className={styles.actions}>
          <Button variant="secondary" size="md" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'dark' : 'primary'}
            size="md"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

export default ConfirmDialog
