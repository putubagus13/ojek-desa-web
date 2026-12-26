import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

/** Badan `POST /route-distances`: tiap ujung titik berpin `{ lat, lng }` atau patokan `{ landmarkId }`. */
export type RouteDistanceBody = Schemas['RouteDistanceBodyDto'];
export type MapLink = Schemas['MapLinkResponseDto']['data'];

/** Link peta dari WhatsApp → koordinat dan teks alamat (`null` bila alamat tidak ditemukan). */
export async function resolveMapLink(url: string): Promise<MapLink> {
  const response = await apiClient.post<Schemas['MapLinkResponseDto']>('/map-links/resolve', {
    url,
  });
  return response.data.data;
}

/** Jarak rute motor dua titik (meter bulat) lewat gateway peta; `from`/`to` titik berpin atau patokan. */
export async function fetchRouteDistance(body: RouteDistanceBody): Promise<number> {
  const response = await apiClient.post<Schemas['RouteDistanceResponseDto']>(
    '/route-distances',
    body,
  );
  return response.data.data.distanceMeters;
}
