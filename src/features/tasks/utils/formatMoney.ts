const lkr = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// 12500.5 -> "LKR 12,500.50"; -2000 -> "-LKR 2,000.00" (remaining can go below 0)
export function formatMoney(amount: number) {
  const text = `LKR ${lkr.format(Math.abs(amount))}`
  return amount < 0 ? `-${text}` : text
}

// Without "LKR" or ".00": 2500000 -> "2,500,000". For a money field use toMoneyInput
export function formatAmount(amount: number) {
  return lkr.format(amount).replace(/\.00$/, '')
}
