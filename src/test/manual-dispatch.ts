import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { ELEVATION_HEADER } from '@/lib/api/constants';
import { meOf, ownerUser, type User } from './fixtures';
import { detail, detailPanel, mockDetail } from './order-detail';
import { renderApp } from './render-app';
import { apiUrl, server } from './server';

type Candidate = components['schemas']['CandidateListResponseDto']['data']['candidates'][number];

export const candidate = (overrides: Partial<Candidate> = {}): Candidate => ({
  rank: 1,
  driverId: 'd-wayan',
  name: 'Wayan',
  plate: 'DK 1000 AB',
  zone: { id: 'z-a', code: 'A', name: 'Dusun Kaja' },
  zoneDistance: 0,
  ordersToday: 2,
  waitingMinutes: 12,
  headingToZone: false,
  ...overrides,
});

export interface ManualCall {
  path: string;
  body: unknown;
  token: string | null;
}

interface ManualSetup {
  order?: Parameters<typeof detail>[0];
  candidates?: Candidate[];
  user?: User;
  keySet?: boolean;
}

/** Panel detail dengan server dispatch manual palsu; `calls` mencatat permintaan tulisnya. */
export function mockManual(setup: ManualSetup = {}) {
  const user = setup.user ?? ownerUser;
  const state = {
    order: detail({ status: 'CONFIRMED', ...setup.order }),
    candidates: setup.candidates ?? [candidate()],
  };
  const calls: ManualCall[] = [];
  const record = async ({ request }: { request: Request }): Promise<Response> => {
    calls.push({
      path: new URL(request.url).pathname.replace('/api/v1', ''),
      body: await request.json(),
      token: request.headers.get(ELEVATION_HEADER),
    });
    return HttpResponse.json({ data: state.order });
  };
  mockDetail(state, user);
  server.use(
    http.get(apiUrl('/auth/me'), () =>
      HttpResponse.json({
        data: { ...meOf(user), dispatchKey: { set: setup.keySet ?? true, lockedUntil: null } },
      }),
    ),
    http.get(apiUrl('/orders/o-1/candidates'), () =>
      HttpResponse.json({
        data: {
          orderId: 'o-1',
          isOutOfZone: false,
          readyCount: state.candidates.length,
          autoEligible: true,
          candidates: state.candidates,
        },
      }),
    ),
    http.post(apiUrl('/auth/elevate'), async ({ request }) => {
      calls.push({ path: '/auth/elevate', body: await request.json(), token: null });
      const expiresAt = new Date(Date.now() + 600_000).toISOString();
      return HttpResponse.json({ data: { elevationToken: 'tok-1', expiresAt } });
    }),
    ...['assign', 'take-over', 'reassign', 'status'].map((action) =>
      http.post(apiUrl(`/orders/o-1/${action}`), record),
    ),
  );
  return { state, calls };
}

/** Membuka dialog aksi manual dari panel detail. */
export async function openManual(button: string, title: string): Promise<HTMLElement> {
  renderApp('/orders/o-1');
  const panel = await detailPanel();
  await userEvent.click(await within(panel).findByRole('button', { name: button }));
  return screen.findByRole('dialog', { name: title });
}

export async function fillUnlock(dialog: HTMLElement, reason: string, pin?: string) {
  await userEvent.type(within(dialog).getByLabelText('Alasan'), reason);
  if (pin) await userEvent.type(within(dialog).getByLabelText('PIN Kunci Dispatch'), pin);
}
