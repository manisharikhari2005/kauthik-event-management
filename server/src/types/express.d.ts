/**
 * Ambient augmentation: the authenticated principal attached to a request.
 */
declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        role: string;
      };
    }
  }
}

export {};
