function errorHandler(error, req, res, next) {
  if (error.code === "23503") {
    return res.status(400).json({
      message: "Related record does not exist"
    });
  }

  if (error.code === "23505") {
    return res.status(409).json({
      message: "Duplicate value violates a unique constraint"
    });
  }

  if (error.code === "22P02") {
    return res.status(400).json({
      message: "Invalid parameter format"
    });
  }

  const status = error.status || 500;

  return res.status(status).json({
    message: error.message || "Internal server error"
  });
}

module.exports = errorHandler;
