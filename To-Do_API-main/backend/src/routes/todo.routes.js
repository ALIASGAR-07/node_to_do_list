const express = require('express');
const { body } = require('express-validator');
const {
    getAllTodos,
    getTodo,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleTodoStatus
} = require('../controllers/todo.controller');

const router = express.Router();

// Validation middleware
const todoValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description cannot exceed 500 characters'),
    body('status')
        .optional()
        .isIn(['pending', 'in-progress', 'completed'])
        .withMessage('Status must be pending, in-progress, or completed'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high'])
        .withMessage('Priority must be low, medium, or high'),
    body('dueDate')
        .optional()
        .isISO8601()
        .withMessage('Due date must be a valid date'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array')
];

// Routes
router.get('/', getAllTodos);
router.get('/:id', getTodo);
router.post('/', todoValidation, createTodo);
router.put('/:id', todoValidation, updateTodo);
router.delete('/:id', deleteTodo);
router.patch('/:id/toggle', toggleTodoStatus);

module.exports = router;
