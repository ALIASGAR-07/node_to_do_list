require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB (In-Memory for testing)
const connectDB = async () => {
    try {
        // Using in-memory MongoDB for instant setup
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        
        const conn = await mongoose.connect(uri);
        console.log(`✅ In-Memory MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        process.exit(1);
    }
};

// Todo Schema
const todoSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: [true, 'Title is required'],
        trim: true
    },
    description: { 
        type: String, 
        trim: true,
        default: ''
    },
    status: { 
        type: String, 
        enum: ['pending', 'in-progress', 'completed'], 
        default: 'pending' 
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    tags: [{
        type: String,
        trim: true
    }],
    dueDate: {
        type: Date
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    updatedAt: { 
        type: Date, 
        default: Date.now 
    }
});

const Todo = mongoose.model('Todo', todoSchema);

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Todo API Panel Backend is running!',
        timestamp: new Date().toISOString()
    });
});

// GET all todos
app.get('/api/todos', async (req, res) => {
    try {
        const { status, priority, search, page = 1, limit = 10 } = req.query;
        
        const filter = {};
        if (status && status !== 'all') filter.status = status;
        if (priority && priority !== 'all') filter.priority = priority;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const todos = await Todo.find(filter)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip((parseInt(page) - 1) * parseInt(limit));

        const total = await Todo.countDocuments(filter);

        console.log(`📋 Fetched ${todos.length} todos`);

        res.status(200).json({
            success: true,
            message: 'Todos fetched successfully',
            data: todos,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalTodos: total,
                hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
                hasPrev: parseInt(page) > 1
            }
        });
    } catch (error) {
        console.error('❌ Get todos error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// GET single todo
app.get('/api/todos/:id', async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);
        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found'
            });
        }
        res.status(200).json({
            success: true,
            data: todo
        });
    } catch (error) {
        console.error('❌ Get todo error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// POST create todo
app.post('/api/todos', async (req, res) => {
    try {
        console.log('📝 Creating todo:', req.body);
        
        const { title, description, status, priority, tags, dueDate } = req.body;
        
        if (!title || title.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Title is required'
            });
        }

        const todo = await Todo.create({
            title: title.trim(),
            description: description || '',
            status: status || 'pending',
            priority: priority || 'medium',
            tags: tags || [],
            dueDate: dueDate ? new Date(dueDate) : null
        });

        console.log('✅ Todo created:', todo._id);

        res.status(201).json({
            success: true,
            message: 'Todo created successfully',
            data: todo
        });
    } catch (error) {
        console.error('❌ Create todo error:', error);
        res.status(400).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// PUT update todo
app.put('/api/todos/:id', async (req, res) => {
    try {
        console.log('📝 Updating todo:', req.params.id, req.body);
        
        const { title, description, status, priority, tags, dueDate } = req.body;
        
        const todo = await Todo.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                status,
                priority,
                tags,
                dueDate: dueDate ? new Date(dueDate) : null,
                updatedAt: Date.now()
            },
            { new: true, runValidators: true }
        );

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found'
            });
        }

        console.log('✅ Todo updated:', todo._id);

        res.status(200).json({
            success: true,
            message: 'Todo updated successfully',
            data: todo
        });
    } catch (error) {
        console.error('❌ Update todo error:', error);
        res.status(400).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// DELETE todo
app.delete('/api/todos/:id', async (req, res) => {
    try {
        console.log('🗑️ Deleting todo:', req.params.id);
        
        const todo = await Todo.findByIdAndDelete(req.params.id);

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found'
            });
        }

        console.log('✅ Todo deleted:', req.params.id);

        res.status(200).json({
            success: true,
            message: 'Todo deleted successfully',
            data: { id: req.params.id }
        });
    } catch (error) {
        console.error('❌ Delete todo error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// PATCH toggle todo status
app.patch('/api/todos/:id/toggle', async (req, res) => {
    try {
        console.log('🔄 Toggling todo status:', req.params.id);
        
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found'
            });
        }

        // Toggle status
        const newStatus = todo.status === 'completed' ? 'pending' : 'completed';
        todo.status = newStatus;
        todo.updatedAt = Date.now();
        
        await todo.save();

        console.log('✅ Todo status toggled:', todo._id, newStatus);

        res.status(200).json({
            success: true,
            message: `Todo marked as ${newStatus}`,
            data: todo
        });
    } catch (error) {
        console.error('❌ Toggle status error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// Connect to database and start server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
        console.log(`✅ All CRUD routes active`);
    });
});
