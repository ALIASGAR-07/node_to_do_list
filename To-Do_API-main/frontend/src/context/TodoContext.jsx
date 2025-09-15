import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { todoAPI } from '../services/api.client'
import toast from 'react-hot-toast'

const TodoContext = createContext()

export const useTodos = () => {
  const context = useContext(TodoContext)
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider')
  }
  return context
}

// Todo reducer
const todoReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    
    case 'SET_TODOS':
      return { 
        ...state, 
        todos: action.payload.data,
        pagination: action.payload.pagination,
        loading: false 
      }
    
    case 'ADD_TODO':
      return { 
        ...state, 
        todos: [action.payload, ...state.todos],
        pagination: {
          ...state.pagination,
          totalTodos: state.pagination.totalTodos + 1
        }
      }
    
    case 'UPDATE_TODO':
      return { 
        ...state, 
        todos: state.todos.map(todo => 
          todo._id === action.payload._id ? action.payload : todo
        )
      }
    
    case 'DELETE_TODO':
      return { 
        ...state, 
        todos: state.todos.filter(todo => todo._id !== action.payload),
        pagination: {
          ...state.pagination,
          totalTodos: state.pagination.totalTodos - 1
        }
      }
    
    case 'SET_FILTER':
      return { ...state, filters: { ...state.filters, ...action.payload } }
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    
    case 'CLEAR_ERROR':
      return { ...state, error: null }
    
    default:
      return state
  }
}

// Initial state
const initialState = {
  todos: [],
  loading: false,
  error: null,
  filters: {
    status: 'all',
    priority: 'all',
    search: '',
    page: 1,
    limit: 12,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalTodos: 0,
    hasNext: false,
    hasPrev: false
  }
}

export const TodoProvider = ({ children }) => {
  const [state, dispatch] = useReducer(todoReducer, initialState)

  // Fetch todos
  const fetchTodos = async (customFilters = {}) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      dispatch({ type: 'CLEAR_ERROR' })
      
      const filters = { ...state.filters, ...customFilters }
      const response = await todoAPI.getTodos(filters)
      
      dispatch({ type: 'SET_TODOS', payload: response.data })
    } catch (error) {
      console.error('Fetch todos error:', error)
      const message = error.response?.data?.message || 'Failed to fetch todos'
      dispatch({ type: 'SET_ERROR', payload: message })
      toast.error(message)
    }
  }

  // Create todo
  const createTodo = async (todoData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      dispatch({ type: 'CLEAR_ERROR' })
      
      const response = await todoAPI.createTodo(todoData)
      
      dispatch({ type: 'ADD_TODO', payload: response.data.data })
      toast.success('Todo created successfully! 🎉')
      
      return response.data.data
    } catch (error) {
      console.error('Create todo error:', error)
      const message = error.response?.data?.message || 'Failed to create todo'
      dispatch({ type: 'SET_ERROR', payload: message })
      toast.error(message)
      throw error
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  // Update todo
  const updateTodo = async (id, todoData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      dispatch({ type: 'CLEAR_ERROR' })
      
      const response = await todoAPI.updateTodo(id, todoData)
      
      dispatch({ type: 'UPDATE_TODO', payload: response.data.data })
      toast.success('Todo updated successfully! ✅')
      
      return response.data.data
    } catch (error) {
      console.error('Update todo error:', error)
      const message = error.response?.data?.message || 'Failed to update todo'
      dispatch({ type: 'SET_ERROR', payload: message })
      toast.error(message)
      throw error
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  // Delete todo
  const deleteTodo = async (id) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      dispatch({ type: 'CLEAR_ERROR' })
      
      await todoAPI.deleteTodo(id)
      
      dispatch({ type: 'DELETE_TODO', payload: id })
      toast.success('Todo deleted successfully! 🗑️')
    } catch (error) {
      console.error('Delete todo error:', error)
      const message = error.response?.data?.message || 'Failed to delete todo'
      dispatch({ type: 'SET_ERROR', payload: message })
      toast.error(message)
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  // Toggle todo status
  const toggleTodoStatus = async (id) => {
    try {
      dispatch({ type: 'CLEAR_ERROR' })
      
      const response = await todoAPI.toggleTodoStatus(id)
      
      dispatch({ type: 'UPDATE_TODO', payload: response.data.data })
      
      const statusMessage = response.data.data.status === 'completed' ? 
        'Todo completed! 🎉' : 'Todo marked as pending ⏳'
      toast.success(statusMessage)
      
      return response.data.data
    } catch (error) {
      console.error('Toggle status error:', error)
      const message = error.response?.data?.message || 'Failed to update status'
      dispatch({ type: 'SET_ERROR', payload: message })
      toast.error(message)
    }
  }

  // Update filters
  const updateFilters = (newFilters) => {
    dispatch({ type: 'SET_FILTER', payload: newFilters })
  }

  // Clear error
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  // Load todos on mount and filter changes
  useEffect(() => {
    fetchTodos()
  }, [state.filters])

  const value = {
    // State
    todos: state.todos,
    loading: state.loading,
    error: state.error,
    filters: state.filters,
    pagination: state.pagination,
    
    // Actions
    fetchTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodoStatus,
    updateFilters,
    clearError
  }

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  )
}

export default TodoContext
