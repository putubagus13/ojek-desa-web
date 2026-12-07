import { Link, Outlet } from 'react-router';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b px-4 py-3">
        <Link to="/" className="font-semibold">
          Ojek Desa
        </Link>
      </header>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
    </div>
  );
}
