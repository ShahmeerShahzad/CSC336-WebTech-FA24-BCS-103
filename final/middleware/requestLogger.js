// Custom request logger middleware (no morgan)
// Logs HTTP method, URL, status code, and duration in ms once the response finishes
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationNs = process.hrtime.bigint() - start;
    const durationMs = (Number(durationNs) / 1e6).toFixed(2);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
  });

  next();
}

module.exports = requestLogger;
