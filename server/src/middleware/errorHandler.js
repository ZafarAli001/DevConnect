function errorHandler(err, req, res, next) {
  console.error(err)
  const status = err.status || 500
  const response = {
    success: false,
    message: err.message || 'Internal Server Error',
  }
  if (err.errors) response.errors = err.errors
  res.status(status).json(response)
}

module.exports = errorHandler
