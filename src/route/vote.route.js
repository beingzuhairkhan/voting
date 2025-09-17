import express from 'express'
const voteRouter = express.Router();
import {createVote, getVoteById, getVotesByPoll } from '../controllers/vote.controller.js'


voteRouter.post('/' , createVote);
voteRouter.get('/poll/:id' , getVotesByPoll)
voteRouter.get('/:id' , getVoteById)

export default voteRouter