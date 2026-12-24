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
- `/contact` contact form (Netlify Forms, off until tested; see Deploy)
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

Hosted on Netlify; `netlify.toml` holds the build, public Sanity settings and route fallback.

To turn on the contact form:

1. In Netlify, open Forms and enable form detection, then redeploy.
2. Post a test message to `/contact-form.html` and confirm it appears under Forms.
3. Uncomment `VITE_CONTACT_FORM` in `netlify.toml`, and set up an email notification in Netlify.

Don't skip step 2: without form detection a post can look successful and go nowhere.

## Content management (Sanity)

Project `r83xatdb` (curative-massage-bodyworks), dataset `production`. Schemas are in `sanity/schemaTypes/`:

- `treatment`: massage techniques (name, description, price, order, show/hide).
- `siteSettings`: email, phone, location, weekly hours, days off, session lengths and booking rules.
  One document, with the ID `siteSettings`. The Studio needs this schema added before it can be edited.

Empty settings use the defaults in `src/data/`. An empty email or phone, and prices still
written as `$XX`, are hidden on the site.

To open settings as a single document in the Studio, use this in `sanity.config`:

```js
structureTool({
  structure: (S) =>
    S.list().title('Content').items([
      S.listItem().title('Site settings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.documentTypeListItem('treatment'),
    ]),
})
```

- Local: `.env.local` sets `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` (see `.env.example`).
- Allowed origins (CORS): the live site's address must be added in the Sanity project's API settings,
  or browsers can't load the content and the site shows the local defaults.
