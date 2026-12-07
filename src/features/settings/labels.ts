/** Judul pendek tiap pengaturan. */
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

/** Penjelasan untuk pemilik usaha; penjelasan dari API ditulis untuk pengembang. */
const HINTS: Record<string, string> = {
  'tariff.kmFares':
    'Harga tiap kilometer, dalam rupiah. Jarak dibulatkan ke atas ke km penuh, dan harga tidak boleh lebih murah dari km sebelumnya.',
  'tariff.beyondKmFare': 'Dipakai bila jarak lebih jauh dari km terakhir di tabel tarif.',
  'tariff.zoneLimitMeters':
    'Perjalanan yang lebih jauh ditandai luar zona. Tarifnya tidak berubah.',
  'tariff.roundingStep':
    'Semua harga harus kelipatan angka ini, dan total tarif dibulatkan ke atas.',
  'tariff.talanganFee': 'Biaya tambahan bila driver membayar belanjaan customer lebih dulu.',
  'tariff.talanganLimit': 'Belanja di atas jumlah ini harus ditransfer customer dulu.',
  'dispatch.windowSec': 'Lama driver bisa menyatakan minat pada sebuah order.',
  'dispatch.fastAssignSec': 'Bila peminatnya hanya satu driver, order diberikan setelah waktu ini.',
  'dispatch.scheduledWindowMin': 'Lama driver bisa menyatakan minat pada order terjadwal.',
  'dispatch.scheduledLeadMin': 'Order terjadwal mulai ditawarkan sebelum jam jemput.',
  'dispatch.minReadyForOutOfZone':
    'Order luar zona hanya diberikan bila driver siap yang tersisa minimal sebanyak ini.',
  'auth.elevationMinutes': 'Lama dispatch manual terbuka setelah PIN dimasukkan.',
  'alert.notHeadingMin': 'Beri tanda bila driver sudah dapat order tetapi belum berangkat.',
  'alert.noPickupMin': 'Beri tanda bila driver sudah berangkat tetapi belum menandai jemput.',
  'driver.idleCheckMin': 'Driver yang lama menunggu ditanya bot apakah masih standby.',
  'driver.idleAnswerMin': 'Bila tidak dijawab, driver ditandai tidak merespons.',
  'service.openAt': 'Menurut zona waktu aplikasi.',
  'service.closeAt': 'Menurut zona waktu aplikasi.',
  'report.slowConfirmMin': 'Order yang dikonfirmasi lebih lama dihitung terlambat di laporan.',
  'app.timezone': 'Untuk jam yang ditampilkan dan pergantian nomor order harian.',
};

/** Susunan halaman: tiap tab berisi beberapa kartu. Tabel tarif per km punya kartu sendiri. */
export const TABS = [
  { id: 'tariff', label: 'Tarif', groups: [{ group: 'tariff', title: 'Tarif lainnya' }] },
  {
    id: 'dispatch',
    label: 'Dispatch & driver',
    groups: [
      { group: 'dispatch', title: 'Dispatch' },
      { group: 'driver', title: 'Driver' },
      { group: 'alert', title: 'Tanda bahaya' },
      { group: 'auth', title: 'Kunci Dispatch' },
    ],
  },
  {
    id: 'service',
    label: 'Layanan & aplikasi',
    groups: [
      { group: 'service', title: 'Jam layanan' },
      { group: 'app', title: 'Aplikasi' },
      { group: 'report', title: 'Laporan' },
    ],
  },
] as const;

export const TIME_ZONES = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
];

export const labelOf = (key: string): string => LABELS[key] ?? key;

export const hintOf = (key: string, fallback: string): string => HINTS[key] ?? fallback;
