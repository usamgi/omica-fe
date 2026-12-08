import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { HomePage } from './pages/home/HomePage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { TabLayout } from './shared/ui/tab-layout';
import { Toast } from './shared/ui/toast';

export function App() {
  return (
    <BrowserRouter>
      <div className="relative mx-auto h-dvh max-w-100.5 transform-gpu overflow-hidden">
        <div className="h-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route element={<TabLayout />}>
              <Route path="/home" element={<HomePage />} />
            </Route>
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </div>
        <Toast />
      </div>
    </BrowserRouter>
  );
}
