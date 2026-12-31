// wa.me needs the full number as digits only: no +, spaces or leading 0.
// null = we can't be sure of the number, so the couple picks the contact in WhatsApp
export function toWhatsAppNumber(phone: string | null) {
  if (!phone) return null
  const trimmed = phone.trim()
  const digits = trimmed.replace(/\D/g, '')

  // +94771234567 (country codes never start with 0)
  if (trimmed.startsWith('+')) return /^[1-9]\d{8,14}$/.test(digits) ? digits : null
  // 0771234567
  if (/^0[1-9]\d{8}$/.test(digits)) return `94${digits.slice(1)}`
  // 771234567
  if (/^7\d{8}$/.test(digits)) return `94${digits}`
  // 94771234567
  if (/^94[1-9]\d{8}$/.test(digits)) return digits
  return null
}

// Opens WhatsApp with the message filled in; the couple still presses send
export function whatsAppLink(phone: string | null, message: string) {
  // Half an emoji (a broken paste) would make encodeURIComponent throw
  const text = message.replace(/\p{Surrogate}/gu, '\uFFFD')
  // Encoded, or the & in "Nimali & Kasun" would cut the message off
  return `https://wa.me/${toWhatsAppNumber(phone) ?? ''}?text=${encodeURIComponent(text)}`
}
