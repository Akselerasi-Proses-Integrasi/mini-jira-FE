import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useState } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import type { Project, TaskStatus } from '../types';
import { sprints, tasks as allTasks } from '../data/mockData';
import { taskStatusLabels } from '../types';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';

const columnConfig: { status: TaskStatus; color: string }[] = [
  { status: 'todo', color: 'var(--color-status-todo)' },
  { status: 'in_progress', color: 'var(--color-status-in-progress)' },
  { status: 'blocked', color: 'var(--color-status-blocked)' },
  { status: 'waiting_approval', color: 'var(--color-status-waiting)' },
  { status: 'done', color: 'var(--color-status-done)' },
];

const priorityLabels: Record<string, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
  critical: 'Kritis',
};

export default function SprintBoardPage() {
  const { projectId, sprintId } = useParams();
  const { project } = useOutletContext<{ project: Project }>();
  const navigate = useNavigate();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' });

  const sprint = sprints.find((s) => s.id === sprintId);
  const sprintTasks = allTasks.filter((t) => t.sprintId === sprintId);

  if (!sprint) {
    return (
      <div className="empty-state">
        <h3 className="empty-state__title">Sprint tidak ditemukan</h3>
        <button className="btn btn--primary" onClick={() => navigate(`/project/${projectId}/sprints`)}>
          Kembali ke Sprint
        </button>
      </div>
    );
  }

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    setShowCreateTask(false);
    setNewTask({ title: '', description: '', priority: 'medium' });
    alert('Task berhasil dibuat!');
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => navigate(`/project/${projectId}/sprints`)}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>{sprint.name}</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
              {new Date(sprint.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
              {' — '}
              {new Date(sprint.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              {' · '}
              {sprintTasks.length} task
            </p>
          </div>
        </div>
        {project.status === 'active' && (
          <button className="btn btn--primary" onClick={() => setShowCreateTask(true)}>
            <Plus size={16} />
            Buat Task
          </button>
        )}
      </div>

      {/* Kanban Board */}
      <div className="kanban">
        {columnConfig.map(({ status, color }) => {
          const columnTasks = sprintTasks.filter((t) => t.status === status);
          return (
            <div key={status} className="kanban__column">
              <div className="kanban__column-header">
                <div className="kanban__column-title">
                  <span className="kanban__column-dot" style={{ background: color }} />
                  {taskStatusLabels[status]}
                </div>
                <span className="kanban__column-count">{columnTasks.length}</span>
              </div>
              <div className="kanban__column-body">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className="kanban__card"
                    onClick={() => navigate(`/project/${projectId}/task/${task.id}`)}
                  >
                    <div className="kanban__card-code">{task.code}</div>
                    <div className="kanban__card-title">{task.title}</div>
                    <div className="kanban__card-footer">
                      <span className={`badge badge--priority-${task.priority}`} style={{ fontSize: '10px' }}>
                        {priorityLabels[task.priority]}
                      </span>
                      {task.assignee && <Avatar name={task.assignee.name} size="sm" />}
                    </div>
                  </div>
                ))}
                {columnTasks.length === 0 && (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 'var(--space-8) var(--space-4)',
                      color: 'var(--color-text-muted)',
                      fontSize: 'var(--font-size-xs)',
                    }}
                  >
                    Tidak ada task
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        title="Buat Task Baru"
        size="lg"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCreateTask(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleCreateTask}>
              Buat Task
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateTask}>
          <div className="form-group">
            <label className="form-label">Judul Task</label>
            <input
              className="form-input"
              placeholder="Contoh: Implementasi halaman login"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Deskripsi</label>
            <textarea
              className="form-input"
              placeholder="Jelaskan detail task ini..."
              rows={3}
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Prioritas</label>
              <select
                className="form-input form-select"
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Assignee (opsional)</label>
              <select className="form-input form-select">
                <option value="">Unassigned</option>
                {project.members.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
