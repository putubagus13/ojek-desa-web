import { useDailyReport } from '../hooks';
import { DailyReportView } from './DailyReportView';
import { DateField } from '@/components/shared/DateField';
import { ReportState } from './ReportState';

export function DailyTab({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const report = useDailyReport(date);

  return (
    <>
      <DateField label="Tanggal" value={date} onChange={onChange} />
      <ReportState query={report}>{(data) => <DailyReportView report={data} />}</ReportState>
    </>
  );
}
