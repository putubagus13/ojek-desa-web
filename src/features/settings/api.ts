import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

// Nilai pengaturan bertipe `unknown` di kontrak, jadi divalidasi di sini.
const timeZoneSchema = z.string().min(1);

export async function fetchTimeZone(): Promise<string> {
  const response = await apiClient.get<components['schemas']['SettingsResponseDto']>('/settings');
  const setting = response.data.data.find((item) => item.key === 'app.timezone');
  return timeZoneSchema.parse(setting?.value);
}
