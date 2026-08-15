import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppContextProvider, useAppContext } from './context/AppContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MySprintsPage from './pages/MySprintsPage';
import ProjectLayout from './pages/ProjectLayout';
import ProjectOverviewPage from './pages/ProjectOverviewPage';
import ProjectSettingsPage from './pages/ProjectSettingsPage';
import MemberManagementPage from './pages/MemberManagementPage';
import SprintBoardPage from './pages/SprintBoardPage';
import TaskDetailPage from './pages/TaskDetailPage';
import ProfilePage from './pages/ProfilePage';
import HelpPage from './pages/HelpPage';

// ── Route Guard (FR-URM-04 / FR-URM-06) ───────────────────────────────────
// Redirects unauthenticated users to /login
function AuthGuard() {
  const { isAuthenticated } = useAppContext();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <AppContextProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth Routes (no layout, no guard) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes — require authentication */}
          <Route element={<AuthGuard />}>
            {/* Main App Routes (with sidebar + topbar layout) */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/archive" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/help" element={<HelpPage />} />

              {/* Project Routes (nested) */}
              <Route path="/project/:projectId" element={<ProjectLayout />}>
                <Route index element={<Navigate to="overview" replace />} />
                <Route path="overview" element={<ProjectOverviewPage />} />
                <Route path="sprints/:sprintId/board" element={<SprintBoardPage />} />
                <Route path="task/:taskId" element={<TaskDetailPage />} />
                <Route path="members" element={<MemberManagementPage />} />
                <Route path="settings" element={<ProjectSettingsPage />} />
              </Route>

              {/* Unmatched inside authenticated app */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>

          {/* Catch-all redirect for unauthenticated */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppContextProvider>
  );
}
