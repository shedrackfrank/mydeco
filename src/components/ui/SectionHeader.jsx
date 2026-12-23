import styles from './SectionHeader.module.css'

// Props:
// eyebrow: mono caps label, e.g. '01 / LABEL'
// title: heading text or node; wrap one word in <em> for italic terracotta
// description: optional supporting line
// titleAs: heading element (default 'h2')
// className and any header props.
function SectionHeader({
  eyebrow,
  title,
  description,
  titleAs: Title = 'h2',
  className = '',
  ...rest
}) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(' ')} {...rest}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      {title && <Title className={styles.title}>{title}</Title>}
      {description && <p className={styles.description}>{description}</p>}
    </header>
  )
}

export default SectionHeader
