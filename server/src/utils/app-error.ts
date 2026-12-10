/**
 * Operational error with an HTTP status code.
 * Throw it anywhere in the request flow; the error middleware serialises it.
 */
export class AppError extends Error {
  constructor(
    message: string,
    readonly statusCode = 500,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AppError";
  }
}
