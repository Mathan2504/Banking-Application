export const required = (label) => ({
  required: `${label} is required`,
})

export const emailRules = {
  required: 'Email is required',
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Enter a valid email address',
  },
}

export const phoneRules = {
  required: 'Phone number is required',
  pattern: {
    value: /^[6-9]\d{9}$/,
    message: 'Enter a valid 10-digit phone number',
  },
}

export const nameRules = {
  required: 'Full name is required',
  minLength: { value: 2, message: 'Name must be at least 2 characters' },
  maxLength: { value: 60, message: 'Name is too long' },
}

export const positiveAmountRules = {
  required: 'Amount is required',
  min: { value: 1, message: 'Amount must be greater than 0' },
  valueAsNumber: true,
}

export const passwordRules = {
  required: 'Password is required',
  minLength: { value: 6, message: 'Password must be at least 6 characters' },
}
