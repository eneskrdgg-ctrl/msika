# Content — getmsika.com

> Content helper prepared from brief.md on 2026-12-01. Fixed values are set; each prompt below has
> been run and its output written underneath it. Backend: PocketBase. The fixed copy here is built
> into the Next.js frontend; what visitors create is in `pocketbase/schema.json` (see *Data*).
> Articles and Products are dropped: the brief has no article content and no store (listings are
> user-generated, no checkout).

## Title
Msika

## Description
Msika is Zambia's free second-hand marketplace. Buy and sell phones, furniture, cars and more in
Lusaka, Kitwe, Ndola and every town — in Kwacha, and chat to the seller straight on WhatsApp.

- Tagline: **Buy and sell near you. In Kwacha. On WhatsApp.**
- Short tagline (header / share cards): **Zambia's second-hand market**
- Default meta title: `Msika — Buy & sell second-hand in Zambia`
- Default meta description: `Free classifieds for Zambia. Find phones, furniture, cars, clothes and more in your town, priced in Kwacha. Contact sellers directly on WhatsApp.`
- Welcome line: **Mwaiseni!** Welcome to Msika.

## Navigation
> Generate the primary menu from the site's pages in reading order (Home/Browse, Listing detail,
> Sell, Sign in, Account, Seller profile, Saved, Safety, About, Contact, Terms/Privacy). Short labels;
> note which items are static pages vs. listing pages. Add a footer menu if the brief implies one.

**Header (desktop)** — logo (→ `/`) · search box · `Browse` (`/`, listing page) · `Saved` (`/saved`, per-user) · `Sell` (`/sell`, primary button, copper) · `Sign in` / avatar menu.
Avatar menu when signed in: `My listings` (`/account`) · `Edit profile` (`/account/profile`) · `Saved` (`/saved`) · `Sign out`.

**Bottom tab bar (mobile)** — `Home` (`/`) · `Search` (focuses search, opens filter sheet) · `Sell` (`/sell`, raised centre button) · `Saved` (`/saved`) · `Me` (`/account`, or `/signin` when signed out).

**Footer** — three short groups:
- Msika: `About` (`/about`, static) · `Safety tips` (`/safety`, static) · `Contact` (`/contact`, form)
- Browse: top categories (`/?category=phones`, `/?category=vehicles`, `/?category=furniture`, `/?category=electronics`) and top towns (`/?town=lusaka`, `/?town=kitwe`, `/?town=ndola`, `/?town=livingstone`)
- Legal: `Terms` (`/terms`, static) · `Privacy` (`/privacy`, static)
- Bottom line: `© 2026 Msika · Made in Zambia` + flag-stripe detail. No social links yet (gap).

Not in menus: listing detail (`/listing/[id]`), seller profile (`/seller/[id]`), edit listing (`/sell/[id]/edit`).

## Labels (shared vocabulary)

**Categories** (select values in `listings.category`, in chip order):

| value | label | value | label |
|---|---|---|---|
| phones | Phones & Tablets | fashion | Clothes & Shoes |
| electronics | TV & Electronics | kids | Baby & Kids |
| computers | Laptops & Computers | sports | Sports & Outdoors |
| vehicles | Cars & Vehicles | building_tools | Building & Tools |
| vehicle_parts | Car Parts | farming | Farming & Garden |
| bikes | Bikes & Motorbikes | books | Books & School |
| furniture | Furniture & Home | music_games | Music & Games |
| appliances | Kitchen & Appliances | other | Everything else |

**Towns** (`town` select; label = capitalised, `kapiri_mposhi` → "Kapiri Mposhi", `other` → "Other town"):
Lusaka, Kitwe, Ndola, Livingstone, Kabwe, Chingola, Mufulira, Luanshya, Kalulushi, Chililabombwe,
Kafue, Mazabuka, Choma, Chipata, Kasama, Mansa, Solwezi, Mongu, Kapiri Mposhi, Chinsali, Other town.

**Condition**: new → "Brand new", like_new → "Like new", good → "Good", fair → "Fair", for_parts → "For parts / not working".

**Price display**: `K 1,250` (no decimals, thousands separator); `is_free` → "Free"; `negotiable` → small tag "Negotiable"; `status = sold` → "Sold" ribbon over the photo.

**Report reasons**: scam → "Looks like a scam", prohibited → "Item not allowed", wrong_category → "Wrong category", already_sold → "Already sold", offensive → "Offensive content", other → "Something else".

