# Design — getmsika.com

> Direction **Copperbelt Market**, selected on 2026-12-01 from three options (others offered: Chitenge Pop, Night Market). User said "kontrol sende" (you decide) after approving the prototype at https://claude.ai/artifact/HbuE5M1XjSTRR3MBUg8ZFx; recommendation A used.

## Direction
A busy, trustworthy local market on a phone screen: light green-tinted ground, deep Zambian green for actions, copper for every price (a nod to the Copperbelt), and the flag's red/black/orange stripes as a small brand detail in the logo and a thin band under the header. Dense two-column photo grid of listing cards on phones, four to five columns on desktop. Signature element: the flag-stripe band and copper "K" prices set in the chunky display face. Follows the approved prototype closely.

Alternatives noted, not used: *Chitenge Pop* (bold chitenge-print patterns, saturated orange and teal, rounded heavy type) and *Night Market* (dark-first, warm lamp-lit oranges on charcoal).

## Stack
**Next.js (App Router, SSR)** — recorded by the frontend step in `state.json → frontend`.

## Tokens
```css
:root {
  /* colour — light */
  --color-base: #F4F6F2;      --color-text: #17201B;      --color-surface: #FFFFFF;   --color-surface-2: #E9EEE7;
  --color-muted: #5D6B63;     --color-line: #D6DED6;      --color-input-border: #7A8A80;
  --color-primary: #0D6B3F;   --color-on-primary: #FFFFFF; --color-price: #A9521F;
  --color-accent-1: #C8262F;  --color-accent-2: #E57B1E;  --color-accent-3: #1B1B1B;
  --color-link: #0D6B3F;      --color-error: #B3261E;     --color-ok: #1F7A45;
  --color-focus: #0D6B3F;     --color-focus-alt: #FFFFFF;
  --color-scrim: rgba(10, 20, 15, 0.55);
  --color-toast-bg: #17201B;  --color-toast-fg: #FFFFFF;
  /* type */
  --font-display: 'Bricolage Grotesque Variable', 'Segoe UI', system-ui, sans-serif;
  --font-body: 'DM Sans Variable', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --text-body: 1rem;      --leading-body: 1.5rem;
  --text-small: 0.875rem; --leading-small: 1.25rem;
  --text-xs: 0.75rem;     --leading-xs: 1rem;
  --text-h1: clamp(1.75rem, 1.2rem + 2.4vw, 2.75rem);
  --text-h2: clamp(1.375rem, 1.1rem + 1.2vw, 1.875rem);
  --text-h3: 1.25rem;
  --text-price: 1.125rem; --text-price-lg: 2rem;
  --leading-display: 1.1;
  /* 8-point grid */
  --space-half: 4px;  --space-1: 8px;   --space-2: 16px;  --space-3: 24px;  --space-4: 32px;
  --space-6: 48px;    --space-8: 64px;  --space-12: 96px; --space-16: 128px;
  --target-min: 48px;
  /* shape */
  --radius-sm: 8px;  --radius-card: 16px;  --radius-sheet: 24px;  --radius-pill: 999px;
  --border: 1px solid var(--color-line);
  --shadow: 0 1px 2px rgba(20, 40, 30, 0.06), 0 8px 24px rgba(20, 40, 30, 0.06);
  --shadow-hover: 0 4px 8px rgba(20, 40, 30, 0.08), 0 16px 32px rgba(20, 40, 30, 0.1);
  --focus-ring: 3px solid var(--color-focus);  --focus-offset: 2px;
  /* layout */
  --content-max: 1200px;
  --header-h: 64px;
  --logo-h: 32px;
  --text-logo: 1.375rem;
}
@media (prefers-color-scheme: dark) {
  :root {
    --color-base: #0E1411;    --color-text: #E7EEE9;    --color-surface: #161E1A;  --color-surface-2: #1F2A24;
    --color-muted: #9AA9A0;   --color-line: #2A3730;    --color-input-border: #5E6F65;
    --color-primary: #2FA86A; --color-on-primary: #06140C; --color-price: #E9965F;
    --color-accent-1: #E0525A; --color-accent-2: #F0954A; --color-accent-3: #E7EEE9;
    --color-link: #2FA86A;    --color-error: #F2867E;   --color-ok: #5BC98A;
    --color-focus: #2FA86A;   --color-focus-alt: #E7EEE9;
    --color-toast-bg: #E7EEE9; --color-toast-fg: #0E1411;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.25);
    --shadow-hover: 0 4px 8px rgba(0, 0, 0, 0.35), 0 16px 32px rgba(0, 0, 0, 0.3);
    color-scheme: dark;
  }
}
```

