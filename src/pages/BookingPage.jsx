import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTreatments } from '../lib/treatments'
import { useSiteSettings } from '../lib/siteSettings'
import { getBookedSlots, formatDate, formatTime, formatDuration } from '../lib/booking'
import DateTimePicker from '../components/booking/DateTimePicker'
import BookingDetailsForm from '../components/booking/BookingDetailsForm'
import { emptyBookingDetails, validateBookingDetails } from '../lib/bookingDetails'

function Stepper({ step, onJump, steps }) {
  return (
    <ol className="mx-auto flex max-w-3xl items-center">
      {steps.map((label, i) => {
        const done = i < step, current = i === step
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <button
              type="button"
              onClick={() => done && onJump(i)}
              disabled={!done}
              aria-current={current ? 'step' : undefined}
              className="group flex flex-col items-center gap-2 disabled:cursor-default"
            >
              <span className={`grid h-9 w-9 place-items-center rounded-full border text-xs transition-all duration-300 ${
                current ? 'scale-110 border-slate-blue bg-slate-blue text-cream-light'
                  : done ? 'border-slate-blue bg-slate-blue/10 text-slate-blue group-hover:bg-slate-blue/20'
                  : 'border-slate-blue/30 text-slate-blue/40'
              }`}>
                {done ? (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : i + 1}
              </span>
              <span className={`hidden text-[10px] uppercase tracking-[0.15em] sm:block ${current ? 'text-slate-blue' : 'text-slate-blue/55'}`}>{label}</span>
            </button>
            {i < steps.length - 1 && (
              <span className="mx-2 h-px flex-1 bg-slate-blue/20 sm:mx-3 sm:-mt-6">
                <span className={`block h-px bg-slate-blue transition-all duration-500 ${done ? 'w-full' : 'w-0'}`} />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function NavButtons({ onBack, onNext, nextLabel = 'Continue', nextDisabled, busy }) {
  return (
    <div className="mt-12 flex items-center justify-between gap-4">
      {onBack ? (
        <button type="button" onClick={onBack} className="text-sm uppercase tracking-[0.12em] text-slate-blue/75 hover:text-slate-blue">
          ← Back
        </button>
      ) : <span />}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled || busy}
        className="rounded-lg bg-slate-blue px-6 py-3 text-sm uppercase tracking-[0.12em] text-cream-light shadow-sm transition hover:bg-slate-blue-dark disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? 'Sending…' : nextLabel}
      </button>
    </div>
  )
}

function SummaryRow({ label, children }) {
  if (!children || (Array.isArray(children) && !children.length)) return null
  return (
    <div className="grid gap-1 border-b border-slate-blue/15 py-3 sm:grid-cols-[200px_1fr] sm:gap-6">
      <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-blue/60">{label}</dt>
      <dd className="text-sm tracking-wide">{children}</dd>
    </div>
  )
}

export default function BookingPage() {
  const [params] = useSearchParams()
  const { treatments, loading: treatmentsLoading } = useTreatments()

  const { settings, loading: settingsLoading } = useSiteSettings()
  const { sessionLengths } = settings

  const [step, setStep] = useState(0)
  // Pre-selected from the Services page's "Book" link (?treatment=swedish); ignored if it doesn't match.
  const [treatmentId, setTreatmentId] = useState(params.get('treatment'))
  const [chosenDuration, setDuration] = useState(null)
  const duration = sessionLengths.includes(chosenDuration) ? chosenDuration : sessionLengths[0]
  const [slot, setSlot] = useState({ date: null, time: null })
  const [clientType, setClientType] = useState('') // 'new' | 'returning'
  const [booked, setBooked] = useState([])
  const [details, setDetails] = useState(emptyBookingDetails)
  const [errors, setErrors] = useState({})
  const topRef = useRef(null)

  const treatment = treatments.find((t) => t.id === treatmentId)

  const steps = ['Session', 'Date & time', 'Your details', 'Review']
  const clientReady = clientType === 'new' || clientType === 'returning'

  useEffect(() => { getBookedSlots().then(setBooked) }, [])

  const go = (n) => {
    setStep(n)
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const nextFromDetails = () => {
    const found = validateBookingDetails(details)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      const el = document.getElementById(first) || document.querySelector(`[name="${first}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el?.focus?.({ preventScroll: true })
      return
    }
    go(3)
  }

  const appointmentLine = treatment && slot.time != null &&
    `${formatDate(slot.date)} · ${formatTime(slot.time)} · ${formatDuration(duration)}`

  return (
    <>
      <section className="bg-cream px-6 pt-28 pb-14 text-center md:pt-32">
        <h1 className="font-display text-4xl uppercase tracking-wide md:text-6xl">Book a session</h1>
        <p className="mx-auto mt-8 max-w-xl text-sm uppercase leading-relaxed tracking-[0.08em] text-slate-blue/85">
          Choose your treatment and a time that suits you, then enter your contact details. Health history and consent are completed separately on the intake form.
        </p>
      </section>

      <section ref={topRef} className="scroll-mt-20 bg-cream px-6 pb-28 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-10 rounded-xl border border-slate-blue/20 bg-white/25 px-5 py-4 text-xs uppercase leading-relaxed tracking-[0.06em]" role="note">
            Preview only — online booking is not connected. Times are examples, not live availability. Nothing is sent, saved, or reserved.
          </p>
          <Stepper step={step} onJump={go} steps={steps} />

              <div key={step} className="animate-treatment-in mt-14">
                {/* STEP 1: session */}
                {step === 0 && (
                  <div>
                    <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">Choose your treatment</h2>
                    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {treatmentsLoading && [1, 2, 3].map((i) => (
                        <div key={i} className="h-40 animate-pulse rounded-2xl border border-slate-blue/15 bg-white/20" aria-hidden />
                      ))}
                      {treatments.map((t) => {
                        const active = t.id === treatmentId
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setTreatmentId(t.id)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-6 text-left transition-all duration-300 ${
                              active ? 'border-slate-blue bg-slate-blue text-cream shadow-lg' : 'border-slate-blue/25 hover:border-slate-blue/60 hover:bg-white/20'
                            }`}
                          >
                            <span className={`font-display text-xl uppercase tracking-wide ${active ? 'text-white' : ''}`}>{t.title}</span>
                            <span className={`mt-3 line-clamp-2 block text-[11px] uppercase leading-relaxed tracking-[0.06em] ${active ? 'text-cream/85' : 'text-slate-blue/75'}`}>
                              {t.description}
                            </span>
                            <span className={`mt-4 block font-display text-sm tracking-wide ${active ? 'text-white' : ''}`}>{t.price}</span>
                          </button>
                        )
                      })}
                    </div>

                    <h3 className="mt-12 font-display text-xl uppercase tracking-wide">Session length</h3>
                    <div className="mt-5 flex flex-wrap gap-3">
                      {sessionLengths.map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => { setDuration(len); setSlot({ date: slot.date, time: null }) }}
                          aria-pressed={len === duration}
                          className={`rounded-full border px-6 py-2.5 text-sm uppercase tracking-[0.1em] transition ${
                            len === duration ? 'border-slate-blue bg-slate-blue text-cream-light' : 'border-slate-blue/40 hover:border-slate-blue'
                          }`}
                        >
                          {len} min
                        </button>
                      ))}
                    </div>

                    <h3 className="mt-12 font-display text-xl uppercase tracking-wide">Have you visited before?</h3>
                    <div className="mt-5 grid gap-4 sm:max-w-2xl sm:grid-cols-2">
                      {[
                        ['new', 'New client', 'First time booking with me'],
                        ['returning', 'Returning client', "I've had a session here before"],
                      ].map(([value, title, sub]) => {
                        const active = clientType === value
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setClientType(value)}
                            aria-pressed={active}
                            className={`rounded-2xl border p-5 text-left transition-all duration-300 ${
                              active ? 'border-slate-blue bg-slate-blue text-cream shadow-lg' : 'border-slate-blue/25 hover:border-slate-blue/60 hover:bg-white/20'
                            }`}
                          >
                            <span className={`block font-display text-lg uppercase tracking-wide ${active ? 'text-white' : ''}`}>{title}</span>
                            <span className={`mt-1 block text-[11px] uppercase tracking-[0.06em] ${active ? 'text-cream/80' : 'text-slate-blue/70'}`}>{sub}</span>
                          </button>
                        )
                      })}
                    </div>

                    <p className="mt-8 text-xs uppercase leading-relaxed tracking-[0.06em] text-slate-blue/85">
                      Intake is separate from booking. You can complete it at <Link to="/intake" className="underline underline-offset-4">the intake form</Link>.
                    </p>

                    <NavButtons onNext={() => go(1)} nextDisabled={!treatment || !clientReady || settingsLoading} />
                  </div>
                )}

                {/* STEP 2: date & time */}
                {step === 1 && (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">Pick a date & time</h2>
                      <p className="text-xs uppercase tracking-[0.1em] text-slate-blue/70">{treatment.title} · {formatDuration(duration)}</p>
                    </div>
                    <div className="mt-8">
                      <DateTimePicker settings={settings} duration={duration} booked={booked} date={slot.date} time={slot.time} onChange={setSlot} />
                    </div>
                    <NavButtons onBack={() => go(0)} onNext={() => go(2)} nextDisabled={slot.time == null} />
                  </div>
                )}

                {/* STEP 3: contact details only; intake has its own route. */}
                {step === 2 && (
                  <div>
                    <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">Your details</h2>
                    <p className="mt-3 text-xs uppercase leading-relaxed tracking-[0.08em] text-slate-blue/75">
                      Enter your contact details for this booking. Health history and consent belong on the separate intake form.
                    </p>
                    <div className="mt-10">
                      <BookingDetailsForm values={details} setValues={setDetails} errors={errors} setErrors={setErrors} />
                    </div>
                    <NavButtons onBack={() => go(1)} onNext={nextFromDetails} nextLabel="Review booking" />
                  </div>
                )}

                {/* STEP 4: review */}
                {step === 3 && (
                  <div>
                    <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">Review & confirm</h2>

                    <div className="mt-8 rounded-2xl bg-slate-blue p-6 text-cream sm:p-8">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.15em] text-cream/60">Your appointment</p>
                          <p className="mt-2 font-display text-2xl uppercase tracking-wide text-white">{treatment.title}</p>
                          <p className="mt-2 text-sm uppercase tracking-[0.08em]">{appointmentLine}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.08em] text-cream/65">{treatment.price && `${treatment.price} · `}San Antonio time</p>
                        </div>
                        <button type="button" onClick={() => go(1)} className="text-xs uppercase tracking-[0.12em] text-cream/75 underline underline-offset-4 hover:text-white">
                          Change
                        </button>
                      </div>
                    </div>

                    <div className="mt-8 flex items-baseline justify-between">
                      <h3 className="font-display text-xl uppercase tracking-wide">Your details</h3>
                      <button type="button" onClick={() => go(2)} className="text-xs uppercase tracking-[0.12em] text-slate-blue/75 underline underline-offset-4 hover:text-slate-blue">
                        Edit
                      </button>
                    </div>
                    <dl className="mt-4">
                      <SummaryRow label="Client">{clientType === 'new' ? 'New client' : 'Returning client'}</SummaryRow>
                      <SummaryRow label="Name">{details.fullName}</SummaryRow>
                      <SummaryRow label="Phone / Email">{details.phone} · {details.email}</SummaryRow>
                    </dl>

                    <NavButtons onBack={() => go(2)} nextLabel="Submission not connected" nextDisabled />
                  </div>
                )}
              </div>
        </div>
      </section>
    </>
  )
}
