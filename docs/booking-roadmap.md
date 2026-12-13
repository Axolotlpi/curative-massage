# Booking and intake roadmap

## Agreed scope

- Keep the existing custom website/form styling.
- Separate booking at `/book` from intake at `/intake`.
- Both URLs are public and directly shareable for now. No authentication or private-token behavior is implied.
- Booking collects a service, duration, example date/time, new/returning-client selection, and basic contact details only.
- The full health history, preferences, emergency contact, consent and signature remain on the independent intake page.
- Do not require intake completion to preview a booking. Do not claim an intake is on file without a backend lookup.
- Backend remains undecided; Fieldnotes is a candidate, not a selected integration.
- Until connected, both flows allow validation/review only. Submission is disabled and neither flow sends, saves, logs, or reserves anything.

## Later: Booking Links screen

Planned staff interface, potentially in Sanity Studio:

- Generate a booking link.
- Copy the generated URL.
- Revoke a link.
- Show its status.

Candidate statuses discussed: active, used, expired, revoked. Active/revoked require persisted lifecycle state; used/expired should only appear when real usage/expiry rules exist. Do not simulate lifecycle state in the current public-page implementation.

Additional restrictions (service/duration presets, expiry, single-use, recipient identity and date restrictions) are deferred. No CMS schema, Studio deployment, token generation, or revocation backend is included in this UI split.

## Backend boundary

Treat booking requests and intake submissions as separate operations with separate payloads. Choose endpoints only after deciding between Fieldnotes and another backend. Do not route health intake through a generic email form service without reviewing its privacy/security suitability.

A generic form-submission API can receive a booking *request*, but it is not an availability engine. Confirmed bookings still need authoritative conflict checking/reservation and clear request-versus-confirmed status.

The existing `getBookedSlots()` and `submitBooking()` in `src/lib/booking.js` remain prototype hooks. The preview uses only the former's empty placeholder availability; the disabled UI does not call the fake submission hook. Replace the hooks before enabling submissions. The unrelated contact form is unchanged and still has its original prototype backend.

## Follow-up before real intake use

- Private storage, access controls, retention/deletion and any applicable agreements.
- Backend validation, including date-of-birth and phone validation hardening.
- Appropriate signature/consent records and timestamps.
- Appointment/client association without personal details in URLs.
- No health information in public Sanity documents, logs or browser persistence.

## Tests

`npm test` runs Playwright against a local Vite server. Install Chromium with `npx playwright install chromium` on a fresh machine. Tests use synthetic data only and must not contact a production submission endpoint.
