import type { Driver, LiveDriver } from './api';

export type WorkStatus = LiveDriver['workStatus'];
export type Zone = NonNullable<LiveDriver['zone']>;

export const WORK_STATUS_LABEL: Record<WorkStatus, string> = {
  READY: 'Siap',
  BUSY: 'Mengantar',
  BREAK: 'Istirahat',
  UNRESPONSIVE: 'Tidak merespons',
  OFF: 'Tidak bertugas',
};

export const ACCOUNT_STATUS_LABEL: Record<Driver['accountStatus'], string> = {
  PENDING_ACTIVATION: 'Belum tertaut',
  LINKED: 'Menunggu diaktifkan',
  ACTIVE: 'Aktif',
  SUSPENDED: 'Ditangguhkan',
  INACTIVE: 'Nonaktif',
  ON_LEAVE: 'Cuti',
};

const MS_PER_MINUTE = 60_000;

/** String kosong berarti "semua". */
export interface DriverFilter {
  status: string;
  zoneId: string;
}

/** Urutan tidak diubah: server sudah menaruh yang siap dan paling lama menunggu di atas. */
export function filterDrivers(drivers: LiveDriver[], filter: DriverFilter): LiveDriver[] {
  return drivers.filter(
    (driver) =>
      (!filter.status || driver.workStatus === filter.status) &&
      (!filter.zoneId || driver.zone?.id === filter.zoneId),
  );
}

/** Dari data panel sendiri, karena Koordinator tidak punya akses ke data zona. */
export function zoneOptions(drivers: LiveDriver[]): Zone[] {
  const zones = new Map<string, Zone>();
  for (const { zone } of drivers) {
    if (zone) zones.set(zone.id, zone);
  }
  return [...zones.values()].sort((a, b) => a.code.localeCompare(b.code));
}

/** Dihitung di layar dari `readySince`; `waitingMinutes` dari server berhenti di saat dimuat. */
export function waitingMinutes(driver: LiveDriver, now: number): number | null {
  if (driver.workStatus !== 'READY' || !driver.readySince) return null;
  return Math.max(0, Math.floor((now - Date.parse(driver.readySince)) / MS_PER_MINUTE));
}

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
/** Batas unggahan API (CONTRACT.md); dicek di sini supaya tidak mengunggah sia-sia. */
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function photoProblem(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'Foto harus JPEG, PNG, atau WebP';
  return file.size > MAX_PHOTO_BYTES ? 'Foto maksimal 2 MB' : null;
}
