import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import IntakeForm, { emptyIntake, validateIntake } from '../components/booking/IntakeForm'
import { studioNow } from '../lib/booking'

const actionClass = 'rounded-lg bg-slate-blue px-6 py-3 text-sm uppercase tracking-[0.12em] text-cream-light shadow-sm transition hover:bg-slate-blue-dark disabled:cursor-not-allowed disabled:opacity-40'

export default function IntakePage() {
  const [values, setValues] = useState(emptyIntake)
  const [errors, setErrors] = useState({})
  const [reviewing, setReviewing] = useState(false)
  const topRef = useRef(null)
  const today = studioNow().date

  const review = (event) => {
    event.preventDefault()
    const found = validateIntake(values)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      const input = document.getElementById(first) || document.querySelector(`[name="${first}"]`)
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      input?.focus({ preventScroll: true })
      return
    }
    setReviewing(true)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const summary = [
    ['Name', values.fullName],
    ['Date of birth', values.dob],
    ['Phone / Email', `${values.phone} · ${values.email}`],
    ['Address', [values.street, values.city, values.state, values.zip].filter(Boolean).join(', ')],
    ['Emergency contact', `${values.emergencyName} · ${values.emergencyPhone}`],
    ['Health history', [...values.conditions.filter((item) => item !== 'Other'), values.conditions.includes('Other') && values.conditionsOther].filter(Boolean).join(', ') || 'None checked'],
    ['Areas of concern', values.concerns],
    ['Medications', values.medications],
    ['Pressure', values.pressure],
    ['Focus on', values.focusAreas],
    ['Avoid', values.avoidAreas],
    ['Product allergies', values.hasAllergies === 'no' ? 'None' : [...values.allergyItems.filter((item) => item !== 'Other'), values.allergyItems.includes('Other') && values.allergyOther].filter(Boolean).join(', ')],
    ['Reactions / ingredients to avoid', values.hasAllergies === 'yes' ? values.allergyDetails : ''],
    ['Signed', `${values.signature} · ${today}`],
  ]

  return (
    <>
      <section className="bg-cream px-6 pt-28 pb-14 text-center md:pt-32">
        <h1 className="font-display text-4xl uppercase tracking-wide md:text-6xl">Client intake form</h1>
        <p className="mx-auto mt-8 max-w-xl text-sm uppercase leading-relaxed tracking-[0.08em] text-slate-blue/85">
          Health history, preferences, and consent for your massage session. This form is separate from booking and does not reserve an appointment.
        </p>
        <Link to="/book" className="mt-5 inline-block text-xs uppercase tracking-[0.12em] underline underline-offset-4">Need an appointment? Book a session</Link>
      </section>
      <section ref={topRef} className="scroll-mt-20 bg-cream px-6 pb-28 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-10 rounded-xl border border-slate-blue/20 bg-white/25 px-5 py-4 text-xs uppercase leading-relaxed tracking-[0.06em]" role="note">
            Preview only — online intake submission is not connected. Nothing is sent or saved. Do not enter real health information yet.
          </p>
          {reviewing ? (
            <div>
              <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">Review intake</h2>
              <dl className="mt-8">
                {summary.filter(([, value]) => value).map(([label, value]) => (
                  <div key={label} className="grid gap-1 border-b border-slate-blue/15 py-3 sm:grid-cols-[200px_1fr] sm:gap-6">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-blue/60">{label}</dt>
                    <dd className="break-words text-sm tracking-wide">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
                <button type="button" onClick={() => setReviewing(false)} className="text-sm uppercase tracking-[0.12em] underline underline-offset-4">Edit intake</button>
                <button type="button" disabled className={actionClass}>Submission not connected</button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={review}>
              <IntakeForm values={values} setValues={setValues} errors={errors} setErrors={setErrors} signedDate={today} />
              <div className="mt-12 flex justify-end">
                <button type="submit" className={actionClass}>Review intake</button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
