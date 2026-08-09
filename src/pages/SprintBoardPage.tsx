import { useState, useRef } from 'react';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Link as LinkIcon,
  FileText,
  File,
  Download,
  Send,
  Settings,
  Plus,
  GripVertical,
  Archive,
  AlertTriangle,
} from 'lucide-react';
import type { Project, Task, TaskStatus, Comment } from '../types';
import {
  taskStatusLabels,
  taskStatusColors,
  isTransitionAllowed,
  getTransitionLabel,
  getTransitionBlockedReason,
} from '../types';
import { useAppContext } from '../context/AppContext';
import Modal from '../components/ui/Modal';
import { hasPermission } from '../utils/rbac';

// ─── Column definitions ──────────────────────────────────────────────────────
type KanbanColumn = {
  id: TaskStatus;
  label: string;
  dot: string;
  description: string;
};

const TASK_COLUMNS: KanbanColumn[] = [
  { id: 'todo',             label: 'TO DO',            dot: '#6b7280', description: 'Task belum dimulai.' },
  { id: 'in_progress',      label: 'IN PROGRESS',      dot: '#3b82f6', description: 'Sedang dikerjakan.' },
  { id: 'blocked',          label: 'BLOCKED',          dot: '#ef4444', description: 'Terhambat / menunggu dependensi.' },
  { id: 'waiting_approval', label: 'WAITING APPROVAL', dot: '#f59e0b', description: 'Selesai, menunggu persetujuan.' },
  { id: 'done',             label: 'DONE',             dot: '#22c55e', description: 'Telah disetujui & selesai.' },
];

const PRIORITY_LABEL: Record<string, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
  critical: 'Kritis',
};

const PRIORITY_STYLE: Record<string, React.CSSProperties> = {
  low:      { backgroundColor: '#F3F4F6', color: '#6B7280' },
  medium:   { backgroundColor: '#FEF3C7', color: '#92400E' },
  high:     { backgroundColor: '#FEE2E2', color: '#991B1B' },
  critical: { backgroundColor: '#EDE9FE', color: '#5B21B6' },
};

const CATEGORY_STYLE: Record<string, React.CSSProperties> = {
  DESIGN:   { backgroundColor: '#FCE7F3', color: '#9D174D' },
  FRONTEND: { backgroundColor: '#DBEAFE', color: '#1E40AF' },
  BACKEND:  { backgroundColor: '#D1FAE5', color: '#065F46' },
  OPS:      { backgroundColor: '#E5E7EB', color: '#374151' },
};

