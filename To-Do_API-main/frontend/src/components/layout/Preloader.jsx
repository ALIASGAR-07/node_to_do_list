import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useTheme } from '../../hooks/useTheme'

const Preloader = () => {
  const preloaderRef = useRef(null)
  const logoRef = useRef(null)
  const spinnerRef = useRef(null)
  const textRef = useRef(null)
  const { isDark } = useTheme()

  useEffect(() => {
    const tl = gsap.timeline()

    // Initial animations
    tl.fromTo(logoRef.current,
      { scale: 0, rotation: -180 },
      { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
    )
    .fromTo(textRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
      '-=0.3'
    )

    // Continuous spinner rotation
    gsap.to(spinnerRef.current, {
      rotation: 360,
      duration: 2,
      ease: 'none',
      repeat: -1
    })

    // Exit animation (called from parent component)
    const exitAnimation = () => {
      return gsap.timeline()
        .to(textRef.current, { 
          y: -20, 
          opacity: 0, 
          duration: 0.3 
        })
        .to(logoRef.current, { 
          scale: 0.8, 
          opacity: 0, 
          duration: 0.4 
        }, '-=0.2')
        .to(preloaderRef.current, { 
          scale: 1.1, 
          opacity: 0, 
          duration: 0.5,
          ease: 'power2.inOut'
        }, '-=0.3')
    }

    // Auto exit after 2 seconds
    const timer = setTimeout(() => {
      exitAnimation().then(() => {
        // This would be handled by parent component
      })
    }, 2000)

    return () => {
      clearTimeout(timer)
      tl.kill()
    }
  }, [])

  return (
    <div 
      ref={preloaderRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-dark-900 dark:to-dark-800"
    >
      <div className="text-center">
        {/* Logo */}
        <div 
          ref={logoRef}
          className="relative mb-8"
        >
          <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl mx-auto">
            <svg 
              className="w-10 h-10 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" 
              />
            </svg>
          </div>
        </div>

        {/* Animated Spinner */}
        <div 
          ref={spinnerRef}
          className="w-12 h-12 border-4 border-gray-200 dark:border-dark-700 border-t-blue-500 rounded-full mx-auto mb-6"
        ></div>

        {/* Loading Text */}
        <div ref={textRef}>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
            Todo API Panel
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Loading ultra-premium experience...
          </p>
          
          {/* Animated dots */}
          <div className="flex justify-center space-x-1 mt-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                style={{ 
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: '1s'
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Preloader
