import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import http from 'http';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import userRoutes from './route/user.route.js';
import pollRoutes from './route/poll.route.js';
import voteRoutes from './route/vote.route.js';
import errorHandler from './middleware/errorHandler.js';
import setUpWebSocket from './websocket/socketServer.js'

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;

const FRONTEND_URL ='http://localhost:5173';

app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? FRONTEND_URL : '*',
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// attach routes
app.use('/api/users', userRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/votes', voteRoutes);

// error handler
app.use(errorHandler);

const io = setUpWebSocket(server, { corsOrigin: FRONTEND_URL });
app.set('io', io);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
