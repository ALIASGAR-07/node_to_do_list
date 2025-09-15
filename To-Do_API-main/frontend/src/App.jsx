import React, { useState, useEffect } from 'react'

function App() {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')
  const [editingTodo, setEditingTodo] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [loading, setLoading] = useState(false)

  // Fetch todos from backend
  const fetchTodos = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:5000/api/todos')
      const data = await response.json()
      setTodos(data.data || [])
      console.log('✅ Todos fetched:', data.data?.length)
    } catch (error) {
      console.error('❌ Error fetching todos:', error)
      alert('Error fetching todos')
    } finally {
      setLoading(false)
    }
  }

  // Add new todo
  const addTodo = async (e) => {
    e.preventDefault()
    if (!newTodo.trim()) return

    try {
      console.log('📝 Adding todo:', newTodo)
      const response = await fetch('http://localhost:5000/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newTodo.trim(),
          status: 'pending'
        })
      })
      
      const data = await response.json()
      console.log('📝 Add response:', data)
      
      if (data.success) {
        await fetchTodos() // Refresh list
        setNewTodo('')
        alert('✅ Todo added successfully!')
      } else {
        alert('❌ Error: ' + data.message)
      }
    } catch (error) {
      console.error('❌ Error adding todo:', error)
      alert('❌ Error adding todo')
    }
  }

  // Delete todo
  const deleteTodo = async (id, title) => {
    const confirmDelete = window.confirm(`🗑️ Delete "${title}"?\n\nThis action cannot be undone.`)
    if (!confirmDelete) return

    try {
      console.log('🗑️ Deleting todo:', id)
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'DELETE'
      })
      
      const data = await response.json()
      console.log('🗑️ Delete response:', data)
      
      if (data.success) {
        await fetchTodos() // Refresh list
        alert('✅ Todo deleted successfully!')
      } else {
        alert('❌ Error deleting todo: ' + data.message)
      }
    } catch (error) {
      console.error('❌ Error deleting todo:', error)
      alert('❌ Error deleting todo')
    }
  }

  // Start editing todo
  const startEdit = (todo) => {
    setEditingTodo(todo._id)
    setEditTitle(todo.title)
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingTodo(null)
    setEditTitle('')
  }

  // Update todo
  const updateTodo = async (id) => {
    if (!editTitle.trim()) {
      alert('Title cannot be empty!')
      return
    }

    try {
      console.log('📝 Updating todo:', id, editTitle)
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          status: todos.find(t => t._id === id)?.status || 'pending'
        })
      })
      
      const data = await response.json()
      console.log('📝 Update response:', data)
      
      if (data.success) {
        await fetchTodos() // Refresh list
        setEditingTodo(null)
        setEditTitle('')
        alert('✅ Todo updated successfully!')
      } else {
        alert('❌ Error updating todo: ' + data.message)
      }
    } catch (error) {
      console.error('❌ Error updating todo:', error)
      alert('❌ Error updating todo')
    }
  }

  // Toggle todo status
  const toggleTodo = async (id, currentStatus, title) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'
    const confirmToggle = window.confirm(`🔄 Mark "${title}" as ${newStatus}?`)
    if (!confirmToggle) return

    try {
      console.log('🔄 Toggling todo:', id, newStatus)
      const response = await fetch(`http://localhost:5000/api/todos/${id}/toggle`, {
        method: 'PATCH'
      })
      
      const data = await response.json()
      console.log('🔄 Toggle response:', data)
      
      if (data.success) {
        await fetchTodos() // Refresh list
        alert(`✅ Todo marked as ${newStatus}!`)
      } else {
        alert('❌ Error toggling todo: ' + data.message)
      }
    } catch (error) {
      console.error('❌ Error toggling todo:', error)
      alert('❌ Error toggling todo')
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  const completedCount = todos.filter(t => t.status === 'completed').length
  const pendingCount = todos.filter(t => t.status === 'pending').length

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '30px'
      }}>
        <h1 style={{
          color: 'white',
          fontSize: '3rem',
          fontWeight: '700',
          margin: '0 0 10px 0',
          textShadow: '0 2px 4px rgba(0,0,0,0.3)'
        }}>
          🎉 Ultimate Todo CRUD Panel
        </h1>
        <p style={{
          color: 'rgba(255,255,255,0.9)',
          fontSize: '1.2rem',
          margin: '0'
        }}>
          Full CRUD Operations • Add • Edit • Delete • Toggle Status
        </p>
      </div>

      {/* Add Todo Form */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        maxWidth: '800px',
        margin: '0 auto 30px auto'
      }}>
        <h2 style={{ color: '#374151', marginBottom: '20px', margin: '0 0 20px 0' }}>
          ➕ Add New Todo
        </h2>
        
        <form onSubmit={addTodo} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Enter your awesome todo..."
            style={{
              flex: '1',
              padding: '12px 16px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '16px',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            disabled={!newTodo.trim()}
            style={{
              background: '#10b981',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              opacity: newTodo.trim() ? 1 : 0.5
            }}
          >
            🚀 Add Todo
          </button>
        </form>

        {/* Quick Stats */}
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ background: '#dbeafe', padding: '10px 15px', borderRadius: '8px' }}>
            📊 Total: <strong>{todos.length}</strong>
          </div>
          <div style={{ background: '#fef3c7', padding: '10px 15px', borderRadius: '8px' }}>
            ⏳ Pending: <strong>{pendingCount}</strong>
          </div>
          <div style={{ background: '#dcfce7', padding: '10px 15px', borderRadius: '8px' }}>
            ✅ Completed: <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      {/* Todos List */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: '#374151', margin: '0' }}>
            📝 Your Todos ({todos.length})
          </h2>
          <button
            onClick={fetchTodos}
            disabled={loading}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            {loading ? '🔄 Loading...' : '🔄 Refresh'}
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
            🔄 Loading todos...
          </p>
        ) : todos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
            <p style={{ fontStyle: 'italic', fontSize: '18px' }}>
              No todos yet. Add your first todo above! 🎯
            </p>
          </div>
        ) : (
          <div>
            {todos.map((todo, index) => (
              <div
                key={todo._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  marginBottom: '15px',
                  background: todo.status === 'completed' ? '#f0fdf4' : '#fff',
                  borderColor: todo.status === 'completed' ? '#22c55e' : '#e5e7eb'
                }}
              >
                <div style={{ flex: '1', marginRight: '15px' }}>
                  {editingTodo === todo._id ? (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{
                          flex: '1',
                          padding: '8px 12px',
                          border: '2px solid #3b82f6',
                          borderRadius: '6px',
                          fontSize: '16px'
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => updateTodo(todo._id)}
                        style={{
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        ✅ Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        style={{
                          background: '#6b7280',
                          color: 'white',
                          border: 'none',
                          padding: '8px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  ) : (
                    <div>
                      <span style={{
                        color: todo.status === 'completed' ? '#16a34a' : '#374151',
                        textDecoration: todo.status === 'completed' ? 'line-through' : 'none',
                        fontWeight: '500',
                        fontSize: '18px'
                      }}>
                        {todo.title}
                      </span>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
                        📅 Created: {new Date(todo.createdAt).toLocaleDateString('en-IN')} 
                        {todo.updatedAt && todo.updatedAt !== todo.createdAt && (
                          <span> • ✏️ Updated: {new Date(todo.updatedAt).toLocaleDateString('en-IN')}</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                {editingTodo !== todo._id && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {/* Toggle Status Button */}
                    <button
                      onClick={() => toggleTodo(todo._id, todo.status, todo.title)}
                      style={{
                        background: todo.status === 'completed' ? '#f59e0b' : '#10b981',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        cursor: 'pointer',
                        minWidth: '80px'
                      }}
                      title={`Mark as ${todo.status === 'completed' ? 'pending' : 'completed'}`}
                    >
                      {todo.status === 'completed' ? '⏳ Pending' : '✅ Complete'}
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => startEdit(todo)}
                      style={{
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                      title="Edit todo"
                    >
                      ✏️ Edit
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => deleteTodo(todo._id, todo.title)}
                      style={{
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        cursor: 'pointer'
                      }}
                      title="Delete todo"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div style={{
        textAlign: 'center',
        marginTop: '30px',
        color: 'rgba(255,255,255,0.9)'
      }}>
        <p style={{ fontSize: '16px' }}>
          🎊 Complete MERN CRUD Operations Working! 
          🔧 Add • ✏️ Edit • 🗑️ Delete • 🔄 Toggle Status
        </p>
      </div>
    </div>
  )
}

export default App
