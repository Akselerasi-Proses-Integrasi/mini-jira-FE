import { NavLink, useLocation } from 'react-router-dom';
import {
  FolderOpen,
  Timer,
  Settings,
  HelpCircle,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Proyek Saya', icon: FolderOpen },
  { to: '/sprints', label: 'Sprint Saya', icon: Timer },
];

const bottomItems = [
  { to: '/settings', label: 'Pengaturan', icon: Settings },
  { to: '/help', label: 'Bantuan', icon: HelpCircle },
];

export default function Sidebar() {
  const location = useLocation();

  const isProjectRoute = location.pathname.startsWith('/project/');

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
              className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            >
              <Icon />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar__footer">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <Icon />
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
