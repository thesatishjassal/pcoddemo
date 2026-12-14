# PCOS session funnel: final demo

**Start here:** open `vsl.html` (video sales page) in a browser, or in VS Code use Live Server.
Demo path: `vsl.html` → click Play → Book button appears → `checkout.html` (3 steps) →
`offer.html` → `thank-you.html`. Payment is skipped until Stripe links are added.
`index.html` is the long-form version of the same page.

Folder: pages in the root, `assets/css`, `assets/js` (edit only `config.js`), `assets/img` (photos, see its README).
Turn off the "Demo preview" bar with `proof.demo: false` once real content is in.

## Photos currently used (Pexels, free licence, no attribution needed)
Doctor: Pexels photo 7904471 by Anna Tarazevich. Testimonials: 1130623, 5270668, 2744193. Reel covers: 7904463, 7904470, 7904476.
They load straight from Pexels, so the demo needs internet. For a stable copy run `node tools/download-media.mjs`
(then point `expertPhoto` and the testimonial `photo` values at the saved files). Reels still need video files.
Pexels asks that people in photos aren't shown in a misleading or sensitive way: keep the demo bar on and never present them as a real doctor or real patients.

## Adding the doctor photos, testimonial photos and reels
Pick the media on Pexels, then either paste direct links into `tools/download-media.mjs` and run
`node tools/download-media.mjs`, or drop the files in by hand with these names:
`assets/img/doctor.jpg`, `client-1/2/3.jpg`, `assets/video/reel-1/2/3.mp4`. Then set each reel's
`src` in `assets/js/config.js` (for example `"assets/video/reel-1.mp4"`). Choose portrait (9:16) videos for reels.
Stock people are for the demo only. The demo bar stays on until you set `proof.demo` to false.

---

# PCOS session funnel (HTML / CSS / BEM)

A complete funnel for an expert selling ONE paid online session:

| Page | What it does |
|---|---|
| `index.html` | Sales page: hero, pain points, what's included, how it works, expert, offer, FAQ |
| `checkout.html` | 3 steps: time + Google Meet/Zoom → details + WhatsApp opt-in → add-ons + pay |
| `offer.html` | One-time offer after payment (7-day meal plan) |
| `thank-you.html` | Booking card, Add to Google Calendar / Apple / Outlook, reminder timeline, prep checklist |

Plain HTML, CSS and JavaScript. No framework, no build step, no server code.

## Run it
- Easiest: in VS Code, right-click `index.html` → **Open with Live Server** (or click **Go Live** in the status bar).
- Or just double-click `index.html`.

Payment is skipped for now: **Pay** goes straight to the offer page, then the thank-you page.

## Edit everything in one file
`assets/js/config.js`: expert name and bio, price, session length, bookable times,
add-ons, the one-time offer, cancellation policy, payment links and the Make.com webhook.
Everything marked SAMPLE is placeholder content. Replace it before going live, and only
list qualifications the expert really holds.

Expert photo: in `index.html`, replace the initials inside `.expert__photo` with an `<img>`.

## Switch on payments (Stripe Payment Links, no code)
1. Stripe → Payment Links: create 4 links (session, + blood test review, + recording,
   + both) and 1 for the meal plan.
2. Set each link's "After payment" redirect to
   `https://YOUR-SITE/offer.html?session_id={CHECKOUT_SESSION_ID}`
   and the meal plan link's redirect to
   `https://YOUR-SITE/thank-you.html?session_id={CHECKOUT_SESSION_ID}&upsell=added`
3. Paste the URLs into `paymentLinks` in `config.js`.
The booking time, video choice and add-ons are sent to Stripe as the `client_reference_id`,
so you can match each payment to its booking.

## Calendar, Meet/Zoom links and reminders (Make.com)
Paste a Make "Custom webhook" URL into `makeWebhook`. Every booking sends:
name, email, phone, `whatsapp_reminders`, `slot_utc`, `slot_uk`, `platform`, `addons`, `total_gbp`.
In Make:
1. **Google Calendar → Create an event** (with Google Meet) or **Zoom → Create a meeting**.
2. **Gmail → Send an email**: confirmation with the link.
3. **Tools → Sleep / scheduled scenario**: email reminders 24 hours and 1 hour before.
4. **WhatsApp Business Cloud → Send a template message**: 2 hours before, only if `whatsapp_reminders = yes`.

Before going live, connect real availability (Calendly, Cal.com or Google Calendar via Make)
so booked times disappear. Until then, every time in `availability` shows as free.

## Code structure (BEM)
- `assets/css/main.css`: one stylesheet. Blocks: `site-header`, `btn`, `hero`, `phone`, `screen`,
  `section-head`, `pain`, `outcome`, `journey`, `expert`, `offer`, `promise`, `faq`, `checkout`,
  `progress`, `panel`, `date-picker`, `slot-grid`, `choice`, `field`, `check`, `bump`, `summary`,
  `upsell`, `thanks`, `booking-card`, `timeline`, `prep-list`.
- `assets/js/core.js`: shared helpers (UK time, money, tracking, scroll reveal).
- `assets/js/landing.js`, `checkout.js`, `offer.js`, `thank-you.js`: one script per page.

Tracking: events are pushed to `dataLayer` for Google Tag Manager (`cta_click`, `slot_selected`,
`begin_checkout`, `generate_lead`, `order_bump`, `add_payment_info`, `upsell_accept`,
`upsell_decline`, `add_to_calendar`, `purchase`).

## Demo social proof
`proof` in `config.js` drives the testimonials, credential cards and expert portrait.
With `demo: true` every item shows a "Sample" badge and uses drawn portraits and made-up
certificates, so you can show the funnel to a prospect. For a real client:
1. Set `demo: false`.
2. Put the expert's photo in `assets/img/` and set `expertPhoto`.
3. Replace `credentials` with certificates she really holds.
4. Replace `testimonials` with real feedback you have written permission to use.
Never publish sample testimonials or certificates as if they were real.

## VSL page
`vsl.html` is the video sales letter version of the landing page: headline, video, a Book button
that appears after `vsl.ctaDelaySeconds`, then proof, offer and FAQ. Set the video in `config.js`
(`vsl.videoUrl`: YouTube, Vimeo or .mp4). With no link it shows a demo player. Use `vsl-script.md`
to record it. Point ad traffic at `vsl.html` and keep `index.html` for organic visitors.
