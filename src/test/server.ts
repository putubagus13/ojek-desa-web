import { setupServer } from 'msw/node';

export const API_ORIGIN = 'http://localhost:3000';
export const apiUrl = (path: string): string => `${API_ORIGIN}/api/v1${path}`;

/** Server palsu bersama; setiap test mendaftarkan handler yang ia butuhkan dengan `server.use`. */
export const server = setupServer();
