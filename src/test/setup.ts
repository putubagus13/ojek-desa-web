import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { useElevationStore } from '@/stores/elevation.store';
import { useSessionStore } from '@/stores/session.store';
import { server } from './server';

// Test pertama tiap berkas ikut menanggung pemuatan modul; batas bawaan 1 detik membuatnya
// kadang gagal saat mesin sibuk.
configure({ asyncUtilTimeout: 5_000 });

// Permintaan tanpa handler dianggap kegagalan: test tidak boleh diam-diam menyentuh server nyata.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  useSessionStore.getState().clear();
  useElevationStore.getState().clear();
});

afterAll(() => server.close());
