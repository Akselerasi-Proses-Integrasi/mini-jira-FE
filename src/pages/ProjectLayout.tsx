import { useParams, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListTodo, Users, Settings, ExternalLink, Copy, Check } from 'lucide-react';
import { projects } from '../data/mockData';
import { useState } from 'react';

export default function ProjectLayout() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <div className="empty-state">
        <h3 className="empty-state__title">Proyek tidak ditemukan</h3>
        <p className="empty-state__text">Proyek yang Anda cari tidak tersedia.</p>
        <button className="btn btn--primary" onClick={() => navigate('/dashboard')}>
          Kembali ke Dasbor
        </button>
      </div>
    );
  }

  const subnavItems = [
    { to: `/project/${projectId}/overview`, label: 'Overview', icon: LayoutDashboard },
    { to: `/project/${projectId}/sprints`, label: 'Sprint', icon: ListTodo },
    { to: `/project/${projectId}/members`, label: 'Anggota', icon: Users },
    { to: `/project/${projectId}/settings`, label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="fade-in">
      {/* Project Title Bar */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-1)' }}>
          <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700 }}>{project.name}</h2>
          <span className={`badge ${project.status === 'active' ? 'badge--active' : 'badge--closed'}`}>
            {project.status === 'active' ? 'Aktif' : 'Tutup'}
          </span>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          {project.code} · {project.description}
        </p>
      </div>

      {/* Sub Navigation */}
      <nav className="project-subnav">
        {subnavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`project-subnav__link ${isActive ? 'project-subnav__link--active' : ''}`}
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Page Content */}
      <Outlet context={{ project }} />
    </div>
  );
}
