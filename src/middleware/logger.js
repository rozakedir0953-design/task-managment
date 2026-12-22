export function logger(req, res, next) {
  const started = Date.now();
  res.on('finish', () => {
    const elapsed = Date.now() - started;
    console.log(`${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsed}ms`);
  });
  next();
}
