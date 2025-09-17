import express from 'express'
const pollRouter = express.Router();
import {createPoll , getAllPolls , getPollById , updatePoll} from '../controllers/poll.controller.js'

pollRouter.post('/' , createPoll);
pollRouter.get('/' , getAllPolls)
pollRouter.get('/:id' , getPollById)
pollRouter.put('/:id' , updatePoll)


export default pollRouter