**Time**: relative — "Just now", "12 min ago", "3 h ago", "Yesterday", "4 days ago", then "12 Nov".

## Pages
> Generate each page the brief lists. For every page: title, slug, a short section outline, the
> copy for static pages, and SEO title + description. Tone: friendly, plain, local, trustworthy;
> short sentences; a light Bemba/Nyanja touch.

### 1. Home / Browse — `/`
- SEO title: `Msika — Buy & sell second-hand in Zambia`
- SEO description: `Free classifieds for Zambia. Phones, furniture, cars, clothes and more in your town, priced in Kwacha. Chat to sellers on WhatsApp.`
- Outline:
  1. Compact hero strip: **Mwaiseni! What are you looking for?** + search input (placeholder: `Search phones, sofas, cars…`) + town picker (`All of Zambia` default).
  2. Category chips (horizontal scroll, "All" first).
  3. Filter/sort bar → sheet on mobile: Sort `Newest first` / `Price: low to high` / `Price: high to low`; Price `Min K` – `Max K`; `Free only` toggle; buttons `Show results` / `Clear`.
  4. Results header: `{n} items in {town}` / `Latest in Zambia`.
  5. Dense listing grid (photo, price in copper, title, town · time). `Load more` button (no infinite scroll, lighter on data).
  6. Sell banner after the first rows: **Got something you don't use? Sell it on Msika.** — `It's free. Post in under a minute.` — button `Start selling`.
- Empty state (no results): **Nothing here yet.** `Try another town or category — or be the first to post one.` Button `Post a listing`.
- Empty state (site-wide, first days): **Msika is just opening its doors.** `Be one of the first sellers in your town. Posting is free.` Button `Sell something`.

### 2. Listing detail — `/listing/[id]`
- SEO title: `{title} — K {price} in {town} | Msika` (free: `{title} — Free in {town} | Msika`)
- SEO description: first 150 chars of description, else `{condition} {category label} for sale in {town}, {area}. Contact the seller on WhatsApp.`
- Share image: first photo (800px thumb).
- Outline: gallery (swipe, dots, up to 3) · price + `Negotiable`/`Free` · title · chips (condition, category, town · area) · `Posted {time} · {views} views` · description · seller card (avatar, name, town, `Member since {Mon YYYY}`, link `See all their items`) · actions · safety reminder · `Similar items` (same category + town, then same category).
- Actions:
  - Primary: **Chat on WhatsApp**. Prefilled message: `Hi {seller first name}, I saw your "{title}" on Msika for K {price}. Is it still available? {listing URL}`
  - `Call` (tel:+260…) · `Copy number` → toast `Number copied`
  - `Save` / `Saved` (heart) — signed-out tap → `Sign in to save items`
  - `Share` (native share; fallback copy link → `Link copied`)
  - `Report` → sheet: **Report this listing** `Tell us what's wrong. We check every report.` reason radio + optional details + `Send report` → `Thanks. We'll take a look.`
- Seller viewing own listing: replace contact buttons with `Edit` · `Mark as sold` / `Mark as available` · `Delete`.
- Sold state banner: **This item has been sold.** `Have a look at similar items below.`
- Hidden/not found: **This listing isn't available.** `It may have been sold or removed.` Button `Browse listings`.
- Safety reminder (small card): `Meet in a busy public place. Check the item before you pay. Never send money in advance.` Link `More safety tips`.
- Missing phone on seller: hide WhatsApp/Call, show `This seller hasn't added a phone number yet.`

### 3. Post a listing (Sell) — `/sell` and `/sell/[id]/edit`
- SEO title: `Sell for free | Msika` (noindex for edit)
- Signed-out: **Sign in to start selling.** `It takes one minute and it's free.` → sign-in form, then return here.
- Heading: **What are you selling?** (edit: **Edit your listing**)
- Fields and help text:
  - Photos (up to 3) — `Add up to 3 clear photos. The first one is the cover.` Note under: `We shrink photos on your phone so they upload fast.`
  - Title — placeholder `e.g. Samsung Galaxy A14, 64GB, black` · help `Say what it is, the brand and the size.`
  - Category · Condition
  - Price (K) — placeholder `e.g. 1500` · toggle `Give it away for free` · checkbox `Price is negotiable`
  - Town · Area / neighbourhood — placeholder `e.g. Kabulonga, Chelstone, Parklands`
  - Description — placeholder `Tell buyers about it: how old it is, any faults, what comes with it.`
  - Phone check line: `Buyers will contact you on {phone}.` link `Change` (prompts to add one if missing: `Add your WhatsApp number so buyers can reach you.`)
