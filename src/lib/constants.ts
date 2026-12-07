/** Jumlah baris per halaman untuk daftar berpaginasi. */
export const PAGE_SIZE = 20;

/** Shift bisa diubah orang lain (mis. tutup paksa); status dimuat ulang berkala sampai ada realtime. */
export const SHIFT_POLL_MS = 30_000;

/** Batas `pageSize` API; order aktif sebuah desa jauh di bawah ini. */
export const BOARD_PAGE_SIZE = 100;
/** Cadangan bila sambungan realtime terputus. */
export const BOARD_POLL_MS = 30_000;
/** Seberapa sering lama menunggu di kartu dihitung ulang. */
export const CLOCK_TICK_MS = 15_000;
/** Hitung mundur jendela minat berjalan per detik. */
export const COUNTDOWN_TICK_MS = 1000;
/** Pemberitahuan "sudah dapat driver" tinggal cukup lama untuk sempat dibuka. */
export const ASSIGNED_TOAST_MS = 15_000;