// ─── Toast type ──────────────────────────────────────────────────────────────
type ToastData = {
  message: string;
  type: 'success' | 'error';
  key: number;
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function SprintBoardPage() {
  const { projectId, sprintId } = useParams();
  const { project, currentUserRole } = useOutletContext<{ project: Project, currentUserRole: import('../types').UserRole }>();
  const navigate = useNavigate();

  const { sprints: allSprints, tasks: allTasks, setTasks, currentUser } = useAppContext();

  const sprint = allSprints.find((s) => s.id === sprintId) ?? allSprints[0];
  const sprintTasks = allTasks.filter((t) => t.sprintId === sprint?.id);

  // ── Drag state ────────────────────────────────────────────────────────────
  const dragTaskId = useRef<string | null>(null);
  const dragFromStatus = useRef<TaskStatus | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // ── Toast state ───────────────────────────────────────────────────────────
  const [toast, setToast] = useState<ToastData | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type, key: Date.now() });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Discussion state ──────────────────────────────────────────────────────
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

  // ── Edit sprint modal ─────────────────────────────────────────────────────
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    name: sprint?.name ?? '',
    startDate: sprint?.startDate ?? '',
    endDate: sprint?.endDate ?? '',
  });

  // ── Add task modal ────────────────────────────────────────────────────────
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'medium' as Task['priority'],
    category: 'DESIGN' as NonNullable<Task['category']>,
    description: '',
    assigneeId: '',
  });

  if (!sprint) {
    return (
      <div className="page-container fade-in">
        <p>Sprint tidak ditemukan.</p>
      </div>
    );
  }

  const isClosed = project.status === 'closed';
  const canEditSprint = hasPermission(currentUserRole, 'EDIT_SPRINT');
  const canCreateTask = hasPermission(currentUserRole, 'CREATE_TASK');

  // ── Helpers ───────────────────────────────────────────────────────────────
  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  };

  // ── Drag & Drop handlers ──────────────────────────────────────────────────
  const onDragStart = (e: React.DragEvent, task: Task) => {
    if (isClosed) return;
    dragTaskId.current = task.id;
    dragFromStatus.current = task.status;
    setDraggingId(task.id);
    e.dataTransfer.effectAllowed = 'move';
    // Set a minimal drag image text
    e.dataTransfer.setData('text/plain', task.id);
  };

  const onDragOver = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    if (!dragFromStatus.current) return;
    const allowed = isTransitionAllowed(dragFromStatus.current, colId);
    const isSame = dragFromStatus.current === colId;
    e.dataTransfer.dropEffect = allowed || isSame ? 'move' : 'none';
    setDragOverCol(colId);
  };

  const onDragLeave = () => {
    setDragOverCol(null);
  };

  const onDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = dragTaskId.current;
    const fromStatus = dragFromStatus.current;

    // Reset drag state
    dragTaskId.current = null;
    dragFromStatus.current = null;
    setDragOverCol(null);
    setDraggingId(null);

    if (!taskId || !fromStatus || isClosed) return;
    if (fromStatus === targetStatus) return; // Same column, nothing to do

    // ── Transition validation (Action Item 2) ──
    if (!isTransitionAllowed(fromStatus, targetStatus)) {
      const reason = getTransitionBlockedReason(fromStatus, targetStatus);
      showToast(`⛔ Transisi ditolak! ${reason}`, 'error');
      return;
    }

    // ── RBAC & Approval Mode validation (Action Item 4) ──
    if (targetStatus === 'done' && fromStatus === 'waiting_approval') {
      if (!hasPermission(currentUserRole, 'APPROVE_TASK', project.approvalMode)) {
        showToast('⛔ Akses ditolak! Hanya Owner atau Team Leader yang dapat menyetujui task.', 'error');
        return;
      }
    }
    if (targetStatus === 'in_progress' && fromStatus === 'done') {
      if (!hasPermission(currentUserRole, 'REOPEN_TASK')) {
        showToast('⛔ Akses ditolak! Hanya Owner atau Team Leader yang dapat me-reopen task.', 'error');
        return;
      }
    }

    // Valid transition → update task status
    const label = getTransitionLabel(fromStatus, targetStatus);
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: targetStatus, updatedAt: new Date().toISOString().split('T')[0] }
          : t
      )
    );
    showToast(`✓ ${label}`, 'success');
  };

  const onDragEnd = () => {
    dragTaskId.current = null;
    dragFromStatus.current = null;
    setDragOverCol(null);
    setDraggingId(null);
  };

  // ── Get column class for drag feedback ────────────────────────────────────
  const getColumnDragClass = (colId: TaskStatus): string => {
    if (!dragOverCol || dragOverCol !== colId || !dragFromStatus.current) return '';
    if (dragFromStatus.current === colId) return 'task-kanban__column--drag-same';
    return isTransitionAllowed(dragFromStatus.current, colId)
      ? 'task-kanban__column--drag-valid'
      : 'task-kanban__column--drag-invalid';
  };

  // ── Comment handler ───────────────────────────────────────────────────────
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

  // ── Add task handler ──────────────────────────────────────────────────────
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
      assignee: newTask.assigneeId ? project.members.find(m => m.user.id === newTask.assigneeId)?.user : undefined,
      reporter: currentUser,
      comments: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setTasks((prev) => [...prev, created]);
    setShowAddTask(false);
    setNewTask({ title: '', priority: 'medium', category: 'DESIGN', description: '', assigneeId: '' });
  };

  const sprintStatusLabel: Record<string, string> = {
    planning:  'PERENCANAAN',
    active:    'SEDANG BERJALAN',
    completed: 'SELESAI',
  };

  // ── Compute stats ─────────────────────────────────────────────────────────
  const doneCount = sprintTasks.filter((t) => t.status === 'done').length;
  const totalCount = sprintTasks.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="page-container fade-in" style={{ maxWidth: 1400 }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/dashboard">Dasbor</Link>
        <span className="breadcrumb__sep">/</span>
        <Link to={`/project/${project.id}/overview`}>{project.name}</Link>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">{sprint.name}</span>
      </nav>

      {/* Sprint header */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div className="page-header__info">
          <button
            onClick={() => navigate(`/project/${project.id}/overview`)}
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
            <span style={{ margin: '0 8px', color: '#d1d5db' }}>|</span>
            <span style={{ fontWeight: 600, color: '#374151' }}>
              {doneCount}/{totalCount} task selesai ({progressPct}%)
            </span>
          </p>
        </div>
        <div className="page-header__actions">
          {!isClosed && (
            <>
              {canCreateTask && (
                <button className="btn btn--primary" onClick={() => setShowAddTask(true)}>
                  <Plus size={14} /> Tambah Task
                </button>
              )}
              {canEditSprint && (
                <button
                  className="btn btn--primary"
                  style={{ background: '#111', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}
                  onClick={() => setShowEdit(true)}
                >
                  <Settings size={14} /> Edit Sprint
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Closed banner */}
      {isClosed && (
        <div className="readonly-banner">
          <Archive size={18} />
          <div>
            <strong>Project Closed — Read Only</strong>
            <span>Task tidak dapat dipindahkan. Buka kembali proyek dari Settings.</span>
          </div>
        </div>
      )}

      {/* Drag hint */}
      {!isClosed && sprintTasks.length > 0 && (
        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <GripVertical size={12} style={{ display: 'inline', verticalAlign: -2 }} />
          Seret task antar kolom untuk mengubah status · Transisi yang tidak valid akan ditolak otomatis
        </p>
      )}

      {/* ── 5-Column Task Kanban Board ─────────────────────────────────────── */}
      <div className="task-kanban">
        {TASK_COLUMNS.map((col) => {
          const colTasks = sprintTasks.filter((t) => t.status === col.id);
          const dragClass = getColumnDragClass(col.id);

          return (
            <div
              key={col.id}
              className={`task-kanban__column ${dragClass}`}
              onDragOver={(e) => onDragOver(e, col.id)}
              onDragLeave={onDragLeave}
              onDrop={(e) => onDrop(e, col.id)}
            >
              {/* Column header */}
              <div className="task-kanban__column-header">
                <div className="task-kanban__column-title">
                  <span
                    className="task-kanban__column-dot"
                    style={{ backgroundColor: col.dot }}
                  />
                  {col.label}
                </div>
                <span className="task-kanban__column-count">{colTasks.length}</span>
              </div>

              {/* Column body */}
              <div className="task-kanban__column-body">
                {colTasks.length === 0 ? (
                  <div className="task-kanban__empty">{col.description}</div>
                ) : (
                  colTasks.map((task) => {
                    const isDragging = draggingId === task.id;
                    const lockedClass = isClosed ? 'task-kanban__card--locked' : '';
                    const draggingClass = isDragging ? 'task-kanban__card--dragging' : '';

                    return (
                      <div
                        key={task.id}
                        className={`task-kanban__card ${lockedClass} ${draggingClass}`}
                        draggable={!isClosed}
                        onDragStart={(e) => onDragStart(e, task)}
                        onDragEnd={onDragEnd}
                        onClick={() => {
                          if (!isDragging) {
                            navigate(`/project/${project.id}/task/${task.id}`);
                          }
                        }}
                        style={{ borderLeft: `3px solid ${col.dot}`, cursor: 'pointer' }}
                      >
                        {/* Drag handle + code */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                          {!isClosed && (
                            <GripVertical
                              size={12}
                              style={{ color: '#d1d5db', flexShrink: 0, cursor: 'grab' }}
                            />
                          )}
                          <span className="task-kanban__card-code">{task.code}</span>
                        </div>

                        {/* Title */}
                        <div className="task-kanban__card-title">{task.title}</div>

                        {/* Blocked reason */}
                        {task.status === 'blocked' && task.haltedReason && (
                          <div style={{
                            display: 'flex', alignItems: 'flex-start', gap: 5,
                            padding: '6px 8px', borderRadius: 4,
                            background: '#FEF2F2', border: '1px solid #FECACA',
                            fontSize: 11, color: '#991B1B', marginBottom: 8,
                            lineHeight: 1.35,
                          }}>
                            <AlertTriangle size={11} style={{ marginTop: 1, flexShrink: 0 }} />
                            {task.haltedReason}
                          </div>
                        )}

                        {/* Footer: badges + assignee */}
                        <div className="task-kanban__card-footer">
                          <div className="task-kanban__card-badges">
                            <span
                              className="task-kanban__badge"
                              style={PRIORITY_STYLE[task.priority]}
                            >
                              {PRIORITY_LABEL[task.priority]}
                            </span>
                            {task.category && (
                              <span
                                className="task-kanban__badge"
                                style={CATEGORY_STYLE[task.category] ?? {}}
                              >
                                {task.category}
                              </span>
                            )}
                          </div>
                          {task.assignee && (
                            <div
                              className="task-kanban__card-assignee"
                              title={task.assignee.name}
                            >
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
          );
        })}
      </div>

      {/* ── Bottom Panels: Catatan, Lampiran, Diskusi ───────────────────────── */}
      <div className="task-kanban__bottom-panels">
        {/* Catatan Sprint */}
        <div className="task-kanban__panel">
          <h3 className="task-kanban__panel-title">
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
        <div className="task-kanban__panel">
          <h3 className="task-kanban__panel-title">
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

        {/* Diskusi Tim */}
        <div className="task-kanban__panel" style={{
          display: 'flex', flexDirection: 'column', minHeight: 300, padding: 0,
        }}>
          {/* Chat header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #F3F4F6' }}>
            <h3 className="task-kanban__panel-title" style={{ marginBottom: 2 }}>
              💬 Diskusi Tim
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: '#9CA3AF' }}>
              Ruang koordinasi internal sprint ini.
            </p>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', padding: '12px 20px', maxHeight: 260 }}>
            {comments.map((c) => {
              const isMe = c.author.id === currentUser.id;
              return (
                <div key={c.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: isMe ? '#111' : '#E5E7EB',
                    color: isMe ? '#fff' : '#374151',
                    fontSize: 10, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {c.author.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>{c.author.name}</span>
                      <span style={{ fontSize: 10, color: '#9CA3AF' }}>{c.timeString}</span>
                      {isMe && <span style={{ fontSize: 10, color: '#9CA3AF', marginLeft: 'auto' }}>Anda</span>}
                    </div>
                    <div style={{
                      background: isMe ? '#111827' : '#F9FAFB',
                      color: isMe ? '#fff' : '#111827',
                      border: '1px solid #E5E7EB',
                      padding: '8px 12px', borderRadius: 6,
                      fontSize: 12, lineHeight: 1.45,
                    }}>
                      {c.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message input */}
          <div style={{ padding: '10px 20px 14px', borderTop: '1px solid #F3F4F6', marginTop: 'auto' }}>
            <form onSubmit={handleSendComment}>
              <div style={{ border: '1px solid #D1D5DB', borderRadius: 6, padding: '6px 10px', background: '#fff' }}>
                <textarea
                  placeholder="Tulis pesan..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={2}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment(e as any); } }}
                  style={{ width: '100%', border: 'none', outline: 'none', fontSize: 12, resize: 'none', fontFamily: 'inherit', color: '#111' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 }}>
                  <span style={{ fontSize: 10, color: '#9CA3AF' }}>Enter untuk mengirim</span>
                  <button type="submit" disabled={!newComment.trim()} style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '4px 10px', background: newComment.trim() ? '#111' : '#E5E7EB',
                    color: newComment.trim() ? '#fff' : '#9CA3AF',
                    border: 'none', borderRadius: 4, fontSize: 11, fontWeight: 700,
                    cursor: newComment.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
                  }}>
                    <Send size={11} /> Kirim
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ── Toast Notification ────────────────────────────────────────────── */}
      {toast && (
        <div
          key={toast.key}
          className={`task-kanban__toast task-kanban__toast--${toast.type}`}
        >
          {toast.message}
        </div>
      )}

      {/* ── Edit Sprint Modal ────────────────────────────────────────────── */}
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

      {/* ── Add Task Modal ───────────────────────────────────────────────── */}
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
            <label className="form-label">Assignee</label>
            <select className="form-input" value={newTask.assigneeId}
              onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}>
              <option value="">Unassigned</option>
              {project.members.map((m) => (
                <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
              ))}
            </select>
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
