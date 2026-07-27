import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus } from 'lucide-react';
import { projects } from '../data/mockData';
import Modal from '../components/ui/Modal';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'workspace' | 'archive'>('workspace');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const navigate = useNavigate();

  // New project form state
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    hasTeamLeader: false,
    approvalMode: 'default' as 'default' | 'restricted',
  });

  const filteredProjects = projects.filter((p) =>
    activeTab === 'workspace' ? p.status === 'active' : p.status === 'closed'
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    setShowCreateModal(false);
    setNewProject({ name: '', description: '', startDate: '', endDate: '', hasTeamLeader: false, approvalMode: 'default' });
    // Navigate to first project as demo
    navigate('/project/p1/overview');
  };

  const handleJoinProject = (e: React.FormEvent) => {
    e.preventDefault();
    setShowJoinModal(false);
    setJoinCode('');
    navigate('/project/p1/overview');
  };

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header__info">
          <h2>Dasbor Proyek</h2>
          <p>Tinjauan umum semua proyek Anda yang sedang berjalan.</p>
        </div>
        <div className="page-header__actions">
          <button className="btn btn--accent" onClick={() => setShowJoinModal(true)}>
            <Plus size={16} />
            Gabung Proyek
          </button>
          <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
            Buat Proyek Baru
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tabs__tab ${activeTab === 'workspace' ? 'tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('workspace')}
        >
          RuangKerja
        </button>
        <button
          className={`tabs__tab ${activeTab === 'archive' ? 'tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('archive')}
        >
          Arsip
        </button>
      </div>

      {/* Project Cards Grid */}
      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="card card--clickable"
            onClick={() => navigate(`/project/${project.id}/overview`)}
          >
            <div className="card__header">
              <span className="card__code">{project.code}</span>
              <span className={`badge ${project.status === 'active' ? 'badge--active' : 'badge--closed'}`}>
                {project.status === 'active' ? 'Aktif' : 'Tutup'}
              </span>
            </div>
            <h3 className="card__title">{project.name}</h3>
            <p className="card__description">{project.description}</p>
            <div className="card__footer">
              <Users size={14} />
              <span>{project.members.length} Anggota</span>
            </div>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state__icon">
              <Users size={64} />
            </div>
            <h3 className="empty-state__title">
              {activeTab === 'workspace' ? 'Belum ada proyek aktif' : 'Belum ada proyek diarsipkan'}
            </h3>
            <p className="empty-state__text">
              {activeTab === 'workspace'
                ? 'Buat proyek baru atau gabung ke proyek yang sudah ada untuk mulai bekerja.'
                : 'Proyek yang ditutup akan muncul di sini.'}
            </p>
            {activeTab === 'workspace' && (
              <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
                Buat Proyek Baru
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Buat Proyek Baru"
        size="lg"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCreateModal(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleCreateProject}>
              Buat Proyek
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateProject}>
          <div className="form-group">
            <label className="form-label">Nama Proyek</label>
            <input
              className="form-input"
              placeholder="Contoh: Redesain Aplikasi Mobile"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Deskripsi</label>
            <textarea
              className="form-input"
              placeholder="Jelaskan tujuan dan ruang lingkup proyek..."
              rows={3}
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Tanggal Mulai</label>
              <input
                type="date"
                className="form-input"
                value={newProject.startDate}
                onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Selesai</label>
              <input
                type="date"
                className="form-input"
                value={newProject.endDate}
                onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-5)',
              marginTop: 'var(--space-2)',
            }}
          >
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
              Konfigurasi Proyek
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div
                className={`form-toggle ${newProject.hasTeamLeader ? 'form-toggle--active' : ''}`}
                onClick={() => setNewProject({ ...newProject, hasTeamLeader: !newProject.hasTeamLeader })}
              >
                <div className="form-toggle__switch" />
                <div>
                  <div className="form-toggle__label">Aktifkan Team Leader</div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                    Menetapkan anggota dengan peran Team Leader
                  </div>
                </div>
              </div>

              <div>
                <label className="form-label">Mode Approval</label>
                <select
                  className="form-input form-select"
                  value={newProject.approvalMode}
                  onChange={(e) =>
                    setNewProject({ ...newProject, approvalMode: e.target.value as 'default' | 'restricted' })
                  }
                >
                  <option value="default">Default — Member dapat approve sendiri</option>
                  <option value="restricted">Restricted — Hanya Owner/Team Leader yang approve</option>
                </select>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Join Project Modal */}
      <Modal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        title="Gabung Proyek"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowJoinModal(false)}>
              Batal
            </button>
            <button className="btn btn--accent" onClick={handleJoinProject} disabled={!joinCode.trim()}>
              Gabung
            </button>
          </>
        }
      >
        <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-6)' }}>
            Masukkan kode proyek untuk bergabung sebagai member.
          </p>
          <div className="form-group" style={{ maxWidth: 300, margin: '0 auto' }}>
            <input
              className="form-input"
              placeholder="Masukkan kode proyek"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              style={{
                textAlign: 'center',
                fontSize: 'var(--font-size-xl)',
                fontWeight: 700,
                fontFamily: "'SF Mono', 'Fira Code', monospace",
                letterSpacing: '0.1em',
              }}
            />
          </div>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-4)' }}>
            Kode proyek diberikan oleh Project Owner atau Team Leader
          </p>
        </div>
      </Modal>
    </div>
  );
}
