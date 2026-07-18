const AppError = require("../utils/appError");

module.exports = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        AppError("You are not Authorized to perform this function", 403),
      );
    }

    next();
  };
};
