export class AppError extends Error {
  constructor(public statusCode: number, public code: string, message: string) {
    super(message);
  }
}
export const badRequest = (m: string, code = 'BAD_REQUEST') => new AppError(400, code, m);
export const unauthorized = (m = 'Not authenticated') => new AppError(401, 'UNAUTHORIZED', m);
export const forbidden = (m = 'Not allowed') => new AppError(403, 'FORBIDDEN', m);
export const notFound = (m = 'Not found') => new AppError(404, 'NOT_FOUND', m);
export const tooMany = (m = 'Too many attempts') => new AppError(429, 'TOO_MANY_REQUESTS', m);