## Palette roles
| Token | Hex (light / dark) | Used for |
|---|---|---|
| --color-base | #F4F6F2 / #0E1411 | page ground |
| --color-surface | #FFFFFF / #161E1A | cards, header, sheets, inputs |
| --color-surface-2 | #E9EEE7 / #1F2A24 | search field, chips, photo placeholders, fact pills |
| --color-text | #17201B / #E7EEE9 | all body text and headings |
| --color-muted | #5D6B63 / #9AA9A0 | meta lines (town · time), helper text |
| --color-primary | #0D6B3F / #2FA86A | primary buttons, active tab, links, focus |
| --color-price | #A9521F / #E9965F | every price |
| --color-accent-1/2/3 | #C8262F, #E57B1E, #1B1B1B | flag stripes in the logo and header band only; red also the saved-heart |
| --color-error | #B3261E / #F2867E | field errors, delete buttons |

## Contrast
| Foreground | Background | Kind | Ratio | Needs | Passes |
|---|---|---|---|---|---|
| #17201B | #F4F6F2 | body | 15.34 | 4.5 | yes |
| #17201B | #FFFFFF | body | 16.68 | 4.5 | yes |
| #5D6B63 | #FFFFFF | body | 5.60 | 4.5 | yes |
| #5D6B63 | #F4F6F2 | body | 5.15 | 4.5 | yes |
| #5D6B63 | #E9EEE7 | body | 4.76 | 4.5 | yes |
| #FFFFFF | #0D6B3F | body | 6.58 | 4.5 | yes |
| #0D6B3F | #FFFFFF | body (link) | 6.58 | 4.5 | yes |
| #0D6B3F | #F4F6F2 | body (link) | 6.05 | 4.5 | yes |
| #A9521F | #FFFFFF | body (price) | 5.37 | 4.5 | yes |
| #A9521F | #F4F6F2 | body (price) | 4.93 | 4.5 | yes |
| #B3261E | #FFFFFF | body (error) | 6.54 | 4.5 | yes |
| #0D6B3F | #F4F6F2 | non-text (focus) | 6.05 | 3 | yes |
| #7A8A80 | #FFFFFF | non-text (input border) | 3.64 | 3 | yes |
| #7A8A80 | #F4F6F2 | non-text (input border) | 3.34 | 3 | yes |
| #E7EEE9 | #0E1411 | body (dark) | 15.80 | 4.5 | yes |
| #9AA9A0 | #161E1A | body (dark) | 6.93 | 4.5 | yes |
| #9AA9A0 | #1F2A24 | body (dark) | 6.05 | 4.5 | yes |
| #06140C | #2FA86A | body (dark button) | 6.23 | 4.5 | yes |
| #2FA86A | #161E1A | body (dark link) | 5.61 | 4.5 | yes |
| #E9965F | #161E1A | body (dark price) | 7.28 | 4.5 | yes |
| #F2867E | #161E1A | body (dark error) | 6.87 | 4.5 | yes |
| #2FA86A | #0E1411 | non-text (dark focus) | 6.15 | 3 | yes |
| #5E6F65 | #161E1A | non-text (dark input border) | 3.19 | 3 | yes |
| #FFFFFF | #17201B | body (toast) | 16.68 | 4.5 | yes |

