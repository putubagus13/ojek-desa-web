import { Navigate, useLocation } from 'react-router';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { LoginForm } from '../components/LoginForm';
import { useSession } from '../hooks';
import { returnPath } from '../schemas';

export function LoginPage() {
  const status = useSession();
  const location = useLocation();

  if (status.state === 'loading') return <LoadingScreen />;
  if (status.state === 'authenticated') {
    return <Navigate to={returnPath(location.state)} replace />;
  }
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <h1 className="text-xl font-semibold">Masuk</h1>
          <p className="text-sm text-muted-foreground">Dashboard admin Ojek Desa</p>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
