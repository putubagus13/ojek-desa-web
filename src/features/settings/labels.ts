/** Judul pendek; penjelasan panjangnya datang dari API. */
const LABELS: Record<string, string> = {
  'tariff.kmFares': 'Tarif per km',
  'tariff.beyondKmFare': 'Tambahan per km di luar tabel',
  'tariff.zoneLimitMeters': 'Batas zona',
  'tariff.roundingStep': 'Kelipatan pembulatan',
  'tariff.talanganFee': 'Fee talangan',
  'tariff.talanganLimit': 'Batas talangan',
  'dispatch.windowSec': 'Jendela minat',
  'dispatch.fastAssignSec': 'Penetapan cepat',
  'dispatch.scheduledWindowMin': 'Jendela minat order terjadwal',
  'dispatch.scheduledLeadMin': 'Dibuka sebelum waktu jemput',
  'dispatch.minReadyForOutOfZone': 'Minimal driver siap untuk luar zona',
  'auth.elevationMinutes': 'Masa berlaku Kunci Dispatch',
  'alert.notHeadingMin': 'Belum berangkat menjemput',
  'alert.noPickupMin': 'Belum menandai jemput',
  'driver.idleCheckMin': 'Tanya "masih standby?" setelah',
  'driver.idleAnswerMin': 'Batas waktu menjawab',
  'service.openAt': 'Jam buka',
  'service.closeAt': 'Jam tutup',
  'report.slowConfirmMin': 'Konfirmasi dianggap terlambat setelah',
  'app.timezone': 'Zona waktu',
};

/** Urutan tampil kelompok selain tabel tarif. */
export const GROUPS = [
  { group: 'tariff', title: 'Tarif lainnya' },
  { group: 'dispatch', title: 'Dispatch' },
  { group: 'alert', title: 'Tanda bahaya' },
  { group: 'driver', title: 'Driver' },
  { group: 'service', title: 'Jam layanan' },
  { group: 'auth', title: 'Kunci Dispatch' },
  { group: 'report', title: 'Laporan' },
  { group: 'app', title: 'Aplikasi' },
] as const;

export const TIME_ZONES = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
];

export const labelOf = (key: string): string => LABELS[key] ?? key;
