// Centralized error handling middleware
// Catches errors thrown anywhere in the app and sends a clean JSON response
module.exports = (err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong' });
};
