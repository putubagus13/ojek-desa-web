import { z } from 'zod';
import type { RealtimeSocket } from '@/lib/realtime/socket';

const FIRST_RETRY_MS = 1000;
const MAX_RETRY_MS = 30_000;
const REFRESH_BATCH_MS = 500;

/** Event yang mengubah data order (CONTRACT.md, bagian Realtime). */
const ORDER_EVENTS = [
  'order.created',
  'order.updated',
  'order.status_changed',
  'alert.raised',
  'alert.cleared',
  'dispatch.round_opened',
  'dispatch.interest_added',
  'dispatch.assigned',
  'dispatch.no_driver',
];
const DRIVER_EVENTS = ['driver.status_changed', 'driver.updated'];
const MODE_EVENTS = ['dispatch.mode_changed', 'bot.health'];

const alertSchema = z.object({ message: z.string() });
const assignedSchema = z.object({ orderId: z.string(), decidedBy: z.enum(['BOT', 'ADMIN']) });
const keyLockedSchema = z.object({ username: z.string() });
const rejectionSchema = z.object({ data: z.object({ code: z.string() }) });

export interface RealtimeHandlers {
  refresh: () => Promise<void>;
  /** Data order berubah. */
  onChange: () => void;
  onDriverChange: () => void;
  /** Mode dispatch global atau kesehatan bot berubah. */
  onModeChange: () => void;
  onAlert: (message: string) => void;
  /** Bot memilihkan driver; pilihan admin sendiri tidak perlu diberitahukan. */
  onAssigned: (orderId: string) => void;
  /** Hanya OWNER yang menerimanya (FR-AUTH-08). */
  onKeyLocked: (username: string) => void;
  onLost: (lost: boolean) => void;
}

/**
 * Setelah diputus (token habis) atau ditolak server, token diperbarui lalu disambung lagi dengan jeda
 * yang membesar. Mengembalikan fungsi untuk menghentikannya.
 */
function reconnector(socket: RealtimeSocket, refresh: () => Promise<void>) {
  let delay = FIRST_RETRY_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const attempt = async () => {
    // Gagal pun tetap disambung: server yang menilai, dan jeda berikutnya lebih panjang.
    await refresh().catch(() => undefined);
    if (timer !== undefined) socket.connect();
  };
  return {
    schedule() {
      clearTimeout(timer);
      timer = setTimeout(() => void attempt(), delay);
      delay = Math.min(delay * 2, MAX_RETRY_MS);
    },
    reset() {
      delay = FIRST_RETRY_MS;
    },
    stop() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}

/**
 * Satu aksi bisa mengirim beberapa event. Tanpa digabung, tiap event memuat ulang semua data order
 * dan batas laju API (429) cepat tercapai. Jendelanya tetap, supaya arus event tidak menundanya terus.
 */
function batcher(run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    request() {
      timer ??= setTimeout(() => {
        timer = undefined;
        run();
      }, REFRESH_BATCH_MS);
    },
    stop() {
      clearTimeout(timer);
    },
  };
}

/** Event yang selain mengubah data juga perlu diberitahukan ke admin. */
function listenForNotices(socket: RealtimeSocket, handlers: RealtimeHandlers): void {
  socket.on('alert.raised', (payload) => {
    const alert = alertSchema.safeParse(payload);
    if (alert.success) handlers.onAlert(alert.data.message);
  });
  socket.on('dispatch.assigned', (payload) => {
    const assigned = assignedSchema.safeParse(payload);
    if (assigned.data?.decidedBy === 'BOT') handlers.onAssigned(assigned.data.orderId);
  });
  socket.on('auth.dispatch_key_locked', (payload) => {
    const locked = keyLockedSchema.safeParse(payload);
    if (locked.success) handlers.onKeyLocked(locked.data.username);
  });
}

export function connectRealtime(socket: RealtimeSocket, handlers: RealtimeHandlers): () => void {
  const retry = reconnector(socket, handlers.refresh);
  const changes = batcher(handlers.onChange);
  const driverChanges = batcher(handlers.onDriverChange);
  let stopped = false;
  const lost = (reason: unknown) => {
    if (stopped) return;
    handlers.onLost(true);
    const rejection = rejectionSchema.safeParse(reason);
    const forbidden = rejection.success && rejection.data.data.code === 'FORBIDDEN_ROLE';
    if (!socket.active && !forbidden) retry.schedule();
  };

  socket.on('connect', () => {
    retry.reset();
    handlers.onLost(false);
    // Event selama terputus tidak diulang server.
    changes.request();
    driverChanges.request();
    handlers.onModeChange();
  });
  socket.on('disconnect', lost);
  socket.on('connect_error', lost);
  for (const event of ORDER_EVENTS) socket.on(event, () => changes.request());
  for (const event of DRIVER_EVENTS) socket.on(event, () => driverChanges.request());
  for (const event of MODE_EVENTS) socket.on(event, () => handlers.onModeChange());
  listenForNotices(socket, handlers);

  return () => {
    stopped = true;
    retry.stop();
    changes.stop();
    driverChanges.stop();
  };
}
