# Brief — getmsika.com

> Brief agreed with the user on 2026-12-01.

## Site name
**Msika** — Given by the user (Nyanja for "market"; domain getmsika.com). Renamed from the earlier working name ZedFlip.

## Purpose
Msika is an original Letgo-style second-hand classifieds marketplace for Zambia. Anyone can post items for sale with photos and a price in Zambian Kwacha; buyers browse by town and category and contact the seller directly on WhatsApp or by phone. No checkout or payments on the site.

## Audience
Buyers and sellers across Zambia (Lusaka, Kitwe, Ndola, Livingstone, Kabwe, Chingola and other towns), mostly on Android phones over mobile data. They arrive via WhatsApp shares, Facebook and search. Pages must be light and fast on slow connections.

## Tone
Friendly, plain, local and trustworthy. Short sentences. A Bemba/Nyanja touch ("Mwaiseni" = welcome) without overdoing it.

## Design direction
Follow the prototype the user approved: https://claude.ai/artifact/HbuE5M1XjSTRR3MBUg8ZFx — deep green brand colour, copper for prices, Zambian flag stripes (red, black, orange on green) as a brand detail, light green-tinted neutrals, dense photo grid of listing cards, sheet-style panels on mobile, both light and dark themes. Fonts in the prototype: Bricolage Grotesque (display) + DM Sans (body). The logo is still to be designed; the user wants to revisit it, so offer a clean wordmark + mark for now. User asked to "make the site as useful as possible" and handed full control.

## Pages
- **Home / Browse** — latest listings grid, search, category chips, town filter, sort (newest, price low/high), price range.
- **Listing detail** — photo gallery (up to 3), price (K), negotiable/free, condition, category, town, description, posted time, views, seller card, WhatsApp chat button with a prefilled message, call/copy number, save to favourites, share, report listing, similar listings.
- **Post a listing (Sell)** — photos (up to 3, compressed in the browser), title, category, condition, price or free, negotiable, town, area/neighbourhood, description; edit later.
- **Sign up / Sign in** — one form (email + password), name, phone/WhatsApp, town.
- **My profile / Account** — edit name, avatar, phone/WhatsApp, town; my listings with edit, mark sold/available, delete.
- **Seller profile (public)** — seller name, avatar, town, member since, their active listings.
- **Saved** — favourites.
- **Safety tips**, **About**, **Contact** (contact form stored for the owner).
- **Admin** — owner moderates in the PocketBase dashboard (/_/): reports, listings, users; admins can hide listings and ban users.

## Content
User-generated listings, created continuously by visitors. A few fixed info pages (Safety, About, Contact, Terms/Privacy) that rarely change.

## Must-haves
- Visitor accounts (email + password); each user edits only their own listings and profile.
- Listings with up to 3 photos, Kwacha prices, categories, Zambian towns, conditions.
- WhatsApp contact (wa.me link with Zambian +260 number normalisation) and phone number.
- Favourites, report listing, mark as sold.
- Contact form (messages collection the owner reads in the dashboard).
- Mobile-first, fast, works on Android Chrome; light and dark theme.
- Site language: English.

## Out of scope
- Phone number + SMS OTP sign-in (not supported by this backend yet; later with an SMS provider such as Africa's Talking).
- Password reset / email verification until the owner connects SMTP (Hostinger email) in the dashboard.
- On-site payments (Airtel Money / MTN MoMo) and in-app chat (later phase).

## Assets
No logo yet. Prototype design at https://claude.ai/artifact/HbuE5M1XjSTRR3MBUg8ZFx. No photos supplied.

## Suggested backend
**PocketBase** — visitors create the data (accounts, listings, photos, favourites, reports), which is an app, not a content site or a store.
Confirmed by the user ("böyle başla").

## Images
**Unsplash** — Default for this backend, shown in the plan confirm; listing photos come from sellers.

## Build mode
**Agent designs and builds** — the agent designs and builds the frontend, following the approved prototype's look.

## Rendering
**SSR** — Next.js server app so listing pages render fast and share well (WhatsApp/Facebook previews), with client-side PocketBase for sign-in and posting.
