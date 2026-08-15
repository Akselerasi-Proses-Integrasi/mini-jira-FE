import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  GitBranch,
  KeyRound,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Project } from '../types';
import CreateProjectModal from '../components/ui/CreateProjectModal';
import JoinProjectModal from '../components/ui/JoinProjectModal';

export default function DashboardPage() {
  const location = useLocation();
  const isArchive = location.pathname === '/archive';
  const { projects, setProjects, sprints, tasks, currentUser } = useAppContext();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const navigate = useNavigate();

  const filteredProjects = projects.filter((p) =>
    !isArchive ? p.status === 'active' : p.status === 'closed'
  );

  const handleCreateProject = (newProjectData: {
    name: string;
    code: string;
    approvalMode: 'default' | 'restricted';
    description: string;
    startDate: string;
    endDate: string;
    hasTeamLeader: boolean;
  }) => {
    const created: Project = {
      id: 'p' + (projects.length + 1),
      code: newProjectData.code,
      name: newProjectData.name,
      description: newProjectData.description || 'Proyek baru ditambahkan ke workspace.',
      status: 'active',
      approvalMode: newProjectData.approvalMode,
      hasTeamLeader: newProjectData.hasTeamLeader,
      startDate: newProjectData.startDate || '2026-10-27',
      endDate: newProjectData.endDate || '2026-12-31',
      members: [{
        user: currentUser,
        role: 'owner',
        joinedAt: new Date().toISOString().split('T')[0],
      }],
      externalLinks: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setProjects([created, ...projects]);
    navigate(`/project/${created.id}/overview`);
  };

  const handleJoinProject = (code: string) => {
    const found = projects.find((p) => p.code.toLowerCase() === code.toLowerCase());
    if (found) {
      navigate(`/project/${found.id}/overview`);
    } else {
      alert(`Berhasil bergabung dengan proyek ber-kode: ${code}`);
      navigate('/project/p1/overview');
    }
    setShowJoinModal(false);
  };

  return (
    <div className="page-container page-container--wide system-page fade-in">
      <div className="page-header">
        <div className="page-header__info">
          <h2>{isArchive ? 'Arsip Proyek' : 'Ruang Kerja Proyek'}</h2>
          <p>
            {isArchive
              ? 'Daftar proyek yang telah ditutup atau diarsipkan.'
              : 'Daftar proyek yang sedang berjalan dan dikelola oleh tim Anda.'}
          </p>
        </div>
        <div className="page-header__actions">
          <button className="btn btn--primary" onClick={() => setShowJoinModal(true)}>
            <KeyRound size={16} />
            Gabung Proyek
          </button>
          <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Buat Proyek Baru
          </button>
        </div>
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => {
          const projectSprints = sprints.filter((sprint) => sprint.projectId === project.id);
          const projectTasks   = tasks.filter((task) => task.projectId === project.id);
          const doneTasks      = projectTasks.filter((task) => task.status === 'done').length;
          const progress       = projectTasks.length > 0 ? Math.round((doneTasks / projectTasks.length) * 100) : 0;
          const isActive       = project.status === 'active';

          return (
            <div
              key={project.id}
              onClick={() => navigate(`/project/${project.id}/overview`)}
              style={{
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: 14,
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.11)';
                e.currentTarget.style.borderColor = '#d1d5db';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }}
            >
              {/* Top accent strip */}
              <div style={{
                height: 4,
                background: isActive ? '#111827' : '#e5e7eb',
              }} />

              <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Header: code + status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 700, letterSpacing: '0.05em',
                    color: '#6b7280', fontFamily: 'monospace',
                    background: '#f9fafb', border: '1px solid #e5e7eb',
                    padding: '3px 8px', borderRadius: 6,
                  }}>
                    {project.code}
                  </span>
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    padding: '3px 10px', borderRadius: 999,
                    background: isActive ? '#dcfce7' : '#f3f4f6',
                    color: isActive ? '#16a34a' : '#6b7280',
                    border: `1px solid ${isActive ? '#86efac' : '#e5e7eb'}`,
                  }}>
                    {isActive ? '● Active' : '○ Closed'}
                  </span>
                </div>

                {/* Title */}
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 6, lineHeight: 1.35 }}>
                  {project.name}
                </h3>

                {/* Description */}
                <p style={{
                  fontSize: 13, color: '#6b7280', lineHeight: 1.5, flex: 1,
                  marginBottom: 16,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}>
                  {project.description}
                </p>

                {/* Progress bar */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#9ca3af', marginBottom: 5 }}>
                    <span>Task selesai</span>
                    <span style={{ fontWeight: 700, color: '#374151' }}>{doneTasks}/{projectTasks.length} ({progress}%)</span>
                  </div>
                  <div style={{ height: 5, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${progress}%`,
                      background: isActive ? '#111827' : '#d1d5db',
                      borderRadius: 99,
                      transition: 'width 0.4s ease',
                    }} />
                  </div>
                </div>

                {/* Stats row */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
                  {[
                    { icon: Users,        val: `${project.members.length} Member` },
                    { icon: GitBranch,    val: `${projectSprints.length} Sprint` },
                    { icon: CheckCircle2, val: `${doneTasks}/${projectTasks.length}` },
                  ].map(({ icon: Icon, val }) => (
                    <span key={val} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      fontSize: 12, color: '#6b7280', fontWeight: 500,
                      background: '#f9fafb', border: '1px solid #f3f4f6',
                      padding: '4px 9px', borderRadius: 8,
                    }}>
                      <Icon size={12} /> {val}
                    </span>
                  ))}
                </div>

                {/* Bottom badges */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: '3px 9px', borderRadius: 6,
                    background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb',
                  }}>
                    {project.approvalMode === 'restricted' ? 'Restricted Approval' : 'Default Approval'}
                  </span>
                  <span style={{
                    fontSize: 10, fontWeight: 600, padding: '3px 9px', borderRadius: 6,
                    background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb',
                  }}>
                    {project.hasTeamLeader ? 'Team Leader Aktif' : 'Owner & Member'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <h3 className="empty-state__title">
              {!isArchive ? 'Belum ada proyek aktif' : 'Belum ada proyek diarsipkan'}
            </h3>
            <p className="empty-state__text">
              {!isArchive
                ? 'Buat proyek baru atau gabung ke proyek yang sudah ada untuk mulai mengelola tugas dan sprint.'
                : 'Proyek yang telah ditutup (closed) akan ditampilkan pada halaman arsip ini.'}
            </p>
            {!isArchive && (
              <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
                <Settings size={16} />
                Buat Proyek Baru
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateProject}
      />
      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinProject}
      />
    </div>
  );
}
