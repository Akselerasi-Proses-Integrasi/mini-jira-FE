import { NavLink, useLocation } from 'react-router-dom';
import { Folder, ListTodo, Settings, HelpCircle } from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Proyek Saya', icon: Folder },
  { to: '/sprints', label: 'Sprint Saya', icon: ListTodo },
];

const bottomItems = [
  { to: '/settings', label: 'Pengaturan', icon: Settings },
  { to: '/help', label: 'Bantuan', icon: HelpCircle },
];

export default function Sidebar() {
  const location = useLocation();
  const isProjectRoute = location.pathname.startsWith('/project/');

  return (
    <aside
      className="sidebar"
      style={{
        width: '230px',
        backgroundColor: '#F3F4F6',
        borderRight: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 0',
        height: '100vh',
        position: 'sticky',
        top: 0,
        flexShrink: 0,
      }}
    >
      <div>
        {/* Logo Section */}
        <NavLink
          to="/dashboard"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '0 24px',
            marginBottom: '36px',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
            }}
          >
            M
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#000000', lineHeight: 1.2 }}>
              Mini Jira
            </div>
            <div style={{ fontSize: '11px', color: '#6B7280', fontWeight: 500 }}>
              Manajemen Proyek
            </div>
          </div>
        </NavLink>

        {/* Top Nav Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.to ||
              (item.to === '/dashboard' && location.pathname === '/') ||
              (item.to === '/dashboard' && isProjectRoute);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#000000' : '#4B5563',
                  backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                  boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={18} color={isActive ? '#000000' : '#6B7280'} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Nav Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#000000' : '#4B5563',
                backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={18} color={isActive ? '#000000' : '#6B7280'} />
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
