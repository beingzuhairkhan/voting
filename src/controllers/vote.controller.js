
import prisma from "../config/db.js";
import ApiError from "../utils/apiError.js";
import { createVoteValidation, getVoteValidation } from "../validation/vote.validation.js";


export const createVote = async (req, res, next) => {
    try {
        const { error, value } = createVoteValidation.validate(req.body);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
        const { userId, pollOptionId } = value;

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }
        });
        if (!user) {
            throw new ApiError(404, 'User not found');
        }
        const pollOption = await prisma.pollOption.findUnique({
            where: {
                id: pollOptionId
            },
            include: {
                poll: {
                    select: {
                        id: true,
                        question: true,
                        isPublished: true
                    }
                }
            }
        })
        if (!pollOption) {
            throw new ApiError(404, 'Poll option not found');
        }

        if (!pollOption.poll.isPublished) {
            throw new ApiError(400, 'Cannot vote on unpublished poll');
        }

        const existingVote = await prisma.vote.findFirst({
            where: {
                userId,
                pollOption: {
                    pollId: pollOption.poll.id
                }
            }
        });
        if (existingVote) {
            throw new ApiError(409, 'User has already voted in this poll');
        }

        const vote = await prisma.vote.create({
            data: {
                userId,
                pollOptionId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                pollOption: {
                    include: {
                        poll: {
                            select: {
                                id: true,
                                question: true
                            }
                        }
                    }
                }
            }
        });

        const updatedPoll = await prisma.poll.findUnique({
            where: {
                id: pollOption.poll.id
            },
            include: {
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

        const pollResults = {
            pollId: updatedPoll.id,
            question: updatedPoll.question,
            options: updatedPoll.options.map(option => ({
                id: option.id,
                text: option.text,
                voteCount: option._count.votes
            }))
        }

        const io = req.app.get("io");
        if (!io) {
            console.warn("Socket.IO not initialized, skipping real-time update");
        } else {
            if (io) {
                
                io.broadcastToPoll(pollOption.poll.id, "pollUpdate", {
                    type: "VOTE_CAST",
                    data: pollResults,
                });
            }
        }

        res.status(201).json({
            success: true,
            message: 'Vote submitted successfully',
            data: vote
        });


    } catch (error) {
        next(error)
    }
}

export const getVoteById = async (req, res, next) => {
    try {
        const { error, value } = getVoteValidation.validate(req.params);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
        const { id } = value;
        const vote = await prisma.vote.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                pollOption: {
                    include: {
                        poll: {
                            select: {
                                id: true,
                                question: true,
                                isPublished: true
                            }
                        }
                    }
                }
            }
        })
        if (!vote) {
            throw new ApiError(404, 'Vote not found');
        }

        res.status(200).json({
            success: true,
            data: vote
        });

    } catch (error) {
        next(error)
    }
}


export const getVotesByPoll = async (req, res, next) => {
    try {
        const { error, value } = getVoteValidation.validate(req.params);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
        const { id: pollId } = value;

        const poll = await prisma.poll.findUnique({
            where: {
                id: pollId
            }
        })
        if (!poll) {
            throw new ApiError(404, 'Poll not found');
        }

        const votes = await prisma.vote.findMany({
            where: {
                pollOption: {
                    pollId
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                pollOption: {
                    select: {
                        id: true,
                        text: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        res.status(200).json({
            success: true,
            data: votes
        });


    } catch (error) {
        next(error)
    }
}