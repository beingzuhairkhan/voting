import express from 'express'
const userRouter = express.Router();
import {createUser , getUserById , getAllUser} from '../controllers/user.controller.js'

userRouter.post('/' ,createUser);
userRouter.get('/' , getAllUser);
userRouter.get('/:id' , getUserById);

export default userRouter