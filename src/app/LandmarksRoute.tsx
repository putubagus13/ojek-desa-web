import { lazy, Suspense } from 'react';
import { LoadingScreen } from '@/components/shared/LoadingScreen';

// Dimuat terpisah: pustaka peta hanya diunduh saat halaman ini dibuka.
const LandmarksPage = lazy(() =>
  import('@/features/master-data/pages/LandmarksPage').then((module) => ({
    default: module.LandmarksPage,
  })),
);

export function LandmarksRoute() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LandmarksPage />
    </Suspense>
  );
}
