# Curative Massage & Bodyworks

Website for Curative Massage & Bodyworks, built with React, Vite and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Pages

- `/` home
- `/services` massage services with the interactive treatments panel
- `/contact` contact form (no backend yet, see `src/lib/contact.js`)
- `/book` booking preview: treatment, calendar and contact details; no health intake
- `/intake` standalone health intake, consent and signature preview

Booking and intake are public, separately shareable pages. Both support review only:
submission is disabled until a backend is selected. Calendar times are examples,
not live availability; neither page sends, saves or reserves anything.
The existing `/book?treatment=swedish` service-selection links still work.

Backend choice and the later Booking Links management screen are tracked in
[`docs/booking-roadmap.md`](docs/booking-roadmap.md).

## Browser tests

```bash
npx playwright install chromium
npm test
```

## Deploy

Hosted on Vercel. `vercel.json` sends every route to `index.html` so links like `/services` work on refresh.

## Content management (Sanity)

Massage techniques (name, description, price, order, show/hide) are managed in Sanity:
project `r83xatdb` (curative-massage-bodyworks), dataset `production`, document type `treatment`.
The Studio's schema matches `sanity/schemaTypes/treatment.js` in this repo.

- Local: `.env.local` sets `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` (see `.env.example`).
- Vercel: the same two variables must be set in Project → Settings → Environment Variables.
- Allowed origins (CORS): http://localhost:3333 (Studio), http://localhost:5173, https://curative-massage.vercel.app.
  Add any custom domain there too when the site moves to one.
- If Sanity can't be reached, the site falls back to the list in `src/data/treatments.js`.
