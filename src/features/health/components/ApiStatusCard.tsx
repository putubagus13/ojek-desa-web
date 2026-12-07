import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import { useHealth } from '../hooks';
import { DependencyRow } from './DependencyRow';

function StatusBody() {
  const health = useHealth();

  if (health.isPending) return <Skeleton aria-label="Memuat status" className="h-24 w-full" />;
  if (health.isError) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-sm">
        <p className="text-destructive">{toApiError(health.error).message}</p>
        <Button variant="outline" size="sm" onClick={() => void health.refetch()}>
          Coba lagi
        </Button>
      </div>
    );
  }
  return (
    <ul className="divide-y">
      {Object.entries(health.data.details).map(([name, dependency]) => (
        <DependencyRow key={name} name={name} dependency={dependency} />
      ))}
    </ul>
  );
}

export function ApiStatusCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Status API</CardTitle>
      </CardHeader>
      <CardContent>
        <StatusBody />
      </CardContent>
    </Card>
  );
}
