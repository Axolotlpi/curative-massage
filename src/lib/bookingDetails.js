export const emptyBookingDetails = { fullName: '', phone: '', email: '' }

export function validateBookingDetails(values) {
  const errors = {}
  if (!values.fullName.trim()) errors.fullName = 'Please enter your full name.'
  if (!values.phone.trim()) errors.phone = 'Please enter your phone number.'
  else if (!/^[\d\s()+.-]{7,}$/.test(values.phone)) errors.phone = 'Please enter a valid phone number.'
  if (!values.email.trim()) errors.email = 'Please enter your email.'
  else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Please enter a valid email.'
  return errors
}
