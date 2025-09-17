import ApiError from "../utils/apiError.js";

const errorHandler = (err, req, res, next) => {
  

  // Handle custom API errors
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }

  // Handle Prisma errors
  if (err.code && err.code.startsWith('P')) {
    return handlePrismaError(err, res);
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      details: err.details
    });
  }

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON format'
    });
  }

  // Default server error
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { 
      error: err.message,
      stack: err.stack 
    })
  });
};

const handlePrismaError = (err, res) => {
  switch (err.code) {
    case 'P2002':
      return res.status(409).json({
        success: false,
        message: 'A record with this information already exists'
      });
    case 'P2025':
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    case 'P2003':
      return res.status(400).json({
        success: false,
        message: 'Invalid foreign key constraint'
      });
    case 'P2014':
      return res.status(400).json({
        success: false,
        message: 'Invalid relationship data'
      });
    default:
      return res.status(500).json({
        success: false,
        message: 'Database error occurred'
      });
  }
};


export default errorHandler ;