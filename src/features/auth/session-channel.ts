export const SESSION_CHANNEL = 'ojek-desa:session';

// Satu instance untuk mengirim dan mendengar: browser tidak mengirim balik pesan ke pengirimnya.
const channel =
  typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(SESSION_CHANNEL);

/** Memberi tahu tab lain bahwa cookie sesi berganti (masuk atau keluar). */
export function announceSessionChange(): void {
  channel?.postMessage('changed');
}

/** Mendengar pengumuman dari tab lain; mengembalikan fungsi untuk berhenti. */
export function onSessionChange(listener: () => void): () => void {
  channel?.addEventListener('message', listener);
  return () => channel?.removeEventListener('message', listener);
}
