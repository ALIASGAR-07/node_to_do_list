import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { useTodos } from '../../context/TodoContext'

const TodoCard = ({ todo, onEdit, index }) => {
  const cardRef = useRef(null)
  const { deleteTodo, toggleTodoStatus } = useTodos()

  useEffect(() => {
    gsap.fromTo(cardRef.current,
      { y: 50, opacity: 0, scale: 0.9 },
      { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', delay: index * 0.1 }
    )
  }, [index])

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      gsap.to(cardRef.current, {
        scale: 0.8, opacity: 0, y: -20, duration: 0.3, ease: 'power2.in',
        onComplete: () => deleteTodo(todo._id)
      })
    }
  }

  const handleToggleStatus = async () => {
    await toggleTodoStatus(todo._id)
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'pending': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  }

  return (
    <div ref={cardRef} className="group bg-white dark:bg-dark-800 rounded-2xl shadow-lg hover:shadow-xl border border-gray-200 dark:border-dark-700 p-6 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1">
      
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className={`text-lg font-bold mb-2 ${todo.status === 'completed' ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>
            {todo.title}
          </h3>
          
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(todo.priority)}`}>
              {todo.priority} Priority
            </span>
            <button onClick={handleToggleStatus} className={`px-2 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer hover:opacity-80 ${getStatusColor(todo.status)}`}>
              {todo.status}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button onClick={() => onEdit(todo)} className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit todo">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button onClick={handleDelete} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete todo">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {todo.description && (
        <p className={`text-sm mb-4 ${todo.status === 'completed' ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}>
          {todo.description}
        </p>
      )}

      {todo.tags && todo.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {todo.tags.map((tag, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 rounded-md text-xs">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-dark-700">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {todo.dueDate ? (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Due: {formatDate(todo.dueDate)}
            </span>
          ) : 'No due date'}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Created: {formatDate(todo.createdAt)}
        </div>
      </div>

      {todo.status === 'completed' && (
        <div className="mt-4 flex items-center gap-2 text-green-600 dark:text-green-400">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
          <span className="text-sm font-medium">Completed</span>
        </div>
      )}
    </div>
  )
}

export default TodoCard
