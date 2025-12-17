import { Request, Response, NextFunction } from 'express';
import { signin, signup } from '../services/authService';

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const signupController: AsyncHandler = async (req, res, next) => {
  try {
    const result = await signup(req.body || {});
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const signinController: AsyncHandler = async (req, res, next) => {
  try {
    const result = await signin(req.body || {});
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
