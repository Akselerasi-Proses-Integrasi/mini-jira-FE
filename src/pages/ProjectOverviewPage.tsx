import { useState } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import {
  Settings,
  Plus,
  Rocket,
  Code2,
  Layout,
  FileSpreadsheet,
  Link2,
  MessageCircle,
  AlertTriangle,
} from 'lucide-react';
import type { Project, Task, TaskStatus } from '../types';
import { tasks as initialTasks } from '../data/mockData';
import Modal from '../components/ui/Modal';

export default function ProjectOverviewPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const [tasksList, setTasksList] = useState<Task[]>(
    initialTasks.filter((t) => t.projectId === project.id)
  );
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    category: 'DESIGN' as 'DESIGN' | 'FRONTEND' | 'BACKEND' | 'OPS',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    description: '',
  });
  const navigate = useNavigate();

  const columns: { id: TaskStatus; label: string }[] = [
    { id: 'todo', label: 'TO DO' },
    { id: 'in_progress', label: 'IN PROGRESS' },
    { id: 'blocked', label: 'BLOCKED' },
    { id: 'waiting_approval', label: 'WAITING APPROVAL' },
    { id: 'done', label: 'DONE' },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    const created: Task = {
      id: 't' + (tasksList.length + 10),
      sprintId: 's1',
      projectId: project.id,
      code: `TKT-${100 + tasksList.length + 1}`,
      title: newTask.title.trim(),
      description: newTask.description || 'Tugas baru ditambahkan ke papan Kanban.',
      status: 'todo',
      priority: newTask.priority,
      category: newTask.category,
      creatorTeam: 'UI/UX Design',
      assignee: project.members[0]?.user,
      reporter: project.members[0]?.user,
      comments: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setTasksList([...tasksList, created]);
    setShowCreateTask(false);
    setNewTask({ title: '', category: 'DESIGN', priority: 'medium', description: '' });
  };

  const getLinkIcon = (type: string) => {
    switch (type) {
      case 'github':
        return <Code2 size={14} />;
      case 'figma':
        return <Layout size={14} />;
      case 'sheets':
        return <FileSpreadsheet size={14} />;
      default:
        return <Link2 size={14} />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
      case 'high':
        return { label: 'Prioritas Tinggi', bg: '#FEE2E2', color: '#991B1B' };
      case 'medium':
        return { label: 'Prioritas Sedang', bg: '#FEF3C7', color: '#92400E' };
      default:
        return { label: 'Prioritas Rendah', bg: '#E0F2FE', color: '#075985' };
    }
  };

  return (
    <div style={{ padding: '28px clamp(16px, 4vw, 36px)', maxWidth: '1600px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }} className="fade-in">
      {/* Breadcrumbs */}
      <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px', fontWeight: 500 }}>
        <Link to="/dashboard" style={{ color: '#6B7280', textDecoration: 'none' }}>
          Dasbor
        </Link>{' '}
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: '#4B5563' }}>{project.name}</span>{' '}
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: '#000000', fontWeight: 600 }}>Kanban Board</span>
      </div>

      {/* Header Section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ maxWidth: '800px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#000000', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            {project.name}
          </h1>
          <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: 1.5, marginBottom: '16px' }}>
            {project.description}
          </p>

          {/* External Links */}
          {project.externalLinks.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#4B5563', letterSpacing: '0.05em' }}>
                TAUTAN:
              </span>
              {project.externalLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#374151',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D1D5DB',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    textDecoration: 'none',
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
                  {getLinkIcon(link.type)}
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(`/project/${project.id}/settings`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              backgroundColor: '#FFFFFF',
              color: '#374151',
              border: '1px solid #D1D5DB',
              borderRadius: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#000000')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#D1D5DB')}
          >
            <Settings size={15} />
            Pengaturan
          </button>
          {project.status !== 'closed' && (
            <>
              <button
                onClick={() => setShowCreateTask(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  backgroundColor: '#FFFFFF',
                  color: '#374151',
                  border: '1px solid #D1D5DB',
                  borderRadius: '4px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#000000')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#D1D5DB')}
              >
                <Plus size={15} />
                Buat Task
              </button>
              <button
                onClick={() => navigate(`/project/${project.id}/sprints/s1/board`)}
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
                  boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
              >
                <Rocket size={15} />
                Mulai Sprint
              </button>
            </>
          )}
        </div>
      </div>

      {/* Kanban Board Columns Grid */}
      <div
        className="kanban"
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'flex-start',
          overflowX: 'auto',
          paddingBottom: '20px',
        }}
      >
        {columns.map((col) => {
          const colTasks = tasksList.filter((t) => t.status === col.id);

          return (
            <div
              key={col.id}
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: '6px',
                padding: '12px',
                minWidth: '220px',
                flex: '1 1 0',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                maxHeight: 'calc(100vh - 260px)',
                overflowY: 'auto',
              }}
            >
              {/* Column Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '4px 6px',
                  fontWeight: 700,
                  fontSize: '12px',
                  color: '#4B5563',
                  letterSpacing: '0.04em',
                }}
              >
                <span>{col.label}</span>
                <span
                  style={{
                    backgroundColor: '#E5E7EB',
                    color: '#111827',
                    padding: '1px 8px',
                    borderRadius: '10px',
                    fontSize: '11px',
                  }}
                >
                  {colTasks.length}
                </span>
              </div>

              {/* Task Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {colTasks.map((task) => {
                  const badge = getPriorityBadge(task.priority);

                  return (
                    <div
                      key={task.id}
                      onClick={() => navigate(`/project/${project.id}/task/${task.id}`)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E5E7EB',
                        borderRadius: '6px',
                        padding: '14px',
                        cursor: 'pointer',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#000000';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#E5E7EB';
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.03)';
                      }}
                    >
                      {/* Top Badges */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            backgroundColor: '#F3F4F6',
                            color: '#4B5563',
                          }}
                        >
                          {task.category || 'DESIGN'}
                        </span>

                        {task.status === 'in_progress' && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '3px',
                              backgroundColor: '#DBEAFE',
                              color: '#1D4ED8',
                            }}
                          >
                            Dalam Proses
                          </span>
                        )}
                        {task.status === 'blocked' && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '3px',
                              backgroundColor: '#FEE2E2',
                              color: '#991B1B',
                            }}
                          >
                            Blocked
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#111827',
                          marginBottom: '8px',
                          lineHeight: 1.4,
                        }}
                      >
                        {task.title}
                      </h4>

                      {/* Subtext info */}
                      {task.creatorTeam && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>
                            {task.code} &bull; {task.creatorTeam}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 600,
                              padding: '1px 6px',
                              borderRadius: '3px',
                              backgroundColor: badge.bg,
                              color: badge.color,
                            }}
                          >
                            {badge.label}
                          </span>
                        </div>
                      )}

                      {/* Halted Alert Box for Blocked Tasks */}
                      {task.status === 'blocked' && (
                        <div
                          style={{
                            backgroundColor: '#FEF2F2',
                            border: '1px solid #FCA5A5',
                            borderRadius: '4px',
                            padding: '8px 10px',
                            marginBottom: '12px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '6px',
                          }}
                        >
                          <AlertTriangle size={14} color="#DC2626" style={{ flexShrink: 0, marginTop: '1px' }} />
                          <span style={{ fontSize: '11px', color: '#991B1B', fontWeight: 500, lineHeight: 1.3 }}>
                            Halted: {task.haltedReason || 'Menunggu kredensial dari klien.'}
                          </span>
                        </div>
                      )}

                      {/* Card Footer */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingTop: '8px',
                          borderTop: '1px solid #F9FAFB',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6B7280', fontSize: '12px' }}>
                          <MessageCircle size={14} />
                          <span>{task.comments.length}</span>
                        </div>

                        {task.assignee && (
                          <div
                            title={task.assignee.name}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              backgroundColor: '#E5E7EB',
                              color: '#374151',
                              fontSize: '10px',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid #FFFFFF',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                            }}
                          >
                            {task.assignee.avatar}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {colTasks.length === 0 && (
                  <div
                    style={{
                      padding: '24px 12px',
                      textAlign: 'center',
                      color: '#9CA3AF',
                      fontSize: '12px',
                      border: '1px dashed #D1D5DB',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(255,255,255,0.5)',
                    }}
                  >
                    Kosong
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
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCreateTask(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleCreateTask}>
              Simpan Task
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateTask}>
          <div className="form-group">
            <label className="form-label">Judul Task</label>
            <input
              className="form-input"
              placeholder="Contoh: Buat wireframe untuk halaman profil"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Kategori</label>
              <select
                className="form-input"
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value as any })}
              >
                <option value="DESIGN">DESIGN</option>
                <option value="FRONTEND">FRONTEND</option>
                <option value="BACKEND">BACKEND</option>
                <option value="OPS">OPS</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Prioritas</label>
              <select
                className="form-input"
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
              >
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Deskripsi</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Detail tugas..."
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
