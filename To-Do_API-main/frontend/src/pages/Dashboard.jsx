import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import TodoList from '../components/todos/TodoList'

const Dashboard = () => {
  const dashboardRef = useRef(null)

  useEffect(() => {
    gsap.fromTo(dashboardRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
    )
  }, [])

  return (
    <div ref={dashboardRef} className="min-h-screen">
      <TodoList />
    </div>
  )
}

export default Dashboard
