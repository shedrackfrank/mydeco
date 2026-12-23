# My Deco: rules for coding agents

My Deco is a marketplace where customers browse decorators' portfolios and contact them through built-in chat.
Stack: React, Vite, React Router, Supabase (Postgres, Auth, Edge Functions, Realtime), Cloudinary uploads signed by an Edge Function, Resend email, hCaptcha, libphonenumber-js, Tabler Icons.
Budget is zero and the team is beginners. Prefer small, readable changes. Ask before adding any dependency.

## Current job
Restyle the existing pages to match the screens in design/. This is a visual and structural change. Do not change data fetching, auth, routing logic or Supabase code unless the prompt says so. Never edit supabase/migrations or supabase/functions.

## Locked product decisions
- All browsing needs a logged-in account. The landing page is the only public page.
- Decorators go live immediately. There is no admin review queue.
- A decorator has exactly one category (Wedding, Birthday, Event, Interior), locked in the UI. Bio and category editing live in Settings.
- Pricing is per product, never on the decorator profile. Reactions are per product.
- Blocked users are listed and unblocked in Settings. Decorators cannot see other decorators' content.
- Account deletion is a 30-day soft delete with a reactivation screen.
- Deleting a message or conversation is delete-for-me only.
- Email sending is fire and forget and never blocks the action that triggered it.
- Category colours are functional: Wedding pink, Birthday amber, Event teal, Interior blue.

## Only build what exists
The Stitch screens show features that are not built. Before keeping anything a screen shows (Save, shortlist, ratings, availability, response time, stats, uploads), confirm the table or function exists in supabase/migrations or src/lib. If it does not, remove it from the UI and list it under 'Dropped from design' in your summary.
Never show these in the UI, copy or fake data: escrow, deposits, payouts, bank accounts, itemized quotes, quote requests, locking dates, booking windows or slots, listing fees or commission, insurance or liability checks, 'hand-checked' or 'curation desk' vetting, PDF ledgers.
Never invent statistics, review counts, founder names, founding years, emails or phone numbers. Show real data from the database, or nothing.

## Design system
- Read src/styles/global.css (its :root holds the current tokens) and src/lib/theme.js (category colours) first. When a shared token file exists it lives at src/styles/tokens.css. Use only its variables. No hard-coded colours, no new fonts.
- Style with CSS Modules (Component.module.css). No Tailwind. Inline styles only for dynamic values.
- Look: bone paper background, 1.5px ink borders, hard offset shadows (no blur), near-square corners, mono uppercase labels, serif headlines with at most one italic terracotta word.
- Marigold fill is for primary buttons and your own chat bubbles. Status chips (new, unread, open) are outline chips. Category chips are filled stamps in the category colour. Marigold on bone is only 1.9:1 contrast, so never use it as a thin border or as the only signal. Use ink.
- Minimum text size is 12px. Every interactive element has a visible focus ring and a 44px touch target on mobile.
- Functional UI uses plain labels: Inbox, Sign in, Password, Settings. Playful copy belongs in headlines, empty states and the landing page only.
- Every image goes through ImageFrame. Never leave a blank image box.
- Respect prefers-reduced-motion. Keep motion small: 150 to 250ms transitions, one entrance effect per section.

## Working rules
- Read the page and its CSS before changing it. Keep existing behaviour.
- Every page must work at 375px, 768px and 1440px with no horizontal scroll.
- After each task run npm run build and fix errors. Then list the files you changed and stop. Do not start the next page.
- Existing shared components live in src/components/ (Icon.jsx, Navbar.jsx, PasswordInput.jsx, ProtectedRoute.jsx). New shared UI goes in src/components/ui/ with a short comment describing its props.