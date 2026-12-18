import { COMPARE_LIMIT } from '../constants/packageLimits'

// The "Add to compare" list, kept in localStorage so it survives page changes and tabs
export type CompareList = {
  // Who made it (null = guest); someone else's list is ignored
  userId: number | null
  // One category per list (LP's rule)
  categoryCode: string
  ids: number[]
}

const STORAGE_KEY = 'smw.compareList'
const listeners = new Set<() => void>()

// Same raw text -> same object, so useSyncExternalStore doesn't loop
let cachedRaw: string | null = null
let cachedList: CompareList | null = null

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

// Storage can be edited by hand, so check every field
function parse(raw: string | null): CompareList | null {
  if (!raw) return null
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return null
    const { userId, categoryCode, ids } = data as Record<string, unknown>
    if (userId !== null && !isId(userId)) return null
    if (typeof categoryCode !== 'string' || categoryCode === '') return null
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isId)) return null
    return { userId, categoryCode, ids: [...new Set(ids)].slice(0, COMPARE_LIMIT) }
  } catch {
    return null
  }
}

function readRaw() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage blocked (private mode, settings): behave as empty
    return null
  }
}

export function readCompareList() {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedList = parse(raw)
  }
  return cachedList
}

export function writeCompareList(list: CompareList | null) {
  try {
    if (list && list.ids.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Can't save; the list just won't change
  }
  listeners.forEach((listener) => listener())
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) listeners.forEach((l) => l())
}

// Also follows changes made in other tabs
export function subscribeCompareList(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', onStorage)
  }
}
