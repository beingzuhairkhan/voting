import prisma from "../config/db.js";
import ApiError from './../utils/apiError.js';
import { createPollValidation, getPollValidation, updatePollValidation } from '../validation/poll.validation.js'

export const createPoll = async (req, res, next) => {
    try {
        const { error, value } = createPollValidation.validate(req.body);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
        const { question, options, creatorId, isPublished = false } = value;
        const existingCreator = await prisma.user.findUnique({
            where: {
                id: creatorId
            }
        })
        if (!existingCreator) {
            throw new ApiError(404, 'Creator not found');
        }
        // Create poll with options in a transaction
        const poll = await prisma.$transaction(async (tx) => {
            const newPoll = await tx.poll.create({
                data: {
                    question,
                    isPublished,
                    creatorId
                }
            });
            const pollOptions = await tx.pollOption.createMany({
                data: options.map(option => ({
                    text: option.text,
                    pollId: newPoll.id
                }))
            });

            return tx.poll.findUnique({
                where: {
                    id: newPoll.id
                },
                include: {
                    options: true,
                    creator: {
                        select: {
                            id: true,
                            name: true,
                            email: true

                        }
                    }
                }
            })
        })
        const io = req.app.get("io");
        if (io) {
            io.emit("pollCreated", poll); 
          //  console.log("pollCreated",poll)
        }


        res.status(201).json({
            success: true,
            message: 'Poll created successfully',
            data: poll
        });


    } catch (error) {
        next(error)
    }
}


export const getPollById = async (req, res, next) => {
    try {
        const { error, value } = getPollValidation.validate(req.params)
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }

        const { id } = value;
        const poll = await prisma.poll.findUnique({
            where: { id },
            include: {
                creator: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                options: {
                    include: {
                        _count: {
                            select: {
                                votes: true
                            }
                        }
                    }
                }
            }
        });
        if (!poll) {
            throw new ApiError(404, 'Poll not found');
        }

        const pollWithVotes = {
            ...poll,
            options: poll.options.map(option => ({
                id: option.id,
                text: option.text,
                pollId: option.pollId,
                voteCount: option._count.votes
            }))
        };
        res.status(200).json({
            success: true,
            data: pollWithVotes
        });

    } catch (error) {
        next(error)
    }
}

export const getAllPolls = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const isPublishedOnly = req.query.published === 'true';
        const whereClause = isPublishedOnly ? { isPublished: true } : {}

        const [polls, total] = await Promise.all([
            prisma.poll.findMany({
                where: whereClause,
                skip,
                take: limit,
                include: {
                    creator: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    },
                    options: {
                        include: {
                            _count: {
                                select: {
                                    votes: true
                                }
                            }
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                }
            }),
            prisma.poll.count({ where: whereClause })
        ])

        const pollsWithVotes = polls.map(poll => ({
            ...poll,
            options: poll.options.map(
                option => ({
                    id: option.id,
                    text: option.text,
                    pollId: option.pollId,
                    voteCount: option._count.votes
                })
            )
        }))
        res.status(200).json({
            success: true,
            data: pollsWithVotes,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        next(error)
    }
}

export const updatePoll = async (req, res, next) => {
    try {
        const { error: paramError, value: paramValue } = getPollValidation.validate(req.params)
        if (paramError) {
            throw new ApiError(400, paramError.details[0].message);
        }
        const { error: bodyError, value: bodyValue } = updatePollValidation.validate(req.body);
        if (bodyError) {
            throw new ApiError(400, bodyError.details[0].message);
        }
        const { id } = paramValue;
        const updates = bodyValue;

        const existingPoll = await prisma.poll.findUnique({
            where: {
                id
            }
        })
        if (!existingPoll) {
            throw new ApiError(404, 'Poll not found');
        }

        const updatedPoll = await prisma.poll.update({
            where: {
                id
            },
            data: updates,
            include: {
                creator: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                options: {
                    include: {
                        _count: {
                            select: {
                                votes: true
                            }
                        }
                    }
                }
            }
        });

        const pollWithVotes = {
            ...updatedPoll,
            options: updatedPoll.options.map(option => ({
                id: option.id,
                text: option.text,
                pollId: option.pollId,
                voteCount: option._count.votes
            }))
        }
       const io = req.app.get("io");
if (io) {
  io.broadcastToPoll(id, "pollUpdated", pollWithVotes);
}

        res.status(200).json({
            success: true,
            message: 'Poll updated successfully',
            data: pollWithVotes
        });
    } catch (error) {
        next(error)
    }
}