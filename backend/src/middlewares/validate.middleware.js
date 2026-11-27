import { BadRequestError } from '../errors/index.js';

export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (parsed.body) req.body = parsed.body;
    if (parsed.params) {
      req.params = { ...req.params, ...parsed.params };
    }
    if (parsed.query) {
      // In Express 5, req.query is a getter; mutate existing properties or attach validatedQuery
      req.validatedQuery = parsed.query;
      Object.assign(req.query, parsed.query);
    }

    next();
  } catch (error) {
    if (error.issues) {
      const formattedErrors = error.issues.map((err) => ({
        field: err.path.slice(1).join('.'),
        message: err.message,
      }));
      return next(new BadRequestError('Validation failed', formattedErrors));
    }
    if (error.errors) {
      const formattedErrors = error.errors.map((err) => ({
        field: err.path.slice(1).join('.'),
        message: err.message,
      }));
      return next(new BadRequestError('Validation failed', formattedErrors));
    }
    next(new BadRequestError('Validation failed'));
  }
};
