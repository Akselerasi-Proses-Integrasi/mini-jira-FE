import { useState } from 'react';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  Square,
  Link as LinkIcon,
  FileText,
  File,
  Download,
  Send,
  Settings,
  Plus,
} from 'lucide-react';
import type { Project, Sprint, Task, Comment } from '../types';
import { useAppContext } from '../context/AppContext';
import Modal from '../components/ui/Modal';

const PRIORITY_LABEL: Record<string, string> = {
  low: 'Prioritas Rendah',
  medium: 'Prioritas Sedang',
  high: 'Prioritas Tinggi',
  critical: 'Kritis',
};

const PRIORITY_STYLE: Record<string, React.CSSProperties> = {
  low:      { backgroundColor: '#F3F4F6', color: '#6B7280' },
  medium:   { backgroundColor: '#FEF3C7', color: '#92400E' },
  high:     { backgroundColor: '#FEE2E2', color: '#991B1B' },
  critical: { backgroundColor: '#EDE9FE', color: '#5B21B6' },
};

export default function SprintBoardPage() {
  const { projectId, sprintId } = useParams();
  const { project } = useOutletContext<{ project: Project }>();
  const navigate = useNavigate();

  const { sprints: allSprints, tasks: allTasks, setTasks, currentUser } = useAppContext();

  const sprint = allSprints.find((s) => s.id === sprintId) ?? allSprints[0];
  const sprintTasks = allTasks.filter((t) => t.sprintId === sprint?.id);

  // ── Discussion state ─────────────────────────────────────────────────────
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 'dc1',
      taskId: 'sprint-chat',
      author: { id: 'u5', name: 'Sarah Lee', email: 'sarah@minijira.com', avatar: 'SL' },
      content: 'Mockup untuk sidebar sudah saya update di lampiran. Tolong direview ya sebelum diimplementasi.',
      createdAt: '2026-10-25T09:41:00',
      timeString: '09:41 AM',
    },
    {
      id: 'dc2',
      taskId: 'sprint-chat',
      author: currentUser,
      content: 'Sip, saya cek sekarang. Target kelar sebelum jam makan siang.',
      createdAt: '2026-10-25T09:45:00',
      timeString: '09:45 AM',
    },
  ]);
  const [newComment, setNewComment] = useState('');

  // ── Edit sprint modal ────────────────────────────────────────────────────
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: sprint?.name ?? '',
    startDate: sprint?.startDate ?? '',
    endDate: sprint?.endDate ?? '',
  });

  // ── Add task modal ───────────────────────────────────────────────────────
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'medium' as Task['priority'],
    category: 'DESIGN' as NonNullable<Task['category']>,
    description: '',
  });

  if (!sprint) {
    return (
      <div className="page-container fade-in">
        <p>Sprint tidak ditemukan.</p>
      </div>
    );
  }

  const isClosed = project.status === 'closed';

  // ── Helpers ──────────────────────────────────────────────────────────────
  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  };

  const toggleTaskDone = (taskId: string) => {
    if (isClosed) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return { ...t, status: t.status === 'done' ? 'todo' : 'done' };
      })
    );
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    setComments((prev) => [
      ...prev,
      {
        id: 'dc_' + Date.now(),
        taskId: 'sprint-chat',
        author: currentUser,
        content: newComment.trim(),
        createdAt: now.toISOString(),
        timeString: timeStr,
      },
    ]);
    setNewComment('');
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim() || isClosed) return;
    const projectTasks = allTasks.filter((t) => t.projectId === project.id);
    const created: Task = {
      id: 't' + Date.now(),
      sprintId: sprint.id,
      projectId: project.id,
      code: `TKT-${100 + projectTasks.length + 1}`,
      title: newTask.title.trim(),
      description: newTask.description || '',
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
    setTasks((prev) => [...prev, created]);
    setShowAddTask(false);
    setNewTask({ title: '', priority: 'medium', category: 'DESIGN', description: '' });
  };

  const sprintStatusLabel: Record<string, string> = {
    planning:  'PERENCANAAN',
    active:    'SEDANG BERJALAN',
    completed: 'SELESAI',
  };

  return (
    <div className="page-container fade-in" style={{ maxWidth: 1200 }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/dashboard">Dasbor</Link>
        <span className="breadcrumb__sep">/</span>
        <Link to={`/project/${project.id}/overview`}>{project.name}</Link>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">{sprint.name}</span>
      </nav>

      {/* Sprint header */}
      <div className="page-header" style={{ marginBottom: 28 }}>
        <div className="page-header__info">
          <button
            onClick={() => navigate(`/project/${projectId}/sprints`)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: 'none', border: '1px solid #E5E7EB',
              borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, color: '#6B7280',
              marginBottom: 8,
            }}
          >
            <ArrowLeft size={13} /> Kembali
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
            <h2 style={{ margin: 0 }}>{sprint.name}</h2>
            <span
              style={{
                fontSize: 11, fontWeight: 700, padding: '3px 10px',
                borderRadius: 999, border: '1.5px solid #22C55E',
                color: '#16A34A', letterSpacing: '0.04em',
              }}
            >
              ● {sprintStatusLabel[sprint.status] ?? sprint.status.toUpperCase()}
            </span>
          </div>
          <p style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            <Calendar size={14} />
            {formatDate(sprint.startDate)} — {formatDate(sprint.endDate)}
          </p>
        </div>
        <div className="page-header__actions">
          {!isClosed && (
            <button className="btn btn--primary" style={{ background: '#111', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => setShowEdit(true)}>
              <Settings size={14} /> Edit Sprint
            </button>
          )}
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>

        {/* ── LEFT: Daftar Tugas + Catatan + Lampiran ────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Daftar Tugas */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Daftar Tugas</h3>
              {!isClosed && (
                <button
                  onClick={() => setShowAddTask(true)}
                  style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Plus size={14} /> Tambah Tugas
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sprintTasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0', color: '#9CA3AF', fontSize: 13 }}>
                  Belum ada task di sprint ini.
                  {!isClosed && ' Klik "+ Tambah Tugas" untuk memulai.'}
                </div>
              ) : (
                sprintTasks.map((task) => {
                  const isDone = task.status === 'done';
                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '14px 16px',
                        background: isDone ? '#F9FAFB' : '#fff',
                        border: '1px solid #E5E7EB', borderRadius: 6,
                        transition: 'border-color 0.15s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#111827')}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
                    >
                      {/* Left: checkbox + title */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <button
                          onClick={() => toggleTaskDone(task.id)}
                          style={{ background: 'none', border: 'none', padding: 0, cursor: isClosed ? 'default' : 'pointer', color: isDone ? '#2563EB' : '#9CA3AF', marginTop: 1 }}
                        >
                          {isDone ? <CheckSquare size={18} /> : <Square size={18} />}
                        </button>
                        <div onClick={() => navigate(`/project/${project.id}/task/${task.id}`)}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: isDone ? '#6B7280' : '#111827', textDecoration: isDone ? 'line-through' : 'none', marginBottom: 2 }}>
                            {task.title}
                          </div>
                          <div style={{ fontSize: 12, color: '#9CA3AF' }}>
                            {task.code} · {task.creatorTeam || 'Product Team'}
                          </div>
                        </div>
                      </div>

                      {/* Right: priority + assignee */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 4,
                          ...PRIORITY_STYLE[task.priority],
                        }}>
                          {PRIORITY_LABEL[task.priority]}
                        </span>
                        {task.assignee && (
                          <div title={task.assignee.name} style={{
                            width: 26, height: 26, borderRadius: '50%',
                            background: '#111', color: '#fff',
                            fontSize: 11, fontWeight: 700,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {task.assignee.avatar}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Catatan Sprint + Lampiran */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Catatan Sprint */}
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                ≡ Catatan Sprint
              </h3>
              {sprint.notesUrl ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 6 }}>
                  <LinkIcon size={15} color="#6B7280" style={{ flexShrink: 0 }} />
                  <a href={sprint.notesUrl} target="_blank" rel="noreferrer"
                    style={{ fontSize: 12, color: '#2563EB', wordBreak: 'break-all', textDecoration: 'underline' }}>
                    {sprint.notesUrl}
                  </a>
                </div>
              ) : (
                <div style={{ padding: '10px 12px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 6 }}>
                  <a href="https://www.figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira"
                    target="_blank" rel="noreferrer"
                    style={{ fontSize: 12, color: '#2563EB', wordBreak: 'break-all', textDecoration: 'underline' }}>
                    https://www.figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira?node-id=1-436&t=6tVNlqqW2mJ1RdnY-0
                  </a>
                </div>
              )}
            </div>

            {/* Lampiran */}
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                📎 Lampiran ({sprint.attachments?.length ?? 2})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(sprint.attachments?.length ? sprint.attachments : [
                  { id: 'a1', name: 'Mockup-v1.pdf',      size: '2.4 MB', type: 'pdf' as const },
                  { id: 'a2', name: 'Specs-Backend.docx', size: '1.1 MB', type: 'doc' as const },
                ]).map((att) => (
                  <div key={att.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 6,
                    transition: 'border-color 0.15s',
                  }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#111')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {att.type === 'pdf'
                        ? <FileText size={18} color="#EF4444" />
                        : <File     size={18} color="#2563EB" />
                      }
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{att.name}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{att.size}</div>
                      </div>
                    </div>
                    <button onClick={() => alert(`Mengunduh: ${att.name}`)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 4 }}>
                      <Download size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Diskusi Tim ──────────────────────────────────────────── */}
        <div style={{
          background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8,
          display: 'flex', flexDirection: 'column', minHeight: 560,
          position: 'sticky', top: 20,
        }}>
          {/* Chat header */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid #F3F4F6' }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>💬 Diskusi Tim</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: 12, color: '#9CA3AF' }}>
              Ruang koordinasi internal sprint ini.
            </p>
          </div>

          {/* Date divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#F3F4F6' }} />
            <span style={{ fontSize: 11, color: '#9CA3AF', background: '#fff', padding: '0 6px' }}>Hari ini</span>
            <div style={{ flex: 1, height: 1, background: '#F3F4F6' }} />
          </div>

          {/* Messages */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto', padding: '14px 20px', maxHeight: 340 }}>
            {comments.map((c) => {
              const isMe = c.author.id === currentUser.id;
              return (
                <div key={c.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                    background: isMe ? '#111' : '#E5E7EB',
                    color: isMe ? '#fff' : '#374151',
                    fontSize: 12, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {c.author.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{c.author.name}</span>
                      <span style={{ fontSize: 11, color: '#9CA3AF' }}>{c.timeString}</span>
                      {isMe && <span style={{ fontSize: 11, color: '#9CA3AF', marginLeft: 'auto' }}>Anda</span>}
                    </div>
                    <div style={{
                      background: isMe ? '#111827' : '#F9FAFB',
                      color: isMe ? '#fff' : '#111827',
                      border: '1px solid #E5E7EB',
                      padding: '10px 14px', borderRadius: 6,
                      fontSize: 13, lineHeight: 1.45,
                    }}>
                      {c.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message input */}
          <div style={{ padding: '12px 20px 16px', borderTop: '1px solid #F3F4F6', marginTop: 'auto' }}>
            <form onSubmit={handleSendComment}>
              <div style={{ border: '1px solid #D1D5DB', borderRadius: 6, padding: '8px 12px', background: '#fff' }}>
                <textarea
                  placeholder="Tulis pesan..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={2}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment(e as any); } }}
                  style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, resize: 'none', fontFamily: 'inherit', color: '#111' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: '#9CA3AF' }}>Tekan Enter untuk mengirim</span>
                  <button type="submit" disabled={!newComment.trim()} style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '5px 12px', background: newComment.trim() ? '#111' : '#E5E7EB',
                    color: newComment.trim() ? '#fff' : '#9CA3AF',
                    border: 'none', borderRadius: 4, fontSize: 12, fontWeight: 700,
                    cursor: newComment.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
                  }}>
                    <Send size={12} /> Kirim
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ── Edit Sprint Modal ──────────────────────────────────────────────── */}
      <Modal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        title="Edit Sprint"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowEdit(false)}>Batal</button>
            <button className="btn btn--primary" onClick={() => setShowEdit(false)}>Simpan</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nama Sprint</label>
          <input className="form-input" value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label className="form-label">Tanggal Mulai</label>
            <input type="date" className="form-input" value={editForm.startDate}
              onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Tanggal Selesai</label>
            <input type="date" className="form-input" value={editForm.endDate}
              onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })} />
          </div>
        </div>
      </Modal>

      {/* ── Add Task Modal ─────────────────────────────────────────────────── */}
      <Modal
        isOpen={showAddTask}
        onClose={() => setShowAddTask(false)}
        title="Tambah Tugas ke Sprint"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowAddTask(false)}>Batal</button>
            <button className="btn btn--primary" onClick={handleAddTask}>Simpan</button>
          </>
        }
      >
        <form onSubmit={handleAddTask}>
          <div className="form-group">
            <label className="form-label">Judul Tugas <span style={{ color: 'red' }}>*</span></label>
            <input className="form-input" placeholder="Contoh: Implementasi halaman login"
              value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Prioritas</label>
              <select className="form-input" value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}>
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
                <option value="critical">Kritis</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Kategori</label>
              <select className="form-input" value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value as NonNullable<Task['category']> })}>
                <option value="DESIGN">Design</option>
                <option value="FRONTEND">Frontend</option>
                <option value="BACKEND">Backend</option>
                <option value="OPS">Ops</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Deskripsi</label>
            <textarea className="form-input" rows={2} placeholder="Detail tugas..."
              value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
