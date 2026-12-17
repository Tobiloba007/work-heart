import type { Actor } from './actor';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      actor?: Actor;
      tenant?: Record<string, any>;
    }
  }
}

export {};
