// Contact form submission through Netlify Forms.
//
// Netlify finds the form from the static copy in public/contact-form.html, so its field
// names must match the ones sent here. Submissions appear in the Netlify dashboard.
//
// Off unless VITE_CONTACT_FORM=netlify. Turn it on only after a test message has shown up
// in Netlify: with form detection off, a post can look successful and go nowhere.

export const contactEnabled = import.meta.env.VITE_CONTACT_FORM === 'netlify'

export async function submitContact(data) {
  if (!contactEnabled) throw new Error('Contact form is not connected')
  const res = await fetch('/contact-form.html', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ 'form-name': 'contact', ...data }).toString(),
  })
  if (!res.ok) throw new Error(`Could not send message (${res.status})`)
}

export const topics = [
  'Booking an appointment',
  'Questions about a treatment',
  'Pricing',
  'Gift certificates',
  'Other',
]

export const referralSources = [
  'Search engine',
  'Social media',
  'Friend referral',
  'Local directory',
  'Previous client',
  'Other',
]
