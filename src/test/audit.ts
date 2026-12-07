import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { adminUser, ownerUser } from './fixtures';
import { apiUrl, server } from './server';

type Entry = components['schemas']['AuditLogListResponseDto']['data'][number];

export const auditEntry = (changes: Partial<Entry> = {}): Entry => ({
  id: 'a-1',
  userId: adminUser.id,
  action: 'order.reassign',
  entity: 'Order',
  entityId: 'o-1',
  reason: 'Ban bocor',
  elevated: true,
  data: { body: { driverId: 'd-2' } },
  ip: '10.0.0.7',
  createdAt: '2026-12-07T01:30:00.000Z',
  ...changes,
});

const account = (user: typeof ownerUser) => ({ ...user, isActive: true });

/** Server audit palsu; mengembalikan parameter setiap permintaan daftar. */
export function mockAudit(entries: Entry[] = [auditEntry()], totalPages = 1): URLSearchParams[] {
  const requests: URLSearchParams[] = [];
  server.use(
    http.get(apiUrl('/audit-logs'), ({ request }) => {
      const params = new URL(request.url).searchParams;
      requests.push(params);
      const meta = { page: Number(params.get('page')), pageSize: 20, total: 1, totalPages };
      return HttpResponse.json({ data: entries, meta });
    }),
    http.get(apiUrl('/users'), () =>
      HttpResponse.json({
        data: [account(ownerUser), account(adminUser)],
        meta: { page: 1, pageSize: 100, total: 2, totalPages: 1 },
      }),
    ),
  );
  return requests;
}
