# Msika

Zambia's second-hand marketplace — live at **https://getmsika.com**.

Buy and sell near you, in Kwacha, and contact sellers on WhatsApp.

## Stack
- **Frontend:** Next.js 16 (App Router, server-rendered), deployed as a Node.js app on Hostinger.
- **Backend:** PocketBase on the same domain (`/api`, dashboard at `/_/`), provisioned by Hostinger.
- No secrets live in this repository. Server-side settings go in Hostinger's Node.js environment variables.

## Features
- Listings with up to 3 photos, Kwacha prices, category-specific details (make, year, storage…), optional YouTube video and map pin
- Search, category/town/price filters, per-category filters, **Near me**, grid or map view, saved searches with "new since" counts
- Listings stay up for 60 days; sellers can renew / move to top once a day
- In-site chat between buyer and seller (realtime) with unread counts, plus WhatsApp and phone
- Seller ratings and reviews (only after a chat), verified-seller badge, featured listings
- Optional approval of new listings (`settings.require_approval`), reports, bans, hidden listings
- Recently viewed, popular, similar items; blog; installable app (PWA) with offline page

## Moderation (PocketBase dashboard `/_/`)
- `listings.featured` / `hidden` / `pending`, `users.trusted` / `banned`, `reports`, `settings` (approval, announcement), `posts` (blog)

## Hosting firewall note
Hostinger's firewall rejects filters where a quoted value is followed by an OR group (`"x" && (a || b)`) or by `|| id = "y"`.
Keep any OR group at the start of a filter, and avoid OR lists of ids (fetch those one by one).

## Email
- Mail goes out from `info@getmsika.com` through `smtp.hostinger.com:465`.
- Node.js environment variables (hPanel → Websites → getmsika.com → Environment variables):
  `PB_URL`, `PB_SUPERUSER_EMAIL`, `PB_SUPERUSER_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_FROM`, and `SMTP_PASS` (entered by the owner in hPanel).
- The Hostinger API replaces the whole variable set and can't read values back, so a replace from the API wipes `SMTP_PASS`. Add or change variables in hPanel instead.
- On start the server copies the SMTP settings into PocketBase (password-reset emails). `GET /server/mail-status` says whether mail is on.

## Develop
```bash
npm install
npm run dev     # talks to the live backend at https://getmsika.com
npm run build   # next build --webpack
```
Records you create while developing are real data — delete them afterwards.

## Layout
- `app/` — pages (home, listing, sell, sign in, account, seller, saved, info pages)
- `components/` — UI pieces
- `lib/pb.js` — the one module that talks to PocketBase
- `lib/labels.js` — categories, towns, conditions, price and phone helpers
- `docs/` — brief, design contract, content and database schema (`docs/pocketbase/schema.json`)

Routes must never start with `/api` or `/_` — those belong to PocketBase.
