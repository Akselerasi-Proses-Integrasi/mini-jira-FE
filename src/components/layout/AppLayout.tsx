import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface AppLayoutProps {
  showTabs?: boolean;
}

export default function AppLayout({ showTabs = true }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <Sidebar />
      <TopBar showTabs={showTabs} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
