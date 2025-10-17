import { NextFunction, Request, Response } from 'express';

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = error instanceof Error ? error.message : 'Unexpected error';
  const statusCode = message.toLowerCase().includes('not found') ? 404 : 400;
  res.status(statusCode).json({ error: message });
};
