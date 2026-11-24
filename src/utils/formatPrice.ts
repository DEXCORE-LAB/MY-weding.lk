const lkr = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 })

// 150000 -> "LKR 150,000"
export function formatPrice(amount: number) {
  return `LKR ${lkr.format(amount)}`
}
