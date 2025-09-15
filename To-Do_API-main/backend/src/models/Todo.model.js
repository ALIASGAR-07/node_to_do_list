const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Todo title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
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
    dueDate: {
        type: Date,
        validate: {
            validator: function(value) {
                return !value || value >= new Date();
            },
            message: 'Due date must be in the future'
        }
    },
    tags: [{
        type: String,
        trim: true
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for status display
todoSchema.virtual('statusDisplay').get(function() {
    const statusMap = {
        'pending': '⏳ Pending',
        'in-progress': '🔄 In Progress',
        'completed': '✅ Completed'
    };
    return statusMap[this.status] || '❓ Unknown';
});

// Virtual for priority display
todoSchema.virtual('priorityDisplay').get(function() {
    const priorityMap = {
        'low': '🟢 Low',
        'medium': '🟡 Medium',
        'high': '🔴 High'
    };
    return priorityMap[this.priority] || '❓ Unknown';
});

// Index for better performance
todoSchema.index({ status: 1, createdAt: -1 });
todoSchema.index({ priority: 1 });

module.exports = mongoose.model('Todo', todoSchema);
