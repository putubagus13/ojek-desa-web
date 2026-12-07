import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { DISPATCH_KEY } from '@/features/dispatch/hooks';
import { notifyAssigned } from '@/features/dispatch/notify-assigned';
import { DRIVERS_KEY } from '@/features/drivers/hooks';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { refreshAccessToken } from '@/lib/api/refresh';
import { createRealtimeSocket } from '@/lib/realtime/socket';
import { connectRealtime } from './connect';

/** Satu sambungan selama dashboard terbuka (FR-RT-01). Mengembalikan `true` bila sedang terputus. */
export function useRealtime(enabled: boolean): boolean {
  const queryClient = useQueryClient();
  // Stabil pada data router, sehingga pindah halaman tidak menyambung ulang.
  const navigate = useNavigate();
  const [lost, setLost] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const socket = createRealtimeSocket();
    const stop = connectRealtime(socket, {
      refresh: refreshAccessToken,
      onChange: () => void queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
      onDriverChange: () => void queryClient.invalidateQueries({ queryKey: DRIVERS_KEY }),
      onModeChange: () => void queryClient.invalidateQueries({ queryKey: DISPATCH_KEY }),
      onAlert: (message) => toast.warning(message),
      onAssigned: (orderId) =>
        void notifyAssigned(queryClient, orderId, (path) => void navigate(path)),
      onKeyLocked: (username) =>
        toast.warning(
          `Kunci Dispatch ${username} terblokir karena terlalu banyak salah. PIN bisa direset di halaman Akun.`,
        ),
      onLost: setLost,
    });
    socket.connect();
    return () => {
      stop();
      socket.disconnect();
    };
  }, [enabled, queryClient, navigate]);

  return lost;
}
