import { AppError } from './errorHandler.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const msg = firstIssue
        ? `${firstIssue.path.join('.') || 'Input'}: ${firstIssue.message}`
        : 'Invalid request input.';
      return next(new AppError(400, 'VALIDATION_ERROR', msg));
    }
    req[source] = result.data;
    return next();
  };
}
