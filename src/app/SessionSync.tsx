import { useSessionSync } from '@/features/auth/hooks';

/** Dipasang sekali di akar aplikasi; tidak merender apa pun. */
export function SessionSync() {
  useSessionSync();
  return null;
}
