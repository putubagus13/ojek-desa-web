import { screen } from '@testing-library/react';
import { adminUser, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';

const coordinator: User = { ...adminUser, id: 'u-koor', name: 'Koor', role: 'COORDINATOR' };

const menu = (name: string): HTMLElement | null => screen.queryByRole('link', { name });

describe('menu dan akses menurut peran', () => {
  it('OWNER melihat Papan Order, Shift, dan Akun', async () => {
    mockSignedIn(ownerUser);

    renderApp('/');

    await screen.findByRole('heading', { name: 'Papan Order' });
    expect(menu('Papan Order')).toBeInTheDocument();
    expect(menu('Shift')).toBeInTheDocument();
    expect(menu('Akun')).toBeInTheDocument();
  });

  it('ADMIN tidak melihat menu Akun dan melihat status shift di header', async () => {
    mockSignedIn(adminUser);

    renderApp('/');

    await screen.findByRole('heading', { name: 'Papan Order' });
    expect(menu('Shift')).toBeInTheDocument();
    expect(menu('Akun')).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Belum mulai shift' })).toBeInTheDocument();
  });

  it('ADMIN yang membuka /users langsung ditolak', async () => {
    mockSignedIn(adminUser);

    renderApp('/users');

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
  });

  it.each(['/shifts', '/users'])('COORDINATOR tidak bisa membuka %s', async (path) => {
    mockSignedIn(coordinator);

    renderApp(path);

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
    expect(menu('Shift')).not.toBeInTheDocument();
  });
});
