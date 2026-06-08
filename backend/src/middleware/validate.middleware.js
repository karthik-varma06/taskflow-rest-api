const ApiError = require('../utils/apiError');

const validate = (schema, property = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[property]);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => issue.message);
    return next(new ApiError(400, 'Validation failed', errors));
  }

  req[property] = result.data;
  next();
};

module.exports = validate;
