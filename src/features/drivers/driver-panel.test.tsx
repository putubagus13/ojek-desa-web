import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KELOD, liveDriver, mockLiveDrivers } from '@/test/drivers';
import { adminUser, apiError, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { http } from 'msw';

const coordinator: User = { ...adminUser, id: 'u-koor', name: 'Koor', role: 'COORDINATOR' };
const made = liveDriver({
  id: 'd-made',
  name: 'Made',
  plate: 'DK 5678 CD',
  workStatus: 'BUSY',
  zone: KELOD,
  headingToZone: true,
  readySince: null,
  waitingMinutes: null,
  todayOrders: 1,
});

const rowOf = async (name: string): Promise<HTMLElement> =>
  (await screen.findByText(name)).closest('tr') as HTMLElement;

function openPanel(user: User = ownerUser, drivers = [liveDriver(), made]): void {
  mockSignedIn(user);
  mockLiveDrivers(drivers);
  renderApp('/drivers');
}

describe('panel driver', () => {
  it('menampilkan status, zona, lama menunggu, dan order hari ini', async () => {
    openPanel();

    const row = await rowOf('Wayan');

    expect(row).toHaveTextContent('Siap');
    expect(row).toHaveTextContent('A · Dusun Kaja');
    expect(row).toHaveTextContent('12 mnt');
    expect(within(row).getByRole('cell', { name: '3' })).toBeInTheDocument();
    expect(row).toHaveTextContent('Honda Beat · DK 1234 AB');
  });

  it('membedakan zona yang sedang dituju dari zona tempat berada', async () => {
    openPanel();

    const row = await rowOf('Made');

    expect(row).toHaveTextContent('Menuju B · Dusun Kelod');
    expect(row).toHaveTextContent('Mengantar');
  });

  it('menyaring menurut status dan zona', async () => {
    openPanel();
    await rowOf('Wayan');

    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Mengantar');
    expect(screen.queryByText('Wayan')).toBeNull();
    expect(screen.getByText('Made')).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText('Zona'), 'A · Dusun Kaja');
    expect(screen.getByText('Tidak ada driver yang cocok.')).toBeInTheDocument();
  });

  it('merangkum jumlah driver siap', async () => {
    openPanel();

    expect(await screen.findByText('1 siap dari 2 driver aktif')).toBeInTheDocument();
  });

  it('menampilkan pesan API bila gagal dimuat', async () => {
    mockSignedIn(ownerUser);
    server.use(
      http.get(apiUrl('/drivers/live'), () => apiError(403, 'FORBIDDEN_ROLE', 'Tidak diizinkan')),
    );

    renderApp('/drivers');

    expect(await screen.findByRole('alert')).toHaveTextContent('Tidak diizinkan');
  });
});

describe('koordinator', () => {
  it('diantar ke panel driver dari beranda, dengan menu Driver saja', async () => {
    mockSignedIn(coordinator);
    mockLiveDrivers([liveDriver()]);

    renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Driver' })).toBeInTheDocument();
    expect(await screen.findByText('Wayan')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Driver' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Papan Order' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Shift' })).toBeNull();
  });
});
