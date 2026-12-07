import { create } from 'zustand';

interface SessionState {
  /**
   * Hanya di memori: bila disimpan di localStorage, skrip asing (XSS) bisa membacanya. Sesi dipulihkan
   * lewat cookie refresh `httpOnly` (lihat ADR-0022).
   */
  accessToken: string | null;
  setAccessToken: (accessToken: string) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  accessToken: null,
  setAccessToken: (accessToken) => set({ accessToken }),
  clear: () => set({ accessToken: null }),
}));
