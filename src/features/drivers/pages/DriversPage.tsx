import { LiveDriverPanel } from '../components/LiveDriverPanel';

export function DriversPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Driver</h1>
      <LiveDriverPanel />
    </div>
  );
}
