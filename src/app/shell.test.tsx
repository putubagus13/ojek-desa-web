import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockSignedIn, ownerUser } from '@/test/fixtures';
import { mockLiveDrivers } from '@/test/drivers';
import { renderApp } from '@/test/render-app';

afterEach(() => localStorage.clear());

async function open(): Promise<void> {
  mockSignedIn(ownerUser);
  mockLiveDrivers([]);
  renderApp('/');
  await screen.findByRole('heading', { name: 'Papan Order' });
}

describe('menu samping', () => {
  it('bisa diciutkan tanpa kehilangan nama menunya', async () => {
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Ciutkan menu' }));

    expect(screen.getByRole('button', { name: 'Lebarkan menu' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Driver' })).toBeInTheDocument();
  });

  it('pilihan ciut diingat setelah dibuka lagi', async () => {
    localStorage.setItem('ojek.menu-collapsed', 'true');

    await open();

    expect(screen.getByRole('button', { name: 'Lebarkan menu' })).toBeInTheDocument();
  });
});

describe('menu di HP', () => {
  it('dibuka lewat tombol dan menutup sendiri setelah berpindah halaman', async () => {
    await open();

    await userEvent.click(screen.getByRole('button', { name: 'Buka menu' }));
    const drawer = await screen.findByRole('dialog', { name: 'Menu' });
    await userEvent.click(within(drawer).getByRole('link', { name: 'Driver' }));

    expect(await screen.findByRole('heading', { name: 'Driver' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
