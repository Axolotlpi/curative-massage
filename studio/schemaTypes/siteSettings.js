// Sanity Studio schema: one "Site settings" document for contact details, hours and
// booking rules. The website reads it in src/lib/siteSettings.js. Anything left empty
// uses the default in src/data/; an empty email or phone is hidden on the site.
// sanity.config.js keeps it to a single document with the ID "siteSettings".

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const timeField = (name, title) => ({
  name,
  title,
  type: 'string',
  description: '24-hour time, e.g. 09:00 or 18:00',
  validation: (Rule) => Rule.required().regex(TIME, { name: '24-hour time' }),
})

export default {
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  groups: [
    { name: 'contact', title: 'Contact', default: true },
    { name: 'hours', title: 'Hours & booking' },
  ],
  fields: [
    { name: 'email', title: 'Public email', type: 'string', group: 'contact', validation: (Rule) => Rule.email() },
    { name: 'phone', title: 'Public phone', type: 'string', group: 'contact', description: 'e.g. (210) 555-0100' },
    { name: 'location', title: 'Location', type: 'string', group: 'contact', description: 'e.g. San Antonio, Texas' },
    {
      name: 'weeklyHours',
      title: 'Weekly hours',
      type: 'array',
      group: 'hours',
      description: 'Add one row per open day. Days without a row are closed.',
      validation: (Rule) =>
        Rule.custom((rows) => {
          const days = (rows ?? []).map((row) => row.day)
          return new Set(days).size === days.length || 'Each day can only be listed once.'
        }),
      of: [
        {
          type: 'object',
          name: 'dayHours',
          fields: [
            {
              name: 'day',
              title: 'Day',
              type: 'number',
              options: { list: DAYS.map((title, value) => ({ title, value })) },
              validation: (Rule) => Rule.required(),
            },
            timeField('open', 'Opens'),
            timeField('close', 'Closes'),
          ],
          validation: (Rule) =>
            Rule.custom((row) => !row?.open || !row?.close || row.open < row.close || 'Closing time must be after opening time.'),
          preview: {
            select: { day: 'day', open: 'open', close: 'close' },
            prepare: ({ day, open, close }) => ({ title: DAYS[day] ?? 'Choose a day', subtitle: `${open ?? '?'} – ${close ?? '?'}` }),
          },
        },
      ],
    },
    {
      name: 'blockedDates',
      title: 'Days off',
      type: 'array',
      group: 'hours',
      description: 'Holidays, vacation and other dates that cannot be booked.',
      of: [{ type: 'date' }],
    },
    {
      name: 'sessionLengths',
      title: 'Session lengths (minutes)',
      type: 'array',
      group: 'hours',
      of: [{ type: 'number', validation: (Rule) => Rule.integer().min(15).max(240) }],
      validation: (Rule) => Rule.unique(),
    },
    { name: 'bufferMinutes', title: 'Break between sessions (minutes)', type: 'number', group: 'hours', validation: (Rule) => Rule.integer().min(0).max(240) },
    { name: 'minNoticeHours', title: 'Minimum notice (hours)', type: 'number', group: 'hours', validation: (Rule) => Rule.integer().min(0).max(720) },
    { name: 'bookingWindowDays', title: 'How far ahead clients can book (days)', type: 'number', group: 'hours', validation: (Rule) => Rule.integer().min(1).max(365) },
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
}
