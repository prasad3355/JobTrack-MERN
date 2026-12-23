const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      message: messages.join(', '),
      errors: messages,
    });
  }

  if (err.name === 'CastError') {
    const message =
      err.kind === 'ObjectId'
        ? 'Invalid ID format'
        : `Invalid value for ${err.path}`;
    return res.status(400).json({ message });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Server Error',
  });
};

module.exports = errorHandler;
