module.exports = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    console.log(err.name)
    if(err.name === "DatabaseException") {
      console.log(err.message, "Database error")
      message = "Database error occurred";
    }
    res.status(statusCode).json({
      success: false,
      message,
    });
  };