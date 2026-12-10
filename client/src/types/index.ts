/** Response envelope returned by every Kauthik API endpoint. */
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; message: string; errors?: Record<string, string[]> };

/** Field-level errors from a Zod validation failure on the server. */
export type FieldErrors = Record<string, string[]>;
