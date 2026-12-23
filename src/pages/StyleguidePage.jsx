import { useState } from 'react'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Checkbox from '../components/ui/Checkbox'
import Chip from '../components/ui/Chip'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import Field from '../components/ui/Field'
import ImageFrame from '../components/ui/ImageFrame'
import SectionHeader from '../components/ui/SectionHeader'
import Select from '../components/ui/Select'
import Skeleton from '../components/ui/Skeleton'
import Tabs from '../components/ui/Tabs'
import TextInput from '../components/ui/TextInput'
import Textarea from '../components/ui/Textarea'
import Toggle from '../components/ui/Toggle'
import PasswordInput from '../components/PasswordInput'
import styles from './StyleguidePage.module.css'

function StyleguidePage() {
  const [checkboxOn, setCheckboxOn] = useState(true)
  const [toggleOn, setToggleOn] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [password, setPassword] = useState('')

  const demoTabs = [
    {
      id: 'profile',
      label: 'Profile',
      content: <p>Profile tab panel content. Use arrow keys to move between tabs.</p>,
    },
    {
      id: 'account',
      label: 'Account',
      content: <p>Account tab panel content.</p>,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      content: <p>Notifications tab panel content.</p>,
    },
  ]

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Development only / Component index</p>
        <h1 className={styles.heading}>My Deco <em>styleguide</em></h1>
        <p className={styles.lead}>
          Temporary route for checking shared components at 375px and 1440px. Not included in production builds.
        </p>
      </header>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="01 / Buttons"
          title={<>Every button <em>state</em></>}
          description="Primary, secondary, dark and link variants at md and lg sizes, plus loading and disabled states."
        />
        <div className={styles.row}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="dark">Dark</Button>
          <Button variant="link">Link button</Button>
        </div>
        <div className={styles.row}>
          <Button size="lg">Large primary</Button>
          <Button size="lg" variant="secondary">Large secondary</Button>
          <Button size="lg" variant="dark">Large dark</Button>
        </div>
        <div className={styles.row}>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" to="/styleguide">Router link</Button>
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="02 / Chips"
          title={<>Category and <em>status</em> chips</>}
          description="Category stamps use the functional category colours. Status chips stay outlined with an optional teal dot."
        />
        <div className={styles.row}>
          <Chip kind="category" tone="wedding">Wedding</Chip>
          <Chip kind="category" tone="birthday">Birthday</Chip>
          <Chip kind="category" tone="event">Event</Chip>
          <Chip kind="category" tone="interior">Interior</Chip>
        </div>
        <div className={styles.row}>
          <Chip kind="status" dot>Open</Chip>
          <Chip kind="status">Unread</Chip>
          <Chip kind="count">4</Chip>
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="03 / Cards"
          title={<>Paper, tilt and <em>dark</em> cards</>}
          description="Paper surface, 1.5px ink border and hard offset shadow. Tilt is removed on hover and reduced motion."
        />
        <div className={styles.cardsGrid}>
          <Card>
            <h3 className={styles.cardTitle}>Paper card</h3>
            <p className={styles.cardText}>Standard paper surface with an ink border and hard shadow.</p>
          </Card>
          <Card tilt>
            <h3 className={styles.cardTitle}>Tilted card</h3>
            <p className={styles.cardText}>Tilted by 0.35 degrees, settling to level on hover.</p>
          </Card>
          <Card dark>
            <h3 className={styles.cardTitle}>Dark card</h3>
            <p className={styles.cardText}>Ink surface with paper text.</p>
          </Card>
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="04 / FormControls"
          title={<>Fields, inputs and <em>switches</em></>}
          description="Mono caps labels, helper text, terracotta error states with icons, disabled states and 44px controls."
        />
        <div className={styles.fieldGrid}>
          <div className={styles.fieldColumn}>
            <TextInput
              label="Display name"
              placeholder="e.g. My Deco"
              helper="Shown on your profile and in conversations."
            />
            <TextInput
              label="Email"
              type="email"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <TextInput
              label="Username"
              defaultValue="studio"
              helper="Usernames are locked after setup."
              disabled
            />
          </div>
          <div className={styles.fieldColumn}>
            <Textarea
              label="Bio"
              placeholder="A short introduction…"
              helper="Keep it to a few lines."
              rows={3}
            />
            <Textarea
              label="Notes"
              defaultValue="Too many characters"
              error="Notes must be 120 characters or fewer."
              rows={2}
            />
            <Select
              label="Category"
              placeholder="Choose a category"
              options={[
                { value: 'wedding', label: 'Wedding' },
                { value: 'birthday', label: 'Birthday' },
                { value: 'event', label: 'Event' },
                { value: 'interior', label: 'Interior' },
              ]}
              helper="Choose the closest fit."
            />
            <Select
              label="Locked select"
              defaultValue="event"
              options={[{ value: 'event', label: 'Event' }]}
              error="This field cannot be changed here."
              disabled
            />
          </div>
          <div className={styles.fieldColumn}>
            <Field
              id="custom-field-demo"
              label="Custom field"
              helper="Field supplies the label, helper and error layout."
            >
              <input
                id="custom-field-demo"
                className={styles.customInput}
                placeholder="Custom control"
              />
            </Field>
            <Field
              id="custom-field-error"
              label="Custom field with error"
              error="This is an example error message."
            >
              <input
                id="custom-field-error"
                className={styles.customInput}
                aria-invalid="true"
                aria-describedby="custom-field-error-error"
                defaultValue="Invalid"
              />
            </Field>
            <div className={styles.passwordField}>
              <label htmlFor="styleguide-password" className={styles.fieldLabel}>Password</label>
              <PasswordInput
                id="styleguide-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Enter a password"
              />
              <p className={styles.fieldHelper}>Existing PasswordInput restyled to match the fields.</p>
            </div>
          </div>
          <div className={styles.fieldColumn}>
            <Checkbox
              label="Checked checkbox"
              helper="Helper text under the label."
              checked={checkboxOn}
              onChange={(event) => setCheckboxOn(event.target.checked)}
            />
            <Checkbox label="Unchecked checkbox" />
            <Checkbox
              label="Checkbox with error"
              error="Please confirm before continuing."
            />
            <Checkbox label="Disabled checkbox" disabled defaultChecked />
            <Toggle
              label="Instant alerts"
              helper="Send a notification when a message arrives."
              checked={toggleOn}
              onChange={(event) => setToggleOn(event.target.checked)}
            />
            <Toggle label="Off switch" />
            <Toggle
              label="Switch with error"
              error="This switch needs attention."
            />
            <Toggle label="Disabled switch" disabled defaultChecked />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="05 / ImageFrame"
          title={<>Framed images and <em>fallbacks</em></>}
          description="Ink border, paper mat, lazy loading, subtle grain and a hatched fallback labelled No photo yet."
        />
        <div className={styles.imageGrid}>
          <ImageFrame
            src="/my-deco-emblem.png"
            alt="My Deco emblem"
            aspect="4 / 3"
          />
          <ImageFrame
            src="/my-deco-emblem.png"
            alt="My Deco emblem with a duotone hover effect"
            aspect="4 / 3"
            duotone
          />
          <ImageFrame aspect="4 / 3" />
          <ImageFrame src="/missing-photo.png" alt="Missing photo example" aspect="1 / 1" />
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="06 / SectionHeader"
          title={<>Find your <em>decorator</em></>}
          description="Mono eyebrow, serif title and one italic terracotta accent word."
        />
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="07 / EmptyState"
          title={<>Empty states and <em>dialogs</em></>}
          description="An empty state with an optional action, plus a keyboard-accessible confirmation dialog."
        />
        <EmptyState
          title="Nothing here yet"
          description="New items will appear here when they are added."
          action={<Button>Add item</Button>}
        />
        <div className={styles.row}>
          <Button variant="dark" onClick={() => setDialogOpen(true)}>Open confirmation dialog</Button>
        </div>
        <ConfirmDialog
          open={dialogOpen}
          title="Remove this item?"
          description="This action cannot be undone. The item will be removed from your list."
          confirmLabel="Remove"
          cancelLabel="Keep item"
          destructive
          onConfirm={() => setDialogOpen(false)}
          onCancel={() => setDialogOpen(false)}
        />
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="08 / Tabs"
          title={<>Accessible <em>tabs</em></>}
          description="Arrow keys, Home and End move between tabs. Tabs stack on narrow screens."
        />
        <Tabs tabs={demoTabs} ariaLabel="Styleguide tabs" />
      </section>

      <section className={styles.section}>
        <SectionHeader
          eyebrow="09 / Avatar"
          title={<>Avatars and <em>skeletons</em></>}
          description="Avatars use ImageFrame with an initials fallback. Skeletons respect reduced motion."
        />
        <div className={styles.avatarRow}>
          <Avatar src="/my-deco-emblem.png" name="My Deco" size="sm" />
          <Avatar src="/my-deco-emblem.png" name="My Deco" size="md" />
          <Avatar src="/my-deco-emblem.png" name="My Deco" size="lg" />
          <Avatar name="Ava Stone" size="sm" />
          <Avatar name="Ava Stone" size="md" />
          <Avatar name="Ava Stone" size="lg" />
        </div>
        <div className={styles.skeletonStack}>
          <Skeleton width="12rem" height="5rem" />
          <Skeleton width="100%" shape="text" />
          <Skeleton width="75%" shape="text" />
          <Skeleton width="3rem" height="3rem" shape="circle" />
        </div>
      </section>
    </div>
  )
}

export default StyleguidePage