- Submit: `Post listing` (edit: `Save changes`) · progress `Uploading photos…`
- Success: **Your item is live.** `Share it on WhatsApp to sell faster.` Buttons `Share on WhatsApp` · `View listing` · `Post another`.
- Errors: `Add at least one photo.` · `Add a title of at least 3 letters.` · `Choose a category.` · `Add a price, or choose Free.` · `That photo is too big. Try another one.` · `You're posting a lot. Please wait a bit and try again.` (429)

### 4. Sign up / Sign in — `/signin`
- SEO title: `Sign in or join | Msika` (noindex)
- Heading: **Mwaiseni! Sign in or create your account.** Sub: `One form for both. New here? We'll set up your account.`
- Fields: Email · Password (`At least 8 characters`) · then, for a new account only: Your name · Phone / WhatsApp (`e.g. 097 123 4567` — help `Buyers use this to reach you. We add +260 for you.`) · Town.
- Button: `Continue`. Footnote: `By continuing you agree to our Terms and Privacy policy.`
- Errors: `That email already has an account with a different password.` · `Use at least 8 characters.` · `Too many tries. Wait a few minutes.` · banned account: `This account has been suspended. Contact us if you think this is a mistake.`
- No "Forgot password?" link until SMTP is set up; instead: `Forgot your password? Contact us and we'll help.` (→ `/contact?topic=account`).

### 5. My account — `/account` (+ `/account/profile`)
- SEO: `My account | Msika` (noindex)
- Header: avatar, name, town, `Member since …`, button `Edit profile`.
- Tabs: `Active ({n})` · `Sold ({n})`. Each row: thumb, title, price, views, actions `Edit` · `Mark sold`/`Mark available` · `Delete` (confirm: **Delete this listing?** `This can't be undone.` `Delete` / `Keep it`).
- Empty: **You haven't posted anything yet.** `Turn the things you don't use into Kwacha.` Button `Sell something`.
- Edit profile: Name · Photo (avatar) · Phone / WhatsApp · Town · `Save` → `Profile saved.` · `Sign out` · small `Delete my account` (confirm: `This removes your account and all your listings.`).

### 6. Seller profile (public) — `/seller/[id]`
- SEO title: `{name} — items for sale in {town} | Msika`; description `See what {name} is selling on Msika. {n} items in {town}.`
- Outline: avatar, name, town, `Member since {Mon YYYY}`, `{n} items for sale`, WhatsApp button (`Hi {name}, I found you on Msika.`), grid of their active listings, then `Sold` count only.
- Empty: `{name} has nothing for sale right now.`

### 7. Saved — `/saved`
- SEO: `Saved items | Msika` (noindex)
- Heading **Saved items**. Signed-out: `Sign in to keep a list of items you like.`
- Empty: **No saved items yet.** `Tap the heart on any listing to keep it here.` Button `Browse listings`.
- Sold/removed saved items show greyed with `No longer available` + `Remove`.

### 8. Safety tips — `/safety` (static)
- SEO title: `Safety tips for buying and selling | Msika`
- SEO description: `Simple ways to stay safe when you buy or sell on Msika: meet in public, check before you pay, and never send money in advance.`
- Copy:

> # Stay safe on Msika
> Most people on Msika are honest neighbours selling things they no longer need. A few simple habits keep it that way.
>
> ## When you buy
> - **Meet in a busy public place.** A mall, a filling station or outside a bank is better than a house or a quiet road. Go in daylight.
> - **See it before you pay.** Check the item works. Switch the phone on, test the TV, start the car.
> - **Never send money in advance.** Not for "transport", not for "a deposit", not by Airtel Money or MTN MoMo. If a seller insists, walk away.
> - **Check phones and laptops.** Make sure the phone is not locked to someone's account, and ask for the box or receipt where you can.
> - **Cars and motorbikes:** check the white book matches the seller's ID, and do the change of ownership at RTSA together.
>
> ## When you sell
> - **Wait until the money is with you.** For mobile money, check that it has arrived in your account — don't trust an SMS screenshot.
> - **Watch out for fake "overpayments".** Nobody honest pays you too much and asks for change back.
> - **Bring a friend** when meeting a buyer, and tell someone where you are going.
> - **Keep your details safe.** Never share your PIN, OTP codes or passwords. Msika will never ask for them.
>
> ## Signs of a scam
> - The price is far too good to be true.
> - The other person is "out of the country" and wants to send a driver.
> - They push you to hurry, or to move the payment off what you agreed.
>
> ## Report it
> If something feels wrong, tap **Report** on the listing. We check every report and remove listings and accounts that break the rules. If you have been robbed or cheated, report it to the nearest police station too.

### 9. About — `/about` (static)
- SEO title: `About Msika — Zambia's second-hand market`
- SEO description: `Msika means "market" in Nyanja. We make it easy for Zambians to buy and sell used things near them, in Kwacha, on WhatsApp.`
- Copy:

