import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppContextProvider } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectLayout from './pages/ProjectLayout';
import ProjectOverviewPage from './pages/ProjectOverviewPage';
import ProjectSettingsPage from './pages/ProjectSettingsPage';
import MemberManagementPage from './pages/MemberManagementPage';
import SprintBoardPage from './pages/SprintBoardPage';
import TaskDetailPage from './pages/TaskDetailPage';

import ProfilePage from './pages/ProfilePage';
import HelpPage from './pages/HelpPage';

export default function App() {
  return (
    <AppContextProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth Routes (no layout) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Main App Routes (with sidebar + topbar layout) */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Placeholder pages for sidebar links */}
            <Route
              path="/sprints"
              element={
                <div className="page-container fade-in">
                  <div className="page-header">
                    <div className="page-header__info">
                      <h2>Sprint Saya</h2>
                      <p>Daftar semua sprint yang sedang Anda ikuti.</p>
                    </div>
                  </div>
                  <div className="empty-state">
                    <h3 className="empty-state__title">Pilih proyek terlebih dahulu</h3>
                    <p className="empty-state__text">
                      Buka salah satu proyek dari Dashboard untuk melihat sprint.
                    </p>
                  </div>
                </div>
              }
            />
            <Route
              path="/settings"
              element={
                <div className="page-container fade-in">
                  <div className="page-header">
                    <div className="page-header__info">
                      <h2>Pengaturan</h2>
                      <p>Halaman pengaturan aplikasi.</p>
                    </div>
                  </div>
                </div>
              }
            />
            <Route
              path="/help"
              element={<HelpPage />}
            />

            {/* Project Routes (nested) */}
            <Route path="/project/:projectId" element={<ProjectLayout />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<ProjectOverviewPage />} />

              <Route path="sprints/:sprintId/board" element={<SprintBoardPage />} />
              <Route path="task/:taskId" element={<TaskDetailPage />} />
              <Route path="members" element={<MemberManagementPage />} />
              <Route path="settings" element={<ProjectSettingsPage />} />

            </Route>
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AppContextProvider>
  );
}
