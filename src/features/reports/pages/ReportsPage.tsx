import { Page } from '@/components/shared/Page';
import { todayIn } from '@/features/orders/order.rules';
import { useTimeZone } from '@/features/settings/hooks';
import { ReportState } from '../components/ReportState';
import { ReportTabs } from '../components/ReportTabs';

/** Laporan dasar (FR-RPT-01 s.d. 03). Tanggal mengikuti `app.timezone`. */
export function ReportsPage() {
  const timeZone = useTimeZone();

  return (
    <Page title="Laporan">
      <ReportState query={timeZone}>
        {(zone) => <ReportTabs today={todayIn(zone, new Date())} />}
      </ReportState>
    </Page>
  );
}
