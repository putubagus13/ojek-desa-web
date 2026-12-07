import { io } from 'socket.io-client';
import { env } from '@/lib/env';
import { useSessionStore } from '@/stores/session.store';

/** Bagian Socket.IO yang dipakai aplikasi; klien hanya mendengarkan. */
export interface RealtimeSocket {
  /** `false` setelah diputus atau ditolak server: Socket.IO tidak mencoba lagi sendiri. */
  readonly active: boolean;
  on(event: string, listener: (...args: unknown[]) => void): unknown;
  connect(): unknown;
  disconnect(): unknown;
}

export function createRealtimeSocket(): RealtimeSocket {
  return io(`${env.apiUrl}/realtime`, {
    autoConnect: false,
    // Fungsi, bukan objek: setiap sambungan memakai token terbaru.
    auth: (send) => send({ token: useSessionStore.getState().accessToken }),
  });
}
