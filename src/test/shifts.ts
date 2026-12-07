import { http, HttpResponse } from 'msw';
import { apiUrl } from './server';

/** Shift berjalan milik `userId`. */
export const onShift = (userId: string) =>
  http.get(apiUrl('/shifts/current'), () =>
    HttpResponse.json({
      data: {
        id: 's-1',
        userId,
        adminName: 'Sari',
        startedAt: '2026-12-07T01:00:00.000Z',
        endedAt: null,
        lateMinutes: 0,
        handoverNote: null,
        handoverReadAt: null,
        summary: null,
      },
    }),
  );
