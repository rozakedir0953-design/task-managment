import { HttpError } from '../errors.js';

export function requireKey(req, res, next) {
  if (!process.env.API_KEY || req.get('x-api-key') !== process.env.API_KEY) {
    throw new HttpError(401, 'Unauthorized');
  }
  next();
}
