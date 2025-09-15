import React, { useState, useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { useTodos } from '../../context/TodoContext'
import TodoCard from './TodoCard'
import TodoForm from './TodoForm'

const TodoList = () => {
  const containerRef = useRef(null)
  const headerRef = useRef(null)
  const filtersRef = useRef(null)
  
  const { todos, loading, error, filters, updateFilters, pagination } = useTodos()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    gsap.fromTo(headerRef.current,
      { y: -30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.3 }
    )
    
    gsap.fromTo(filtersRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.5 }
    )
  }, [])

  const handleFilterChange = (filterType, value) => {
    updateFilters({ [filterType]: value, page: 1 })
  }

  const handleSearch = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    clearTimeout(window.searchTimeout)
    window.searchTimeout = setTimeout(() => {
      updateFilters({ search: value, page: 1 })
    }, 500)
  }

  const handleCreateTodo = () => {
    setEditingTodo(null)
    setIsFormOpen(true)
  }

  const handleEditTodo = (todo) => {
    setEditingTodo(todo)
    setIsFormOpen(true)
  }

  const getFilteredStats = () => {
    const total = pagination.totalTodos
    const completed = todos.filter(todo => todo.status === 'completed').length
    const pending = todos.filter(todo => todo.status === 'pending').length
    const inProgress = todos.filter(todo => todo.status === 'in-progress').length
    return { total, completed, pending, inProgress }
  }

  const stats = getFilteredStats()

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 max-w-md mx-auto">
          <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">Oops! Something went wrong</h3>
          <p className="text-red-600 dark:text-red-300 mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="space-y-8">
      
      <div ref={headerRef} className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Todo Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
          Manage your tasks with style and efficiency
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</div>
            <div className="text-sm text-blue-600 dark:text-blue-400">Total</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-4 rounded-xl border border-green-200 dark:border-green-800">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</div>
            <div className="text-sm text-green-600 dark:text-green-400">Completed</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 p-4 rounded-xl border border-yellow-200 dark:border-yellow-800">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.inProgress}</div>
            <div className="text-sm text-yellow-600 dark:text-yellow-400">In Progress</div>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-4 rounded-xl border border-orange-200 dark:border-orange-800">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.pending}</div>
            <div className="text-sm text-orange-600 dark:text-orange-400">Pending</div>
          </div>
        </div>
      </div>

      <div ref={filtersRef} className="bg-white dark:bg-dark-800 rounded-2xl shadow-lg border border-gray-200 dark:border-dark-700 p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          
          <div className="relative flex-1 max-w-md">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text" placeholder="Search todos..." value={searchTerm} onChange={handleSearch}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white">
              <option value="all">All Status</option>
              <option value="pending">⏳ Pending</option>
              <option value="in-progress">🔄 In Progress</option>
              <option value="completed">✅ Completed</option>
            </select>

            <select value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)} className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white">
              <option value="all">All Priority</option>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>

            <button onClick={handleCreateTodo} className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Todo
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-600 dark:text-gray-400 font-medium">Loading todos...</span>
          </div>
        </div>
      ) : todos.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-gray-50 dark:bg-dark-800 rounded-2xl p-8 max-w-md mx-auto">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No todos found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">Create your first todo to get started!</p>
            <button onClick={handleCreateTodo} className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200">
              Create Your First Todo
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {todos.map((todo, index) => (
            <TodoCard key={todo._id} todo={todo} index={index} onEdit={handleEditTodo} />
          ))}
        </div>
      )}

      <TodoForm isOpen={isFormOpen} onClose={() => {setIsFormOpen(false); setEditingTodo(null)}} editTodo={editingTodo} />
    </div>
  )
}

export default TodoList
