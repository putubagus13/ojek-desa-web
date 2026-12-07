import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { useElevationStore } from '@/stores/elevation.store';
import { useSessionStore } from '@/stores/session.store';
import { sockets } from './fake-socket';
import { server } from './server';

// Tidak ada sambungan realtime sungguhan di test.
vi.mock('@/lib/realtime/socket', () => import('./fake-socket'));

// Test pertama tiap berkas ikut menanggung pemuatan modul; batas bawaan 1 detik membuatnya
// kadang gagal saat mesin sibuk.
configure({ asyncUtilTimeout: 5_000 });

// jsdom tidak punya API ini; dropdown Radix dan cmdk memanggilnya.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};
Element.prototype.setPointerCapture = () => {};

// Permintaan tanpa handler dianggap kegagalan: test tidak boleh diam-diam menyentuh server nyata.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  sockets.length = 0;
  useSessionStore.getState().clear();
  useElevationStore.getState().clear();
});

afterAll(() => server.close());
