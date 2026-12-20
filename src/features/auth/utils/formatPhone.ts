// "+94771234567" → "+94 77 123 4567"; anything else is returned as it is
export function formatPhone(phone: string) {
  const match = /^\+94(\d{2})(\d{3})(\d{4})$/.exec(phone)
  return match ? `+94 ${match[1]} ${match[2]} ${match[3]}` : phone
}