## Type
- **Display:** Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque@5.3.0`), weights 700–800, tracking -0.02em; sizes `--text-h1…h3`, prices `--text-price`, `--leading-display`
- **Body:** DM Sans (`@fontsource-variable/dm-sans@5.3.0`); `--text-body` / `--leading-body`, measure ≤ 68ch; weights 400/500/600/700

## Logo
- **Concept:** a deep-green rounded tile with a bold white "M" drawn as a market-stall roofline, and the flag's red, black and orange stripes down its right edge. The owner wants to revisit the logo later; this is the placeholder mark.
- **Files:** `brand/logo-mark.svg` (header icon at `--logo-h`, and the favicon)
- **Use:** the frontend copies `brand/` into `public/`. Header: `<a href="/"><img src="/logo-mark.svg" alt="" style="height: var(--logo-h)">Msika</a>`, the name as text in `--font-display` weight 800. Favicon: `<link rel="icon" href="/logo-mark.svg" type="image/svg+xml">`.
- **Don't:** recolour or stretch the icon, or replace the name text with an image of it.

## Grid, shape & motion
- Section padding: `--space-3` mobile, `--space-4` desktop; page gutter `max(16px, env(safe-area-inset-*))`.
- Breakpoints: 480, 768, 1024, 1280 px. Header breakpoint: 768 px (below it the nav collapses).
- Listing grid: 2 columns < 640px (gap `--space-1`), `repeat(auto-fill, minmax(176px, 1fr))` above (gap `--space-2`).
- Cards: `--radius-card`, `--border`, hover lifts 2px with `--shadow-hover` (no lift under reduced motion).
- Sheets/dialogs: centred `--radius-sheet` on desktop, bottom sheet on phones.
- Flag band: a 4px tall strip under the header, split green / red / black / orange.
- Motion: 150ms ease transitions on hover/focus; skeleton shimmer while loading; everything still under `prefers-reduced-motion`. Nothing auto-advances.

## Accessibility (WCAG 2.2 AA)
- **Focus:** `--focus-ring` with `--focus-offset` on every interactive element; on the green primary button use `--color-focus-alt`.
- **Targets:** buttons, inputs, nav, chips 48px tall; card heart/remove icon buttons 32px min with spacing.
- **Links & states:** links in text underlined; active tab gets a filled pill plus bold weight; errors carry an icon and text, not colour alone; sold listings show a "Sold" badge plus greyscale.
- **Motion:** only skeleton shimmer (stops under reduced motion); no carousel autoplay.
- **Sticky elements:** header sticky; `scroll-padding-top: var(--header-h)`.
- **Help:** "Safety" and "Contact" links in the footer on every page and in the account menu.
- **Text on images:** none except the "Sold"/"New" badges, which sit on solid surface chips.
- **Reflow:** at 320px the grid stays two columns with smaller type; the search bar moves to its own row under the logo.
- **Exempt from contrast:** disabled buttons; decorative flag stripes.

## Components
| Component | Renders (from content model) | Look | ≤ 320 px |
|---|---|---|---|
| Header + nav | logo, search, Sell button, account menu (Saved, My listings, Profile, Sign in/out) | White surface, sticky, 64px; flag band below. Nav labels and "Sell" button `white-space: nowrap`; below 768px the account links collapse into a menu button | logo + Sell + menu button on row 1, search on row 2 |
| Search bar | query input | pill, surface-2 fill, search icon, 48px | full width |
| Category chips | categories | horizontal scroll row of pills; selected = text-colour fill | scrolls inside its own row |
| Filter bar | town select, sort select, price min/max, condition | 48px selects; "Filters" sheet on phones | collapses into a Filters button |
| Listing card | photo, price, title, town, time, sold/new badge, saved heart | square photo, copper price in display face, 1-line title, muted meta | 2 columns, 8px gap |
| Listing gallery | up to 3 photos | 4:3 main image, thumbnails below | full width |
| Seller card | avatar, name, town, member since, listing count, WhatsApp/Call buttons | bordered card, primary WhatsApp button | buttons stack |
| Forms (Sell, Sign in, Profile, Contact) | labelled fields | visible labels above 48px inputs, errors under fields | single column |
| Empty state | text + action | dashed border box, centred | same |
| Toast | status messages | dark pill at bottom | full width minus gutter |
| Footer | links, tagline | muted text, top border | stacked |

## Page composition
- **Home** — header; hero strip ("Mwaiseni · Welcome", headline, live counts); category chips; filter bar; listing grid; load more; footer.
- **Listing detail** — gallery; price + negotiable/free; title; fact pills; description; seller card with WhatsApp, Call, Copy number; Save / Share / Report; safety note; similar listings grid.
- **Sell / Edit** — photo picker (3), title, category, condition, price + free/negotiable, town, area, description, phone; post button.
- **Sign in / Sign up** — one card form.
- **Account (Profile)** — profile form; my listings grid with Edit / Mark sold / Delete.
- **Seller profile** — seller header + their active listings.
- **Saved** — grid of saved listings.
- **Safety / About / Contact / Terms** — text pages, max 68ch; contact form.

## Imagery
Photos come from sellers (compressed in the browser to ≤ 1600px JPEG). Category tiles use simple icon glyphs, no stock. Hero uses no photo. Unsplash only for the About page (Zambian market scenes: "Lusaka market", "Zambia street market"), credited. Alt text = the listing title for listing photos.

## Don'ts
- No grey-on-grey cards; prices are always copper.
- Never put body text on the flag accent colours.
- No carousels or autoplay.
- Never show a seller's phone number as an image; always selectable text.
- No "Forgot password?" link until SMTP is set.
