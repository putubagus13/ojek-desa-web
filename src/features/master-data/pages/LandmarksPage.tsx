import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import { CreateLandmarkDialog } from '../components/CreateLandmarkDialog';
import { DistancePanel } from '../components/DistancePanel';
import { LandmarkList } from '../components/LandmarkList';
import { useLandmarks, useZones } from '../hooks';

/** Zona dimuat dulu bersama patokan: formulir dan saringan membutuhkannya. */
function LandmarkContent() {
  const zones = useZones();
  const landmarks = useLandmarks();
  const failed = zones.error ?? landmarks.error;

  if (failed) {
    const retry = () => void Promise.all([zones.refetch(), landmarks.refetch()]);
    return <ErrorState message={toApiError(failed).message} onRetry={retry} />;
  }
  if (!zones.data || !landmarks.data) return <Skeleton className="h-32 w-full" />;

  return (
    <>
      <div>
        <CreateLandmarkDialog />
      </div>
      <LandmarkList landmarks={landmarks.data} />
      <DistancePanel landmarks={landmarks.data} />
    </>
  );
}

export function LandmarksPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Patokan</h1>
      <LandmarkContent />
    </div>
  );
}
