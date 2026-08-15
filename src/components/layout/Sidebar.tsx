import { NavLink, useLocation } from 'react-router-dom';
import { Folder, Archive, HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Proyek Saya', icon: Folder },
  { to: '/archive', label: 'Arsip', icon: Archive },
];

const bottomItems = [
  { to: '/help', label: 'Bantuan', icon: HelpCircle },
];

function NavItem({
  to,
  label,
  icon: Icon,
  isActive,
  isSidebarOpen,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  isActive: boolean;
  isSidebarOpen: boolean;
}) {
  return (
    <NavLink
      to={to}
      className={`sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
      title={!isSidebarOpen ? label : undefined}
    >
      <Icon size={20} />
      {isSidebarOpen && <span className="sidebar__link-text">{label}</span>}
    </NavLink>
  );
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const isProjectRoute = location.pathname.startsWith('/project/');

  const isNavActive = (to: string) =>
    location.pathname === to ||
    (to === '/dashboard' && location.pathname === '/') ||
    (to === '/dashboard' && isProjectRoute);

  return (
    <aside className={`sidebar ${!isOpen ? 'sidebar--closed' : ''}`}>
      {/* Floating Toggle Button */}
      <button 
        onClick={onToggle} 
        style={{
          position: 'absolute',
          top: '32px',
          right: '-14px',
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: 'var(--color-text-secondary)',
          boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
          zIndex: 10,
          transition: 'transform 0.2s ease, background 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-surface-hover)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-surface)'}
        title={isOpen ? 'Tutup sidebar' : 'Buka sidebar'}
      >
        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      <div className="sidebar__header" style={{ display: 'flex', alignItems: 'center' }}>
        <NavLink to="/dashboard" className="sidebar__logo" style={{ flex: 1, padding: isOpen ? '24px 20px' : '24px 0', justifyContent: isOpen ? 'flex-start' : 'center', borderBottom: 'none' }}>
          <div className="sidebar__logo-icon">M</div>
          {isOpen && (
            <div className="sidebar__logo-text">
              <h1>Mini Jira</h1>
              <p>Manajemen Proyek</p>
            </div>
          )}
        </NavLink>
      </div>
      <div style={{ borderBottom: '1px solid var(--sidebar-border)', width: '100%' }}></div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            isActive={isNavActive(item.to)}
            isSidebarOpen={isOpen}
          />
        ))}
      </nav>

      <div className="sidebar__footer">
        {bottomItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            isActive={location.pathname === item.to}
            isSidebarOpen={isOpen}
          />
        ))}
      </div>
    </aside>
  );
}
