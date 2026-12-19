import { Navigate, type RouteObject } from 'react-router';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { NotFoundPage } from '@/components/shared/NotFoundPage';
import { CreateProjectPage } from '@/features/admin-projects/pages/CreateProjectPage';
import { EditProjectPage } from '@/features/admin-projects/pages/EditProjectPage';
import { AdminEducationPage } from '@/features/admin-education/pages/AdminEducationPage';
import { AdminExperiencePage } from '@/features/admin-experience/pages/AdminExperiencePage';
import { AdminSkillsPage } from '@/features/admin-skills/pages/AdminSkillsPage';
import { AdminTechnologiesPage } from '@/features/admin-technologies/pages/AdminTechnologiesPage';
import { InboxPage } from '@/features/admin-messages/pages/InboxPage';
import { MessageDetailPage } from '@/features/admin-messages/pages/MessageDetailPage';
import { MediaLibraryPage } from '@/features/admin-media/pages/MediaLibraryPage';
import { ProfileEditorPage } from '@/features/admin-profile/pages/ProfileEditorPage';
import { AdminProjectsPage } from '@/features/admin-projects/pages/AdminProjectsPage';
import { DashboardPage } from '@/features/admin-dashboard/DashboardPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { DemoPage } from '@/features/demos/pages/DemoPage';
import { ContactPage } from '@/features/contact/pages/ContactPage';
import { ExperiencePage } from '@/features/experience/pages/ExperiencePage';
import { HomePage } from '@/features/home/pages/HomePage';
import { AboutPage } from '@/features/profile/pages/AboutPage';
import { ProjectDetailPage } from '@/features/projects/pages/ProjectDetailPage';
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage';
import { RequireAdmin } from '@/features/auth/RequireAdmin';

/** Public pages, rendered inside the shared public layout. */
const publicRoutes: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: 'about', element: <AboutPage /> },
  { path: 'projects', element: <ProjectsPage /> },
  { path: 'projects/:slug', element: <ProjectDetailPage /> },
  { path: 'experience', element: <ExperiencePage /> },
  { path: 'contact', element: <ContactPage /> },
  { path: 'demos/:demoSlug', element: <DemoPage /> },
  { path: '*', element: <NotFoundPage /> },
];

/** Admin pages share one parent route, guarded by RequireAdmin. */
const adminRoutes: RouteObject[] = [
  { index: true, element: <DashboardPage /> },
  { path: 'projects', element: <AdminProjectsPage /> },
  { path: 'projects/new', element: <CreateProjectPage /> },
  { path: 'projects/:id/edit', element: <EditProjectPage /> },
  { path: 'profile', element: <ProfileEditorPage /> },
  { path: 'experience', element: <AdminExperiencePage /> },
  { path: 'education', element: <AdminEducationPage /> },
  { path: 'skills', element: <AdminSkillsPage /> },
  { path: 'technologies', element: <AdminTechnologiesPage /> },
  { path: 'messages', element: <InboxPage /> },
  { path: 'messages/:id', element: <MessageDetailPage /> },
  { path: 'media', element: <MediaLibraryPage /> },
];

export const routes: RouteObject[] = [
  { path: '/', element: <PublicLayout />, children: publicRoutes },
  { path: '/admin/login', element: <LoginPage /> },
  { path: '/login', element: <Navigate to="/admin/login" replace /> },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: adminRoutes,
  },
];
