import { actionLabel, auditParams, entityLabel } from './audit.rules';

const EMPTY = { userId: '', entity: '', from: '', to: '' };

describe('label audit', () => {
  it('memakai bahasa sehari-hari untuk aksi dan data yang dikenal', () => {
    expect(actionLabel('order.reassign')).toBe('Ganti driver');
    expect(entityLabel('LandmarkDistance')).toBe('Jarak antar patokan');
  });

  it('menampilkan nama asli bila belum dikenal, supaya tidak ada yang tersembunyi', () => {
    expect(actionLabel('POST /api/v1/hal-baru')).toBe('POST /api/v1/hal-baru');
    expect(entityLabel('hal-baru')).toBe('hal-baru');
  });
});

describe('auditParams', () => {
  it('tidak mengirim saringan yang kosong', () => {
    expect(auditParams(EMPTY, 'Asia/Jakarta')).toEqual({});
  });

  it('rentang tanggal mencakup seluruh hari menurut zona waktu aplikasi', () => {
    const filter = { ...EMPTY, from: '2026-12-07', to: '2026-12-07' };

    expect(auditParams(filter, 'Asia/Jakarta')).toEqual({
      from: '2026-12-06T17:00:00.000Z',
      to: '2026-12-07T16:59:59.999Z',
    });
  });

  it('meneruskan akun dan jenis data', () => {
    const filter = { ...EMPTY, userId: 'u-1', entity: 'Order' };

    expect(auditParams(filter, 'Asia/Jakarta')).toEqual({ userId: 'u-1', entity: 'Order' });
  });
});
