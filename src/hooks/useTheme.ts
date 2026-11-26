import { useLayoutEffect, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// Same key as the theme script in index.html
const STORAGE_KEY = 'smw-theme'
const systemQuery = window.matchMedia('(prefers-color-scheme: dark)')

function readSavedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function systemTheme(): Theme {
  return systemQuery.matches ? 'dark' : 'light'
}

// One shared value so every toggle on the page stays in sync
let theme: Theme = readSavedTheme() ?? systemTheme()
let forceLightCount = 0
const listeners = new Set<() => void>()

function applyTheme() {
  document.documentElement.classList.toggle('dark', theme === 'dark' && forceLightCount === 0)
}

function setTheme(next: Theme) {
  theme = next
  applyTheme()
  listeners.forEach((listener) => listener())
}

function toggleTheme() {
  const next = theme === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // storage blocked (private mode), still switch for this visit
  }
  setTheme(next)
}

// Follow the OS setting until the user picks a theme
systemQuery.addEventListener('change', () => {
  if (readSavedTheme() === null) setTheme(systemTheme())
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useTheme() {
  const current = useSyncExternalStore(subscribe, () => theme)

  // index.html skips /admin URLs, so re-apply when a public page shows there (404)
  useLayoutEffect(applyTheme, [])

  return { theme: current, toggleTheme }
}

// Admin pages are light only
export function useForceLightTheme() {
  useLayoutEffect(() => {
    forceLightCount++
    applyTheme()
    return () => {
      forceLightCount--
      applyTheme()
    }
  }, [])
}
