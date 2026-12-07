import type { User } from '@/features/auth/api';
import type { Shift } from './api';

/**
 * Catatan serah terima yang masih harus dibaca (FR-SHF-04). API hanya mengirimnya saat shift
 * dimulai, jadi dicari ulang dari riwayat (terbaru dulu) agar tidak hilang saat halaman dimuat ulang.
 */
export function findPendingHandover(shifts: readonly Shift[], userId: string): Shift | null {
  const pending = shifts.find(
    (shift) =>
      shift.userId !== userId &&
      shift.endedAt !== null &&
      shift.handoverNote !== null &&
      shift.handoverReadAt === null,
  );
  return pending ?? null;
}

/** Ringkasan satu baris tentang siapa yang bertugas, dari sudut pandang pengguna. */
export function describeShiftStatus(
  current: Shift | null,
  user: Pick<User, 'id' | 'role'>,
): string {
  if (user.role !== 'ADMIN') {
    return current ? `Bertugas: ${current.adminName}` : 'Tidak ada admin bertugas';
  }
  if (!current) return 'Belum mulai shift';
  return current.userId === user.id ? 'Shift Anda aktif' : `Shift dipegang ${current.adminName}`;
}
