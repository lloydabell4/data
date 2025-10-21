import { Link, Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom';
import FamiliesPage from './pages/FamiliesPage';
import FamilyPage from './pages/FamilyPage';
import AlbumPage from './pages/AlbumPage';
import TimelinePage from './pages/TimelinePage';
import BackupPage from './pages/BackupPage';
import './App.css';

function RootLayout() {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
          <div className="font-bold text-lg">Modern Family Scrapbook</div>
          <nav className="ml-auto flex gap-4 text-sm">
            <Link className="hover:underline" to="/">Families</Link>
            <Link className="hover:underline" to="/timeline">Timeline</Link>
            <Link className="hover:underline" to="/backup">Backup</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <Outlet />
        </div>
      </main>
      <footer className="border-t text-xs text-gray-500">
        <div className="mx-auto max-w-6xl px-4 py-3">Local-first. Data stays on your device.</div>
      </footer>
    </div>
  );
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="grid place-items-center min-h-[40dvh] text-center">
      <div>
        <h1 className="text-2xl font-semibold mb-2">{title}</h1>
        <p className="text-gray-500">UI coming next.</p>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <FamiliesPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: 'backup', element: <BackupPage /> },
      { path: 'f/:familyId', element: <FamilyPage /> },
      { path: 'f/:familyId/a/:albumId', element: <AlbumPage /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
