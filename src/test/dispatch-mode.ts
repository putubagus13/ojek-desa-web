import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { apiUrl, server } from './server';

type Mode = components['schemas']['DispatchModeResponseDto']['data'];

export const dispatchMode = (
  mode: Mode['mode'] = 'AUTO',
  health: Mode['bot']['health'] = 'healthy',
): Mode => ({
  mode,
  changedAt: null,
  changedBy: null,
  bot: { health, lastError: health === 'degraded' ? 'Telegram tidak menjawab' : null },
});

export function mockMode(mode?: Mode['mode'], health?: Mode['bot']['health']): void {
  server.use(
    http.get(apiUrl('/dispatch/mode'), () =>
      HttpResponse.json({ data: dispatchMode(mode, health) }),
    ),
  );
}
