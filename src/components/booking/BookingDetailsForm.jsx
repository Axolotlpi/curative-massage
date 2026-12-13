import { Field, inputClass } from '../form'

export default function BookingDetailsForm({ values, setValues, errors, setErrors }) {
  const onInput = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }
  return (
    <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
      {[
        ['fullName', 'Full name', 'text', 'name'],
        ['phone', 'Phone number', 'tel', 'tel'],
        ['email', 'Email address', 'email', 'email'],
      ].map(([name, label, type, autoComplete]) => (
        <Field key={name} label={label} name={name} error={errors[name]}>
          <input
            id={name} name={name} type={type} autoComplete={autoComplete}
            value={values[name]} onChange={onInput} className={inputClass}
            aria-invalid={errors[name] ? true : undefined}
            aria-describedby={errors[name] ? `${name}-error` : undefined}
          />
        </Field>
      ))}
    </div>
  )
}
