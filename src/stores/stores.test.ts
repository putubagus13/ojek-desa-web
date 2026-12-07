import { useElevationStore } from './elevation.store';
import { useSessionStore } from './session.store';

const NOW = new Date('2026-12-07T06:00:00Z');
const inMinutes = (minutes: number): Date => new Date(NOW.getTime() + minutes * 60_000);

describe('elevation.store', () => {
  it('token hanya berlaku sebelum expiresAt, dan hilang setelah clear', () => {
    useElevationStore.getState().open('kunci', inMinutes(10));

    expect(useElevationStore.getState().validToken(NOW)).toBe('kunci');
    expect(useElevationStore.getState().validToken(inMinutes(10))).toBeNull();

    useElevationStore.getState().clear();
    expect(useElevationStore.getState().validToken(NOW)).toBeNull();
  });
});

describe('penyimpanan sesi', () => {
  it('token tidak pernah ditulis ke localStorage atau sessionStorage', () => {
    useSessionStore.getState().setAccessToken('rahasia-akses');
    useElevationStore.getState().open('rahasia-kunci', inMinutes(10));

    expect(JSON.stringify({ ...localStorage })).not.toContain('rahasia');
    expect(JSON.stringify({ ...sessionStorage })).not.toContain('rahasia');
  });
});
