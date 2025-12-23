import express from 'express';
import { signup, login, uploadProfilePic, checkAuth } from '../controllers/user.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post('/signup', signup);
userRouter.post('/login', login);
userRouter.put('/profile', authMiddleware, uploadProfilePic);
userRouter.put('/check', authMiddleware, checkAuth);

export default userRouter;

