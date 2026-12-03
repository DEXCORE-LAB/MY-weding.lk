// "12" -> 12; "abc", "0", "1.5", "012" -> undefined
export function parseVendorId(raw: string | undefined) {
  if (raw === undefined || !/^[1-9]\d*$/.test(raw)) return undefined
  const id = Number(raw)
  return Number.isSafeInteger(id) ? id : undefined
}
