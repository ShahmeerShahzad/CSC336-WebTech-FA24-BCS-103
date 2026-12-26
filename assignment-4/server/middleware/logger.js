// Custom Middleware #1: Logs every incoming HTTP request
function requestLogger(req, res, next) {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next(); // Pass control to the next middleware or route handler
}

module.exports = requestLogger;
