// For filling a money field: 25000000 -> "25000000", 25000.5 -> "25000.50", null -> ""
export function toMoneyInput(amount: number | null) {
  if (amount === null) return ''
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

// "25,000,00" -> "2500000"
export function removeCommas(text: string) {
  return text.replace(/,/g, '')
}

// Takes typed or pasted commas out of the field and keeps the cursor in place
export function removeCommasFromInput(input: HTMLInputElement) {
  if (!input.value.includes(',')) return
  const beforeCursor = input.value.slice(0, input.selectionStart ?? input.value.length)
  const cursor = removeCommas(beforeCursor).length
  input.value = removeCommas(input.value)
  input.setSelectionRange(cursor, cursor)
}