> # Mwaiseni to Msika
> *Msika* means "market" in Nyanja. That is what we are building: a market that fits in your pocket, open day and night, in every town in Zambia.
>
> ## Why Msika
> Every home has things it doesn't use any more — a phone in a drawer, a sofa in the corner, a bicycle the kids have outgrown. Someone nearby is looking for exactly that. Msika puts the two of you in touch.
>
> ## How it works
> 1. **Post it.** Take up to three photos, add a price in Kwacha and your town. It's free.
> 2. **Get a message.** Buyers find your item and chat to you directly on WhatsApp or call you.
> 3. **Meet and sell.** Agree the price, meet somewhere safe, and hand it over.
>
> No middleman, no fees, no complicated checkout. Just people buying and selling, like at the market.
>
> ## Built for Zambia
> Msika is light, so it works on any Android phone and on slow data. Prices are in Kwacha. Towns are our towns — from Lusaka and the Copperbelt to Livingstone, Chipata and Mongu.
>
> ## Keeping it safe
> We check reports and remove listings and people who break the rules. Read our **Safety tips** before you meet someone.
>
> Questions or ideas? **Talk to us.**

### 10. Contact — `/contact` (form → `messages`)
- SEO title: `Contact Msika`
- SEO description: `Questions, problems with an account or a listing, or ideas for Msika? Send us a message.`
- Copy: **Talk to us.** `Questions, a problem with a listing, or an idea to make Msika better? Send us a message and we'll get back to you by email.`
- Fields: Your name · Email · Phone (optional) · Topic (`General question`, `My account`, `A listing`, `Safety concern`, `Business / partnership`) · Message · hidden honeypot `website`.
- Button `Send message` → **Zikomo! Your message is on its way.** `We usually reply within two working days.`
- Note: `To report a listing, use the Report button on the listing itself — it's faster.`
- Errors: `Please fill in your name, email and message.` · 429 `You've sent a few messages already. Please wait a few minutes.`

### 11. Terms — `/terms` (static)
- SEO: `Terms of use | Msika` / `The simple rules for using Msika.`
- Copy (plain-language starter; owner should have it reviewed — gap):

> # Terms of use
> *Last updated: 1 December 2026*
>
> By using Msika you agree to these rules.
>
> 1. **Msika is a meeting place.** We show listings; we don't own, check or sell the items, and we are not part of any deal. Buyers and sellers deal with each other directly and are responsible for it.
> 2. **Be honest.** Only post items you own and are allowed to sell, with real photos, a fair description and a real price in Kwacha.
> 3. **Not allowed:** stolen goods, weapons and ammunition, drugs, alcohol and tobacco sales to minors, medicines, counterfeit goods, live wild animals, adult content, and anything illegal in Zambia. Also no jobs, services pretending to be items, or the same item posted many times.
> 4. **Your account.** Keep your password safe. You are responsible for what is posted from your account. One person, one account.
> 5. **We can remove content.** We may hide or remove any listing and suspend any account that breaks these rules, without notice.
> 6. **No guarantees.** Msika is offered as it is. We are not responsible for losses from deals made through the site. Follow our Safety tips.
> 7. **Changes.** We may update these terms. We'll change the date above when we do.
>
> Questions? Contact us.

### 12. Privacy — `/privacy` (static)
- SEO: `Privacy policy | Msika` / `What we collect, why, and how to delete it.`
- Copy:

