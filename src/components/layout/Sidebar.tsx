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

function NavItem({
  to,
  label,
  icon: Icon,
  isActive,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  isActive: boolean;
}) {
  return (
    <NavLink
      to={to}
      className={`sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
    >
      <Icon size={20} />
      {label}
    </NavLink>
  );
}

export default function Sidebar() {
  const location = useLocation();
  const isProjectRoute = location.pathname.startsWith('/project/');

  const isNavActive = (to: string) =>
    location.pathname === to ||
    (to === '/dashboard' && location.pathname === '/') ||
    (to === '/dashboard' && isProjectRoute);

  return (
    <aside className="sidebar">
      <NavLink to="/dashboard" className="sidebar__logo">
        <div className="sidebar__logo-icon">M</div>
        <div className="sidebar__logo-text">
          <h1>Mini Jira</h1>
          <p>Manajemen Proyek</p>
        </div>
      </NavLink>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            isActive={isNavActive(item.to)}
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
          />
        ))}
      </div>
    </aside>
  );
}
