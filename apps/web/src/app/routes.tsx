import { Navigate, Outlet, type RouteObject } from 'react-router';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { PlaceholderPage } from '@/components/shared/PlaceholderPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RequireAdmin } from '@/features/auth/RequireAdmin';

/** Public pages. Wrapped by the public layout once it exists. */
const publicRoutes: RouteObject[] = [
  { index: true, element: <PlaceholderPage title="Home" /> },
  { path: 'about', element: <PlaceholderPage title="About" /> },
  { path: 'projects', element: <PlaceholderPage title="Projects" /> },
  { path: 'projects/:slug', element: <PlaceholderPage title="Project details" /> },
  { path: 'experience', element: <PlaceholderPage title="Experience" /> },
  { path: 'contact', element: <PlaceholderPage title="Contact" /> },
  { path: '*', element: <NotFoundPage /> },
];

/** Admin pages share one parent route, guarded by RequireAdmin. */
const adminRoutes: RouteObject[] = [
  { index: true, element: <PlaceholderPage title="Dashboard" /> },
  { path: 'projects', element: <PlaceholderPage title="Projects management" /> },
  { path: 'projects/new', element: <PlaceholderPage title="Create project" /> },
  { path: 'projects/:id/edit', element: <PlaceholderPage title="Edit project" /> },
  { path: 'messages', element: <PlaceholderPage title="Contact inbox" /> },
];

export const routes: RouteObject[] = [
  { path: '/', element: <Outlet />, children: publicRoutes },
  { path: '/admin/login', element: <LoginPage /> },
  { path: '/login', element: <Navigate to="/admin/login" replace /> },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <Outlet />
      </RequireAdmin>
    ),
    children: adminRoutes,
  },
];
