import { NextFunction, Request, Response } from 'express';

export interface RequestWithUser extends Request {
  userId: string;
}

export const withUserContext = (req: Request, _res: Response, next: NextFunction) => {
  const headerUserId = req.header('x-user-id');
  (req as RequestWithUser).userId = headerUserId && headerUserId.trim() ? headerUserId.trim() : 'anonymous-user';
  next();
};
