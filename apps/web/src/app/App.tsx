import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { UpdatePrompt } from '@/components/shared/UpdatePrompt';
import { AppProviders } from './providers';
import { routes } from './routes';

const router = createBrowserRouter(routes);

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <UpdatePrompt />
    </AppProviders>
  );
}
