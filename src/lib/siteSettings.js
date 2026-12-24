// Contact details, hours and booking rules, editable in Sanity ("Site settings").
// Each field falls back to the defaults in src/data/ when it is empty, invalid,
// or Sanity can't be reached.

import { useEffect, useState } from 'react'
import { contactDefaults } from '../data/contact'
import * as availability from '../data/availability'

const hasSanity = Boolean(import.meta.env.VITE_SANITY_PROJECT_ID)

const QUERY = `*[_id == "siteSettings"][0]{
  email, phone, location, weeklyHours[]{day, open, close}, blockedDates,
  sessionLengths, bufferMinutes, minNoticeHours, bookingWindowDays
}`

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const text = (value, fallback) => (typeof value === 'string' && value.trim() ? value.trim() : fallback)
const whole = (value, min, fallback) => (Number.isInteger(value) && value >= min ? value : fallback)

function hoursFrom(rows) {
  if (!Array.isArray(rows) || !rows.length) return availability.weeklyHours
  const week = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null }
  for (const { day, open, close } of rows) {
    if (day in week && TIME.test(open) && TIME.test(close) && open < close) week[day] = { open, close }
  }
  return week
}

function normalize(doc) {
  const lengths = (doc?.sessionLengths ?? []).filter((n) => Number.isInteger(n) && n > 0).sort((a, b) => a - b)
  return {
    email: text(doc?.email, contactDefaults.email),
    phone: text(doc?.phone, contactDefaults.phone),
    location: text(doc?.location, contactDefaults.location),
    weeklyHours: hoursFrom(doc?.weeklyHours),
    blockedDates: doc?.blockedDates ?? availability.blockedDates,
    sessionLengths: lengths.length ? lengths : availability.sessionLengths,
    bufferMinutes: whole(doc?.bufferMinutes, 0, availability.bufferMinutes),
    minNoticeHours: whole(doc?.minNoticeHours, 0, availability.minNoticeHours),
    bookingWindowDays: whole(doc?.bookingWindowDays, 1, availability.bookingWindowDays),
  }
}

const defaults = normalize(null)
let cache = hasSanity ? null : defaults
let request = null

function load() {
  request ??= import('./sanity')
    .then(({ sanity }) => sanity.fetch(QUERY))
    .then((doc) => (cache = normalize(doc)))
    .catch((err) => {
      console.error('[settings] could not load from Sanity, using defaults', err)
      return (cache = defaults)
    })
  return request
}

// Returns { settings, loading }. `settings` holds the defaults while loading.
export function useSiteSettings() {
  const [settings, setSettings] = useState(cache)
  useEffect(() => {
    if (!settings) load().then(setSettings)
  }, [settings])
  return { settings: settings ?? defaults, loading: !settings }
}
