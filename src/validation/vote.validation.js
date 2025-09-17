import Joi from "joi";

export const createVoteValidation = Joi.object({
  userId: Joi.string().required().messages({
    'string.empty': 'User ID is required'
  }),
  pollOptionId: Joi.string().required().messages({
    'string.empty': 'Poll option ID is required'
  })
});

export const getVoteValidation = Joi.object({
  id: Joi.string().required().messages({
    'string.empty': 'ID is required'
  })
});