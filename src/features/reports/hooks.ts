import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchDailyReport, fetchDriversReport, fetchShiftsReport } from './api';
import { rangeProblem, type Range } from './report.rules';

const REPORTS_KEY = ['reports'] as const;

export function useDailyReport(date: string) {
  return useQuery({
    queryKey: [...REPORTS_KEY, 'daily', date],
    queryFn: () => fetchDailyReport(date),
    enabled: date !== '',
    placeholderData: keepPreviousData,
  });
}

export function useDriversReport(range: Range) {
  return useQuery({
    queryKey: [...REPORTS_KEY, 'drivers', range],
    queryFn: () => fetchDriversReport(range),
    enabled: rangeProblem(range) === null,
    placeholderData: keepPreviousData,
  });
}

export function useShiftsReport(range: Range) {
  return useQuery({
    queryKey: [...REPORTS_KEY, 'shifts', range],
    queryFn: () => fetchShiftsReport(range),
    enabled: rangeProblem(range) === null,
    placeholderData: keepPreviousData,
  });
}
