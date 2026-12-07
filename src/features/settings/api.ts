import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { Setting } from './settings.rules';

// Nilai pengaturan bertipe `unknown` di kontrak, jadi divalidasi di sini.
const valueSchema = z.union([z.number(), z.string(), z.array(z.number())]);
const timeZoneSchema = z.string().min(1);

export async function fetchTimeZone(): Promise<string> {
  const response = await apiClient.get<components['schemas']['SettingsResponseDto']>('/settings');
  const setting = response.data.data.find((item) => item.key === 'app.timezone');
  return timeZoneSchema.parse(setting?.value);
}

export async function fetchSettings(): Promise<Setting[]> {
  const response = await apiClient.get<components['schemas']['SettingsResponseDto']>('/settings');
  return response.data.data.map((item) => ({ ...item, value: valueSchema.parse(item.value) }));
}

export async function saveSettings(
  body: components['schemas']['UpdateSettingsBodyDto'],
): Promise<void> {
  await apiClient.put('/settings', body);
}
