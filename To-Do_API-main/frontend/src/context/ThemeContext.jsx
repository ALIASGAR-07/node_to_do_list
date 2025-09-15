import React, { createContext, useContext, useEffect, useState } from 'react'
import { gsap } from 'gsap'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('todo-theme')
      return saved ? JSON.parse(saved) : false
    }
    return false
  })

  useEffect(() => {
    const root = document.documentElement
    
    if (isDark) {
      root.classList.add('dark')
      root.style.setProperty('--toast-bg', '#1e293b')
      root.style.setProperty('--toast-color', '#f1f5f9')
      root.style.setProperty('--toast-border', '#334155')
    } else {
      root.classList.remove('dark')
      root.style.setProperty('--toast-bg', '#ffffff')
      root.style.setProperty('--toast-color', '#1e293b')
      root.style.setProperty('--toast-border', '#e2e8f0')
    }
    
    localStorage.setItem('todo-theme', JSON.stringify(isDark))
  }, [isDark])

  const toggleTheme = () => {
    // Smooth theme transition with GSAP
    gsap.to(document.body, {
      duration: 0.3,
      ease: 'power2.inOut',
      onComplete: () => {
        setIsDark(!isDark)
      }
    })
  }

  const value = {
    isDark,
    toggleTheme,
    theme: isDark ? 'dark' : 'light'
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeContext
