import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Users, Plus } from 'lucide-react';
import { projects as initialProjects } from '../data/mockData';
import type { Project } from '../types';
import CreateProjectModal from '../components/ui/CreateProjectModal';
import JoinProjectModal from '../components/ui/JoinProjectModal';

export default function DashboardPage() {
  const context = useOutletContext<{ activeTab?: 'workspace' | 'archive' }>();
  const activeTab = context?.activeTab || 'workspace';
  const [projectsList, setProjectsList] = useState<Project[]>(initialProjects);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const navigate = useNavigate();

  const filteredProjects = projectsList.filter((p) =>
    activeTab === 'workspace' ? p.status === 'active' : p.status === 'closed'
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
      id: 'p' + (projectsList.length + 1),
      code: newProjectData.code,
      name: newProjectData.name,
      description: newProjectData.description || 'Proyek baru ditambahkan ke workspace.',
      status: 'active',
      approvalMode: newProjectData.approvalMode,
      hasTeamLeader: newProjectData.hasTeamLeader,
      startDate: newProjectData.startDate || '2026-10-27',
      endDate: newProjectData.endDate || '2026-12-31',
      members: [],
      externalLinks: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setProjectsList([created, ...projectsList]);
    navigate(`/project/${created.id}/overview`);
  };

  const handleJoinProject = (code: string) => {
    const found = projectsList.find((p) => p.code.toLowerCase() === code.toLowerCase());
    if (found) {
      navigate(`/project/${found.id}/overview`);
    } else {
      alert(`Berhasil bergabung dengan proyek ber-kode: ${code}`);
      navigate('/project/p1/overview');
    }
    setShowJoinModal(false);
  };

  return (
    <div style={{ padding: '36px clamp(16px, 4vw, 40px)', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }} className="fade-in">
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#000000', marginBottom: '6px', letterSpacing: '-0.02em' }}>
            Dasbor Proyek
          </h2>
          <p style={{ fontSize: '14px', color: '#6B7280' }}>
            Tinjauan umum semua proyek Anda yang sedang berjalan.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowJoinModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              backgroundColor: '#FFFFFF',
              color: '#000000',
              border: '1px solid #D1D5DB',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#000000';
              e.currentTarget.style.backgroundColor = '#F9FAFB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#D1D5DB';
              e.currentTarget.style.backgroundColor = '#FFFFFF';
            }}
          >
            <Plus size={16} />
            Gabung Proyek
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Buat Proyek Baru
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '24px',
        }}
      >
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            onClick={() => navigate(`/project/${project.id}/overview`)}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              padding: '24px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '180px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#000000';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E5E7EB';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.02)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span
                  style={{
                    fontFamily: "'SF Mono', 'Fira Code', monospace",
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#6B7280',
                    backgroundColor: '#F3F4F6',
                    padding: '3px 8px',
                    borderRadius: '4px',
                  }}
                >
                  {project.code}
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '12px',
                    backgroundColor: project.status === 'active' ? '#DCFCE7' : '#E5E7EB',
                    color: project.status === 'active' ? '#166534' : '#374151',
                    letterSpacing: '0.03em',
                  }}
                >
                  {project.status === 'active' ? 'Aktif' : 'Tutup'}
                </span>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#000000', marginBottom: '10px', lineHeight: 1.3 }}>
                {project.name}
              </h3>
              <p
                style={{
                  fontSize: '13px',
                  color: '#6B7280',
                  lineHeight: 1.5,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  margin: 0,
                }}
              >
                {project.description}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid #F3F4F6',
                color: '#6B7280',
                fontSize: '12px',
                fontWeight: 500,
              }}
            >
              <Users size={15} color="#6B7280" />
              <span>{project.members.length || 5} Anggota</span>
            </div>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div
            style={{
              gridColumn: '1 / -1',
              backgroundColor: '#FFFFFF',
              border: '1px dashed #D1D5DB',
              borderRadius: '6px',
              padding: '64px 20px',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#9CA3AF', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <Users size={48} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
              {activeTab === 'workspace' ? 'Belum ada proyek aktif' : 'Belum ada proyek diarsipkan'}
            </h3>
            <p style={{ fontSize: '13px', color: '#6B7280', maxWidth: '400px', margin: '0 auto 24px' }}>
              {activeTab === 'workspace'
                ? 'Buat proyek baru atau gabung ke proyek yang sudah ada untuk mulai mengelola tugas dan sprint.'
                : 'Proyek yang telah ditutup (closed) akan ditampilkan pada tab arsip ini.'}
            </p>
            {activeTab === 'workspace' && (
              <button
                onClick={() => setShowCreateModal(true)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#000000',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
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
