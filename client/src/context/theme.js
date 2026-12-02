import { useCallback, useSyncExternalStore } from 'react'

// Light or dark. The choice is saved in the browser and applied to <html data-theme="...">.
// index.html applies the saved choice before the page paints, so nothing flashes.
const STORAGE_KEY = 'fridgerescue-theme'
const listeners = new Set()

function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setTheme(theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme

  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage can be blocked (private mode). The theme still works until the page closes.
  }
  listeners.forEach((listener) => listener())
}

// Usage: const { theme, toggleTheme } = useTheme()
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme)
  const toggleTheme = useCallback(() => setTheme(getTheme() === 'dark' ? 'light' : 'dark'), [])
  return { theme, toggleTheme }
}