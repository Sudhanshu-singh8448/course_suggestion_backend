const Joi = require('joi');

/**
 * Validation schema for course recommendation request
 */
const recommendationSchema = Joi.object({
  RIASEC_trait: Joi.string()
    .valid('R', 'I', 'A', 'S', 'E', 'C')
    .required()
    .messages({
      'any.only': 'RIASEC_trait must be one of: R, I, A, S, E, C',
      'any.required': 'RIASEC_trait is required'
    }),
  
  latitude: Joi.number()
    .min(-90)
    .max(90)
    .required()
    .messages({
      'number.min': 'Latitude must be between -90 and 90',
      'number.max': 'Latitude must be between -90 and 90',
      'any.required': 'Latitude is required'
    }),
  
  longitude: Joi.number()
    .min(-180)
    .max(180)
    .required()
    .messages({
      'number.min': 'Longitude must be between -180 and 180',
      'number.max': 'Longitude must be between -180 and 180',
      'any.required': 'Longitude is required'
    }),
  
  limit: Joi.number()
    .integer()
    .min(1)
    .max(500)
    .default(50)
    .optional(),
  
  weights: Joi.object({
    distance: Joi.number().min(0).max(1).optional(),
    collegeRating: Joi.number().min(0).max(1).optional(),
    courseRating: Joi.number().min(0).max(1).optional()
  }).optional()
});

/**
 * Middleware to validate request body
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware function
 */
function validateRequest(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }
    
    req.body = value;
    next();
  };
}

module.exports = {
  recommendationSchema,
  validateRequest
};
