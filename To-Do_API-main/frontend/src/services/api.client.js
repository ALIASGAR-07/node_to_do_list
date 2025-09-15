import axios from 'axios'

// Create axios instance with base configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        data: config.data,
        params: config.params
      })
    }
    
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data)
    }
    
    return response
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      console.error(`❌ API Error ${error.response.status}:`, error.response.data)
      
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('authToken')
          window.location.href = '/login'
          break
        case 403:
          console.error('Access forbidden')
          break
        case 404:
          console.error('Resource not found')
          break
        case 500:
          console.error('Internal server error')
          break
        default:
          console.error('Unknown error occurred')
      }
    } else if (error.request) {
      // Network error
      console.error('❌ Network Error:', error.request)
    } else {
      // Other error
      console.error('❌ Error:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// Todo API endpoints
export const todoAPI = {
  // Get all todos with optional filters
  getTodos: (params = {}) => {
    const queryParams = new URLSearchParams()
    
    Object.entries(params).forEach(([key, value]) => {
      if (value && value !== 'all') {
        queryParams.append(key, value)
      }
    })
    
    return apiClient.get(`/todos?${queryParams.toString()}`)
  },

  // Get single todo by ID
  getTodo: (id) => {
    return apiClient.get(`/todos/${id}`)
  },

  // Create new todo
  createTodo: (todoData) => {
    return apiClient.post('/todos', todoData)
  },

  // Update existing todo
  updateTodo: (id, todoData) => {
    return apiClient.put(`/todos/${id}`, todoData)
  },

  // Delete todo
  deleteTodo: (id) => {
    return apiClient.delete(`/todos/${id}`)
  },

  // Toggle todo status
  toggleTodoStatus: (id) => {
    return apiClient.patch(`/todos/${id}/toggle`)
  },

  // Health check
  healthCheck: () => {
    return apiClient.get('/health')
  }
}

export default apiClient
