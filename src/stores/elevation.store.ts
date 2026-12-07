import { create } from 'zustand';

interface ElevationState {
  token: string | null;
  expiresAt: Date | null;
  open: (token: string, expiresAt: Date) => void;
  clear: () => void;
  /** Token Kunci Dispatch bila masih berlaku; token kedaluwarsa tidak pernah dikirim. */
  validToken: (now: Date) => string | null;
}

/** Elevation token (PRD 7.3): di memori saja, hilang saat halaman dimuat ulang. */
export const useElevationStore = create<ElevationState>()((set, get) => ({
  token: null,
  expiresAt: null,
  open: (token, expiresAt) => set({ token, expiresAt }),
  clear: () => set({ token: null, expiresAt: null }),
  validToken: (now) => {
    const { token, expiresAt } = get();
    return token && expiresAt && expiresAt > now ? token : null;
  },
}));
