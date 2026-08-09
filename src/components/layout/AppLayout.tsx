import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export interface AppLayoutContext {
  activeTab: 'workspace' | 'archive';
  setActiveTab: (tab: 'workspace' | 'archive') => void;
}

export default function AppLayout() {
  const [activeTab, setActiveTab] = useState<'workspace' | 'archive'>('workspace');
  const location = useLocation();
  const navigate = useNavigate();

  const handleTabChange = (tab: 'workspace' | 'archive') => {
    setActiveTab(tab);
    if (!location.pathname.startsWith('/dashboard')) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <TopBar activeTab={activeTab} onTabChange={handleTabChange} showTabs={true} />
      <main className="main-content">
        <Outlet context={{ activeTab, setActiveTab }} />
      </main>
    </div>
  );
}
