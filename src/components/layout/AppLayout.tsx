import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  return (
    <div className={`app-layout ${!isSidebarOpen ? 'app-layout--sidebar-closed' : ''}`}>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}
      
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
      <TopBar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
