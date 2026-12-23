import { useId, useRef, useState } from 'react'
import styles from './Tabs.module.css'

// Props:
// tabs: array of { id, label, content, disabled? }
// value / defaultValue: active tab id (controlled / uncontrolled)
// onChange: called with the selected tab id
// ariaLabel: accessible name for the tablist (default 'Tabs')
// className and any div props.
function Tabs({
  tabs = [],
  value,
  defaultValue,
  onChange,
  ariaLabel = 'Tabs',
  className = '',
  ...rest
}) {
  const baseId = useId()
  const tabRefs = useRef([])
  const [internalValue, setInternalValue] = useState(defaultValue ?? tabs.find((tab) => !tab.disabled)?.id ?? '')
  const active = value !== undefined ? value : internalValue

  function selectTab(id) {
    if (value === undefined) setInternalValue(id)
    onChange?.(id)
  }

  function findEnabled(startIndex, step) {
    let index = startIndex
    for (let count = 0; count < tabs.length; count += 1) {
      index = (index + step + tabs.length) % tabs.length
      if (!tabs[index]?.disabled) return index
    }
    return startIndex
  }

  function handleKeyDown(event, index) {
    let nextIndex = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = findEnabled(index, 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = findEnabled(index, -1)
    } else if (event.key === 'Home') {
      nextIndex = tabs.findIndex((tab) => !tab.disabled)
    } else if (event.key === 'End') {
      for (let i = tabs.length - 1; i >= 0; i -= 1) {
        if (!tabs[i].disabled) {
          nextIndex = i
          break
        }
      }
    }

    if (nextIndex === null || nextIndex < 0) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    tabRefs.current[nextIndex]?.focus()
    selectTab(nextTab.id)
  }

  return (
    <div className={[styles.tabs, className].filter(Boolean).join(' ')} {...rest}>
      <div role="tablist" aria-label={ariaLabel} className={styles.tabList}>
        {tabs.map((tab, index) => {
          const selected = tab.id === active
          return (
            <button
              key={tab.id}
              ref={(node) => { tabRefs.current[index] = node }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              disabled={tab.disabled}
              className={[styles.tab, selected ? styles.active : ''].filter(Boolean).join(' ')}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      {tabs.map((tab) => {
        const selected = tab.id === active
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${baseId}-panel-${tab.id}`}
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            hidden={!selected}
            tabIndex={0}
            className={styles.panel}
          >
            {tab.content}
          </div>
        )
      })}
    </div>
  )
}

export default Tabs
