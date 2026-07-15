import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from 'next-themes';

import LandingPage from '@/pages/home';
import LoginPage from '@/pages/auth/login';
import RegisterPage from '@/pages/auth/register';
import SearchPage from '@/pages/search';
import WorkerProfilePage from '@/pages/worker-profile';
import BookingPage from '@/pages/booking';
import CustomerDashboard from '@/pages/dashboard/customer';
import WorkerDashboard from '@/pages/dashboard/worker';
import AdminDashboard from '@/pages/dashboard/admin';
import NotificationsPage from '@/pages/dashboard/notifications';
import FavoritesPage from '@/pages/dashboard/favorites';
import ProfilePage from '@/pages/dashboard/profile';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/search" component={SearchPage} />
      <Route path="/workers/:workerId" component={WorkerProfilePage} />
      <Route path="/book/:workerId" component={BookingPage} />
      
      {/* Customer Dashboard Routes */}
      <Route path="/dashboard/customer" component={CustomerDashboard} />
      
      {/* Worker Dashboard Routes */}
      <Route path="/dashboard/worker" component={WorkerDashboard} />
      
      {/* Admin Dashboard Routes */}
      <Route path="/dashboard/admin" component={AdminDashboard} />
      
      {/* Shared Authenticated Routes */}
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/favorites" component={FavoritesPage} />
      <Route path="/profile" component={ProfilePage} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
