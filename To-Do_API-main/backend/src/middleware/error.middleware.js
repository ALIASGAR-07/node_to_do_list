const errorMiddleware = (error, req, res, next) => {
    let statusCode = 500;
    let message = 'Internal Server Error';
    
    // Mongoose bad ObjectId
    if (error.name === 'CastError') {
        message = 'Resource not found';
        statusCode = 404;
    }
    
    // Mongoose duplicate key
    if (error.code === 11000) {
        message = 'Duplicate field value entered';
        statusCode = 400;
    }
    
    // Mongoose validation error
    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(val => val.message);
        message = errors.join(', ');
        statusCode = 400;
    }

    console.error('Error:', {
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
    });

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
};

module.exports = errorMiddleware;
