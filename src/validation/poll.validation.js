import Joi from 'joi'

export const pollOptionValidation = Joi.object({
    text: Joi.string().min(1).max(200).required().messages({
        'string.empty': 'Option text is required',
        'string.min': 'Option text must be at least 1 character long',
        'string.max': 'Option text cannot exceed 200 characters'
    })
})

export const createPollValidation = Joi.object({
    question: Joi.string().min(5).max(500).required().messages({
        'string.empty': 'Question is required',
        'string.min': 'Question must be at least 5 characters long',
        'string.max': 'Question cannot exceed 500 characters'
    }),
    options: Joi.array().items(pollOptionValidation).min(2).max(10).required().messages({
        'array.min': 'Poll must have at least 2 options',
        'array.max': 'Poll cannot have more than 10 options',
        'array.base': 'Options must be an array'
    }),
    creatorId: Joi.string().required().messages({
        'string.empty': 'Creator ID is required'
    }),
    isPublished: Joi.boolean().optional()
})

export const getPollValidation = Joi.object({
    id: Joi.string().required().messages({
        'string.empty': 'Poll ID is required'
    })
})

export const updatePollValidation = Joi.object({
    question: Joi.string().min(5).max(500).optional().messages({
        'string.min': 'Question must be at least 5 characters long',
        'string.max': 'Question cannot exceed 500 characters'
    }),
    isPublished: Joi.boolean().optional()
})