> # Privacy policy
> *Last updated: 1 December 2026*
>
> **What we collect.** Your email and password (stored encrypted), your name, phone/WhatsApp number, town and profile photo, the listings and photos you post, your saved items and reports, and messages you send us.
>
> **What is public.** Your name, profile photo, town, the date you joined, your listings and your phone number — so buyers can contact you. Your email address is never shown.
>
> **Why.** To run the marketplace, let buyers reach sellers, keep the site safe and answer your messages. We don't sell your data and we don't show ads based on it.
>
> **Views.** To count listing views we store a random code in your browser, not your name.
>
> **Deleting.** Delete any listing at any time, or delete your whole account from *Edit profile*; your listings go with it. Contact us if you need help.
>
> **Contact.** Questions about your data? Use our Contact page.

### 13. 404 — any unknown path
**This page wandered off.** `Let's get you back to the market.` Button `Go to Msika`.

## Data
PocketBase collections in `pocketbase/schema.json` (validated offline with `--check`):

| Collection | Holds | Who can see / do what |
|---|---|---|
| `users` (auth) | email + password sign-in; built-in `name`, `avatar`; added `phone`, `town`, `banned` (admin-only), `website` (honeypot) | Anyone can view a single profile (seller card / public profile; email stays hidden); list only yourself; edit/delete only yourself; `banned` cannot be set by users; banned users cannot sign in |
| `listings` | `seller`, `title`, `description`, `category`, `condition`, `price` (whole Kwacha, 0 when free), `is_free`, `negotiable`, `town`, `area`, `photos` (1–3, ≤3 MB each, thumbs 400x400 and 800x0), `status` (active/sold), `hidden` (admin-only) | Public read unless hidden or seller banned (owner always sees own); signed-in non-banned users create their own; only the seller edits/deletes; nobody but the admin sets `hidden` |
| `favourites` | `user` + `listing`, unique per pair | Private to each user |
| `reports` | `listing`, optional `reporter`, `reason`, `details`, `status` (admin-only), honeypot | Anyone can send; only the owner reads in the dashboard |
| `listing_views` | `listing` + random browser `viewer` id, unique per pair | Anyone creates; nobody reads |
| `listing_view_counts` (view) | `id` = listing id, `views` | Public read; fetch by listing id (missing = 0 views) |
| `messages` | contact form: `name`, `email`, `phone`, `topic`, `message`, honeypot | Anyone sends; owner reads in the dashboard |

Rate limits: `/api` raised to 3000 per 5 min (SSR requests all come from the server's IP and Zambian mobile networks share IPs); contact 5/10 min; reports 10/10 min; listings 20/hour per signed-in IP; sign-ups 30/hour; views 300/5 min.

Moderation (dashboard `/_/`): tick `hidden` on a listing, tick `banned` on a user, work through `reports` (set `status`). Seed records: none — listings need a real seller, so the grid starts empty.

Frontend notes: send `status: "active"` on create; send `price: 0` with `is_free: true`; never send `hidden`/`banned`; normalise phone to `+260XXXXXXXXX` (strip spaces, leading 0 → +260, 9-digit → +260) for `wa.me/260…` and `tel:`; record a view once per browser per listing via `listing_views` and ignore `validation_not_unique`.

## Images
Listing photos come from sellers. The site itself needs only a few supporting images; the brief asks
for a light, fast site, so keep them small (≤ 1200 px, lazy-loaded).

Unsplash could not be reached from the content session (unsplash.com blocked by the session's network
allowlist; no `UNSPLASH_ACCESS_KEY`), so the photos below are briefs only.

1. **About hero** — busy open-air African street market with second-hand goods and people trading; warm daylight; landscape 16:9.
   Search theme: `african market`. Expected alt: "Shoppers and traders at a busy open-air market".
   Image file: `msika-about-market.jpg`
   Image gap: unsplash.com not reachable from this session; source at the barrier or ask for an Unsplash key.
2. **Safety page** — two people meeting in a public place handing over a phone / item; landscape 3:2.
   Search theme: `handing over phone`. Expected alt: "Two people exchanging a phone in a public place".
   Image file: `msika-safety-meet.jpg`
   Image gap: as above.
3. **Sell banner / empty state** — hand holding an Android phone taking a photo of an item at home; square 1:1.
   Search theme: `smartphone photo hand`. Expected alt: "Hand holding a phone, taking a photo of an item to sell".
   Image file: `msika-sell-phone.jpg`
   Image gap: as above. Fallback: an inline SVG illustration in brand colours (say so if used).
4. **Default share image (og:image)** — not a photo: wordmark on deep green with the flag stripes, 1200x630, made by the design step.
