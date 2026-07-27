import { useOutletContext, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Plus, Calendar, Target, ChevronRight } from 'lucide-react';
import type { Project } from '../types';
import { sprints } from '../data/mockData';
import Modal from '../components/ui/Modal';

export default function SprintListPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSprint, setNewSprint] = useState({ name: '', goal: '', startDate: '', endDate: '' });

  const projectSprints = sprints.filter((s) => s.projectId === project.id);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="badge badge--active">Aktif</span>;
      case 'planning':
        return <span className="badge badge--waiting">Perencanaan</span>;
      case 'completed':
        return <span className="badge badge--done">Selesai</span>;
      default:
        return null;
    }
  };

  const getProgress = (sprint: (typeof projectSprints)[0]) => {
    if (sprint.tasks.length === 0) return 0;
    return Math.round((sprint.tasks.filter((t) => t.status === 'done').length / sprint.tasks.length) * 100);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setShowCreateModal(false);
    setNewSprint({ name: '', goal: '', startDate: '', endDate: '' });
    alert('Sprint berhasil dibuat!');
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>Daftar Sprint</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            {projectSprints.length} sprint dalam proyek ini
          </p>
        </div>
        {project.status === 'active' && (
          <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Buat Sprint
          </button>
        )}
      </div>

      {/* Sprint Cards */}
      <div className="sprint-list">
        {projectSprints.map((sprint) => {
          const progress = getProgress(sprint);
          const todoCount = sprint.tasks.filter((t) => t.status === 'todo').length;
          const inProgressCount = sprint.tasks.filter((t) => t.status === 'in_progress').length;
          const doneCount = sprint.tasks.filter((t) => t.status === 'done').length;

          return (
            <div
              key={sprint.id}
              className="sprint-card"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/project/${project.id}/sprints/${sprint.id}/board`)}
            >
              <div className="sprint-card__header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <h3 className="sprint-card__title">{sprint.name}</h3>
                    {getStatusBadge(sprint.status)}
                  </div>
                  <div className="sprint-card__date">
                    <Calendar size={12} style={{ marginRight: 4, verticalAlign: -1 }} />
                    {new Date(sprint.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    {' — '}
                    {new Date(sprint.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <ChevronRight size={20} color="var(--color-text-muted)" />
              </div>

              <div className="sprint-card__body">
                {sprint.goal && (
                  <div className="sprint-card__goal">
                    <Target size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                    {sprint.goal}
                  </div>
                )}

                <div className="sprint-card__stats">
                  <div className="sprint-card__stat">
                    <div className="sprint-card__stat-value">{sprint.tasks.length}</div>
                    <div className="sprint-card__stat-label">Total Task</div>
                  </div>
                  <div className="sprint-card__stat">
                    <div className="sprint-card__stat-value" style={{ color: 'var(--color-status-todo)' }}>
                      {todoCount}
                    </div>
                    <div className="sprint-card__stat-label">To Do</div>
                  </div>
                  <div className="sprint-card__stat">
                    <div className="sprint-card__stat-value" style={{ color: 'var(--color-status-in-progress)' }}>
                      {inProgressCount}
                    </div>
                    <div className="sprint-card__stat-label">In Progress</div>
                  </div>
                  <div className="sprint-card__stat">
                    <div className="sprint-card__stat-value" style={{ color: 'var(--color-status-done)' }}>
                      {doneCount}
                    </div>
                    <div className="sprint-card__stat-label">Done</div>
                  </div>
                </div>

                {sprint.tasks.length > 0 && (
                  <div className="sprint-card__progress">
                    <div className="flex-between" style={{ marginBottom: 'var(--space-1)' }}>
                      <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>Progres</span>
                      <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 600 }}>{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {projectSprints.length === 0 && (
          <div className="empty-state">
            <h3 className="empty-state__title">Belum ada sprint</h3>
            <p className="empty-state__text">Buat sprint pertama untuk mulai mengelola task.</p>
            <button className="btn btn--primary" onClick={() => setShowCreateModal(true)}>
              <Plus size={16} />
              Buat Sprint
            </button>
          </div>
        )}
      </div>

      {/* Create Sprint Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Buat Sprint Baru"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCreateModal(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleCreate}>
              Buat Sprint
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Nama Sprint</label>
            <input
              className="form-input"
              placeholder="Contoh: Sprint 1 — Foundation"
              value={newSprint.name}
              onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Sprint Goal (opsional)</label>
            <textarea
              className="form-input"
              placeholder="Tujuan utama sprint ini..."
              rows={2}
              value={newSprint.goal}
              onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Tanggal Mulai</label>
              <input
                type="date"
                className="form-input"
                value={newSprint.startDate}
                onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Selesai</label>
              <input
                type="date"
                className="form-input"
                value={newSprint.endDate}
                onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
