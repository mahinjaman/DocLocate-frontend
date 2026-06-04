import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppThemeProvider } from './theme/AppThemeProvider';
import { HomePage } from './pages/HomePage';
import { ClinicDetailPage } from './pages/ClinicDetailPage';
import { BookingPage } from './pages/BookingPage';
import { TeamMemberPage } from './pages/TeamMemberPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

export default function App(): JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/clinics/:id" element={<ClinicDetailPage />} />
            <Route path="/clinics/:id/booking" element={<BookingPage />} />
            <Route path="/clinics/:clinicId/team/:index" element={<TeamMemberPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}
