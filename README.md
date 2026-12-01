# Msika

Zambia's second-hand marketplace — live at **https://getmsika.com**.

Buy and sell near you, in Kwacha, and contact sellers on WhatsApp.

## Stack
- **Frontend:** Next.js 16 (App Router, server-rendered), deployed as a Node.js app on Hostinger.
- **Backend:** PocketBase on the same domain (`/api`, dashboard at `/_/`), provisioned by Hostinger.
- No secrets live in this repository. Server-side settings go in Hostinger's Node.js environment variables.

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
