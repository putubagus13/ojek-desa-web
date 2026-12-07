import axios, { isAxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/lib/env';
import { useElevationStore } from '@/stores/elevation.store';
import { useSessionStore } from '@/stores/session.store';
import { ELEVATION_HEADER, REQUEST_TIMEOUT_MS } from './constants';
import { toApiError, type ApiError } from './errors';
import { refreshAccessToken } from './refresh';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Endpoint bertanda "elevation" di CONTRACT.md: kirim token Kunci Dispatch. */
    elevated?: boolean;
  }
  interface InternalAxiosRequestConfig {
    elevated?: boolean;
    retried?: boolean;
  }
}

/** Satu-satunya klien HTTP aplikasi. Semua galat yang keluar berbentuk `ApiError`. */
export const apiClient = axios.create({
  baseURL: `${env.apiUrl}/api/v1`,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
});

function attachCredentials(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const { accessToken } = useSessionStore.getState();
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  const elevation = config.elevated ? useElevationStore.getState().validToken(new Date()) : null;
  if (elevation) config.headers.set(ELEVATION_HEADER, elevation);
  return config;
}

/**
 * Hanya `UNAUTHORIZED` yang berarti access token tidak berlaku. 401 lain (`INVALID_CREDENTIALS` saat
 * login atau salah password di Kunci Dispatch) tidak boleh diulang.
 */
const isExpiredAccessToken = (error: ApiError): boolean =>
  error.status === 401 && error.code === 'UNAUTHORIZED';

async function refreshOrSignOut(): Promise<void> {
  try {
    await refreshAccessToken();
  } catch (error) {
    const failure = toApiError(error);
    // Gangguan jaringan bukan alasan mengeluarkan admin; hanya penolakan dari server.
    if (failure.status === 401) {
      useSessionStore.getState().clear();
      useElevationStore.getState().clear();
    }
    throw failure;
  }
}

async function handleFailure(error: unknown): Promise<AxiosResponse> {
  const failure = toApiError(error);
  const config = isAxiosError(error) ? error.config : undefined;
  if (!config || config.retried || !isExpiredAccessToken(failure)) throw failure;

  await refreshOrSignOut();
  config.retried = true;
  return apiClient(config);
}

apiClient.interceptors.request.use(attachCredentials);
apiClient.interceptors.response.use((response) => response, handleFailure);
