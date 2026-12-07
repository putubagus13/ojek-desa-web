import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DRIVERS_KEY } from '@/features/drivers/hooks';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { refreshAccessToken } from '@/lib/api/refresh';
import { createRealtimeSocket } from '@/lib/realtime/socket';
import { connectRealtime } from './connect';

/** Satu sambungan selama dashboard terbuka (FR-RT-01). Mengembalikan `true` bila sedang terputus. */
export function useRealtime(enabled: boolean): boolean {
  const queryClient = useQueryClient();
  const [lost, setLost] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const socket = createRealtimeSocket();
    const stop = connectRealtime(socket, {
      refresh: refreshAccessToken,
      onChange: () => void queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
      onDriverChange: () => void queryClient.invalidateQueries({ queryKey: DRIVERS_KEY }),
      onAlert: (message) => toast.warning(message),
      onLost: setLost,
    });
    socket.connect();
    return () => {
      stop();
      socket.disconnect();
    };
  }, [enabled, queryClient]);

  return lost;
}
