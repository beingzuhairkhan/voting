import argon from 'argon2'
import prisma from '../config/db.js'
import ApiError from './../utils/apiError.js';
import { getUserValidation, userValidation } from '../validation/user.validation.js';


export const createUser = async (req, res, next) => {
    try {
        const { error, value } = userValidation.validate(req.body);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
       // console.log(value)
        const { name, email, password } = value;

        const existingUser = await prisma.user.findUnique({
            where: {
                email
            }
        });
        
        
        if (existingUser) {
            throw new ApiError(409, 'User with this email already exists');
        }

        // hash Password
        const hashPassword = await argon.hash(password);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password:hashPassword
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: user
        })
    } catch (error) {
        console.log("error" , error)
        next(error);
    }
}

export const getUserById = async (req, res, next) => {
    try {
        const { error, value } = getUserValidation.validate(req.params);
        if (error) {
            throw new ApiError(400, error.details[0].message);
        }
        const { id } = value;

        const user = await prisma.user.findUnique({
            where: {
                id
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true,
                polls: {
                    select: {
                        id: true,
                        question: true,
                        isPublished: true,
                        createdAt: true
                    }
                }
            }

        });
        if (!user) {
            throw new ApiError(404, 'User not found');
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
}

export const getAllUser = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const [user, total] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: {
                            polls: true,
                            votes: true
                        }
                    }
                }
            }),
            prisma.user.count()
        ])
        res.status(200).json({
            success: true,
            data: user,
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