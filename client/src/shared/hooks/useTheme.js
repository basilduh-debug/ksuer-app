import { useEffect, useState } from 'react'

const STORAGE_KEY = 'ksuer-theme'

// Follows the system light/dark setting until the student picks one;
// their pick is remembered on this device.
export default function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEY))

  useEffect(() => {
    if (theme) {
      document.documentElement.dataset.theme = theme
      localStorage.setItem(STORAGE_KEY, theme)
    }
  }, [theme])

  function toggleTheme() {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const current = theme ?? (systemDark ? 'dark' : 'light')
    setTheme(current === 'dark' ? 'light' : 'dark')
  }

  return { toggleTheme }
}
