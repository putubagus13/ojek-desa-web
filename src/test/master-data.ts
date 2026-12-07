import type { components } from '@/lib/api/schema';

type Zone = components['schemas']['ZoneListResponseDto']['data'][number];
type Landmark = components['schemas']['LandmarkListResponseDto']['data'][number];

export const zone = (overrides: Partial<Zone>): Zone => ({
  id: 'z-a',
  code: 'A',
  name: 'Dusun Kaja',
  neighborIds: [],
  landmarkCount: 0,
  ...overrides,
});

export const landmark = (overrides: Partial<Landmark>): Landmark => ({
  id: 'l-pasar',
  name: 'Pasar Desa',
  lat: -8.4095,
  lng: 115.1889,
  zoneId: 'z-a',
  zoneCode: 'A',
  ...overrides,
});
