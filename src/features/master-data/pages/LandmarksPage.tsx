import { ErrorState } from '@/components/shared/ErrorState';
import { Page } from '@/components/shared/Page';
import { Tabs } from '@/components/shared/Tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import type { Landmark } from '../api';
import { CreateLandmarkDialog } from '../components/CreateLandmarkDialog';
import { DistancePanel } from '../components/DistancePanel';
import { LandmarkBrowser } from '../components/LandmarkBrowser';
import { useLandmarks, useZones } from '../hooks';

const tabsOf = (landmarks: Landmark[]) => [
  { id: 'list', label: 'Daftar & peta', content: <LandmarkBrowser landmarks={landmarks} /> },
  {
    id: 'distances',
    label: 'Jarak antar patokan',
    content: <DistancePanel landmarks={landmarks} />,
  },
];

/** Zona dimuat dulu bersama patokan: formulir dan saringan membutuhkannya. */
export function LandmarksPage() {
  const zones = useZones();
  const landmarks = useLandmarks();
  const failed = zones.error ?? landmarks.error;
  const ready = Boolean(zones.data && landmarks.data);
  const retry = () => void Promise.all([zones.refetch(), landmarks.refetch()]);

  return (
    <Page title="Patokan" actions={ready && <CreateLandmarkDialog />}>
      {failed && <ErrorState message={toApiError(failed).message} onRetry={retry} />}
      {!failed && !ready && <Skeleton className="h-32 w-full" />}
      {!failed && ready && landmarks.data && (
        <Tabs label="Bagian patokan" tabs={tabsOf(landmarks.data)} />
      )}
    </Page>
  );
}
