import type { RealtimeSocket } from '@/lib/realtime/socket';

type Listener = (...args: unknown[]) => void;

/** Pengganti Socket.IO: test memainkan peran server lewat `receive`. */
export class FakeSocket implements RealtimeSocket {
  /** Sama seperti Socket.IO: `false` berarti klien tidak akan menyambung ulang sendiri. */
  active = true;
  connects = 0;
  closed = false;
  private readonly listeners = new Map<string, Listener[]>();

  on(event: string, listener: Listener): void {
    this.listeners.set(event, [...(this.listeners.get(event) ?? []), listener]);
  }

  connect(): void {
    this.connects += 1;
    this.active = true;
  }

  disconnect(): void {
    this.closed = true;
    this.receive('disconnect', 'io client disconnect');
  }

  receive(event: string, ...args: unknown[]): void {
    for (const listener of this.listeners.get(event) ?? []) listener(...args);
  }

  /** Diputus atau ditolak server. */
  drop(event: 'disconnect' | 'connect_error', detail: unknown): void {
    this.active = false;
    this.receive(event, detail);
  }
}

export const sockets: FakeSocket[] = [];

export function createRealtimeSocket(): FakeSocket {
  const socket = new FakeSocket();
  sockets.push(socket);
  return socket;
}
