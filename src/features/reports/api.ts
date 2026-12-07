import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { Range } from './report.rules';

type Schemas = components['schemas'];

export type DailyReport = Schemas['DailyReportResponseDto']['data'];
export type DriversReport = Schemas['DriversReportResponseDto']['data'];
export type DriverRow = DriversReport['drivers'][number];
export type ShiftsReport = Schemas['ShiftsReportResponseDto']['data'];
export type ShiftRow = ShiftsReport['shifts'][number];

export async function fetchDailyReport(date: string): Promise<DailyReport> {
  const response = await apiClient.get<Schemas['DailyReportResponseDto']>('/reports/daily', {
    params: { date },
  });
  return response.data.data;
}

export async function fetchDriversReport(range: Range): Promise<DriversReport> {
  const response = await apiClient.get<Schemas['DriversReportResponseDto']>('/reports/drivers', {
    params: range,
  });
  return response.data.data;
}

export async function fetchShiftsReport(range: Range): Promise<ShiftsReport> {
  const response = await apiClient.get<Schemas['ShiftsReportResponseDto']>('/reports/shifts', {
    params: range,
  });
  return response.data.data;
}
