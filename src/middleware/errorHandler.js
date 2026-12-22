import { HttpError } from '../errors.js';

export function notFound(req, res, next) {
  next(new HttpError(404, 'Not found'));
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body);
  }

  console.error(`[${req.id ?? 'no-request-id'}]`, err);
  return res.status(500).json({
    error: 'Internal server error',
    requestId: req.id
  });
}
