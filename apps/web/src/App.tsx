import { BrowserRouter, Route, Routes } from 'react-router';

import { HomePage } from './pages/home/HomePage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { PhotoCropPage } from './pages/profile/photo-crop';
import { LoginPage } from './pages/login/LoginPage';
import { SplashPage } from './pages/splash/SplashPage';
import { TabLayout } from './shared/ui/tab-layout';
import { Toast } from './shared/ui/toast';

export function App() {
  return (
    <BrowserRouter>
      <div className="relative mx-auto h-dvh max-w-100.5 transform-gpu overflow-hidden">
        <div className="h-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<SplashPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route element={<TabLayout />}>
              <Route path="/home" element={<HomePage />} />
            </Route>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
          </Routes>
        </div>
        <Toast />
      </div>
    </BrowserRouter>
  );
}
