import { envSchema } from './env';

const apiUrlFor = (VITE_API_URL?: string) => envSchema.parse({ VITE_API_URL }).VITE_API_URL;

describe('VITE_API_URL', () => {
  it('bawaannya backend lokal', () => {
    expect(apiUrlFor()).toBe('http://localhost:3000');
  });

  it('boleh dikosongkan: API satu alamat dengan dashboard (deploy di belakang nginx)', () => {
    expect(apiUrlFor('')).toBe('');
  });

  it('menolak alamat tanpa http', () => {
    expect(() => apiUrlFor('localhost:3000')).toThrow();
  });
});
