import { ApiStatusCard } from '@/features/health/components/ApiStatusCard';

/** Placeholder S0; papan order dibangun pada Sprint S3 frontend. */
export function OrderBoardPage() {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Papan Order</h1>
      <p className="text-sm text-muted-foreground">Papan order belum tersedia.</p>
      <ApiStatusCard />
    </section>
  );
}
