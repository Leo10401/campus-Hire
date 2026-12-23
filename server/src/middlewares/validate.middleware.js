/**
 * Recursively check an object or array for MongoDB operator injection keys
 * starting with '$' or containing '.'.
 */
const containsMongoOperator = (value) => {
  if (!value || typeof value !== 'object') return false;

  if (Array.isArray(value)) {
    return value.some(containsMongoOperator);
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      return true;
    }
    if (containsMongoOperator(value[key])) {
      return true;
    }
  }
  return false;
};

/**
 * Reusable Zod validation middleware for req.body or req.query.
 * Blocks '$' operator injection and returns HTTP 400 with field-level errors.
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const target = req[source];

    if (containsMongoOperator(target)) {
      return res.status(400).json({
        message: 'Invalid characters detected in request payload',
      });
    }

    const parsed = schema.safeParse(target);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));

      return res.status(400).json({
        message: 'Validation failed',
        errors,
      });
    }

    req[source] = parsed.data;
    next();
  };
};
