import { type Session, sessionSchema } from './contract';

const key = 'prototype.session';

export const sessionStore = {
  read(): Session | null {
    try {
      const saved = window.sessionStorage.getItem(key);
      const data: unknown = saved ? JSON.parse(saved) : null;
      return sessionSchema.safeParse(data).data ?? null;
    } catch {
      return null;
    }
  },
  write(session: Session | null) {
    try {
      if (session) {
        window.sessionStorage.setItem(key, JSON.stringify(session));
      } else {
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // The session remains available in memory when browser storage is blocked.
    }
  },
};
