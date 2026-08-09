import { useState, useRef } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Clock, Send, AlertTriangle, Image as ImageIcon, Link as LinkIcon, X } from 'lucide-react';
import type { Project, Task, TaskStatus, Comment, UserRole } from '../types';
import {
  taskStatusLabels,
  isTransitionAllowed,
  getTransitionBlockedReason,
  getTransitionLabel,
} from '../types';
import { useAppContext } from '../context/AppContext';
import { hasPermission } from '../utils/rbac';

export default function TaskDetailPage() {
  const { projectId, taskId } = useParams();
  const { project, currentUserRole } = useOutletContext<{ project: Project, currentUserRole: UserRole }>();
  const navigate = useNavigate();
  const { tasks, setTasks, currentUser, sprints } = useAppContext();

  const task = tasks.find((t) => t.id === taskId);
  const sprint = sprints.find((s) => s.id === task?.sprintId);

  // Mock comments specific to this task
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 'c1',
      taskId: taskId || '',
      author: task?.assignee || currentUser,
      content: 'Tugas ini butuh aset tambahan dari tim desain.',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      timeString: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [newComment, setNewComment] = useState('');
  const [newCommentImage, setNewCommentImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; key: number } | null>(null);

  if (!task || !project) {
    return (
      <div className="page-container fade-in">
        <p>Task tidak ditemukan.</p>
        <button className="btn btn--secondary mt-4" onClick={() => navigate(-1)}>Kembali</button>
      </div>
    );
  }

  const isClosed = project.status === 'closed';

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type, key: Date.now() });
    setTimeout(() => setToast(null), 3000);
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    if (task.status === newStatus || isClosed) return;

    if (!isTransitionAllowed(task.status, newStatus)) {
      showToast(`⛔ Transisi ditolak! ${getTransitionBlockedReason(task.status, newStatus)}`, 'error');
      return;
    }

    if (newStatus === 'done' && task.status === 'waiting_approval') {
      if (!hasPermission(currentUserRole, 'APPROVE_TASK', project.approvalMode)) {
        showToast('⛔ Akses ditolak! Hanya Owner atau Team Leader yang dapat menyetujui task.', 'error');
        return;
      }
    }
    if (newStatus === 'in_progress' && task.status === 'done') {
      if (!hasPermission(currentUserRole, 'REOPEN_TASK')) {
        showToast('⛔ Akses ditolak! Hanya Owner atau Team Leader yang dapat me-reopen task.', 'error');
        return;
      }
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus, updatedAt: new Date().toISOString().split('T')[0] } : t))
    );
    showToast(`✓ ${getTransitionLabel(task.status, newStatus)}`, 'success');
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() && !newCommentImage) return;
    const now = new Date();
    setComments((prev) => [
      ...prev,
      {
        id: 'c_' + Date.now(),
        taskId: task.id,
        author: currentUser,
        content: newComment.trim(),
        imageUrl: newCommentImage || undefined,
        createdAt: now.toISOString(),
        timeString: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setNewComment('');
    setNewCommentImage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewCommentImage(URL.createObjectURL(file));
    }
    // reset input value so the same file can be uploaded again if removed
    if (e.target) e.target.value = '';
  };

  const handleInsertLink = () => {
    const url = prompt('Masukkan URL (contoh: https://google.com):');
    if (url) {
      setNewComment((prev) => prev + (prev ? ' ' : '') + `[Link](${url})`);
    }
  };

  const renderCommentContent = (content: string) => {
    const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s]+)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(
        <a key={match.index} href={match[2]} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>
          {match[1]}
        </a>
      );
      lastIndex = linkRegex.lastIndex;
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    return parts;
  };

  return (
    <div className="page-container fade-in" style={{ maxWidth: 1000, margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 14, fontWeight: 600, color: '#6B7280',
          marginBottom: 16, padding: 0
        }}
      >
        <ArrowLeft size={16} /> Kembali ke Sprint
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        {/* Main Content */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#6B7280' }}>{task.code}</span>
            <span style={{ fontSize: 13, color: '#D1D5DB' }}>|</span>
            <span style={{ fontSize: 13, color: '#374151', fontWeight: 600 }}>Sprint: {sprint?.name || 'Tidak ada'}</span>
          </div>
          <h1 style={{ fontSize: 24, margin: '0 0 16px', lineHeight: 1.3 }}>{task.title}</h1>

          {task.status === 'blocked' && task.haltedReason && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: 8,
              padding: '12px 16px', borderRadius: 6,
              background: '#FEF2F2', border: '1px solid #FECACA',
              color: '#991B1B', marginBottom: 20
            }}>
              <AlertTriangle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <strong>Task Terhambat:</strong> {task.haltedReason}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 32 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: '#374151' }}>Deskripsi</h3>
            <div style={{
              background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 6,
              padding: 16, fontSize: 14, lineHeight: 1.6, color: '#111827', whiteSpace: 'pre-wrap'
            }}>
              {task.description || 'Tidak ada deskripsi.'}
            </div>
          </div>

          {/* Comments Section */}
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#374151' }}>Komentar</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 }}>
              {comments.map((c) => {
                const isMe = c.author.id === currentUser.id;
                return (
                  <div key={c.id} style={{ display: 'flex', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                      background: isMe ? '#111' : '#E5E7EB', color: isMe ? '#fff' : '#374151',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700
                    }}>
                      {c.author.avatar}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{c.author.name}</span>
                        <span style={{ fontSize: 11, color: '#9CA3AF' }}>{c.timeString}</span>
                      </div>
                      <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.5 }}>
                        {renderCommentContent(c.content)}
                        {c.imageUrl && (
                          <div style={{ marginTop: 8 }}>
                            <img src={c.imageUrl} alt="attachment" style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 6, border: '1px solid #E5E7EB', objectFit: 'contain' }} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendComment}>
              <div style={{ border: '1px solid #D1D5DB', borderRadius: 6, padding: '12px', background: '#fff' }}>
                {newCommentImage && (
                  <div style={{ position: 'relative', display: 'inline-block', marginBottom: 12 }}>
                    <img src={newCommentImage} alt="Preview" style={{ height: 80, borderRadius: 6, border: '1px solid #E5E7EB' }} />
                    <button
                      type="button"
                      onClick={() => setNewCommentImage(null)}
                      style={{
                        position: 'absolute', top: -6, right: -6, background: '#EF4444', color: '#fff',
                        border: 'none', borderRadius: '50%', width: 20, height: 20,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
                <textarea
                  placeholder="Tambahkan komentar..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  style={{ width: '100%', border: 'none', outline: 'none', fontSize: 14, resize: 'none', fontFamily: 'inherit', color: '#111' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={() => fileInputRef.current?.click()} style={{
                      background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: '4px 6px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, borderRadius: 4
                    }} onMouseEnter={(e) => e.currentTarget.style.background = '#F3F4F6'} onMouseLeave={(e) => e.currentTarget.style.background = 'none'}>
                      <ImageIcon size={16} /> Gambar
                    </button>
                    <button type="button" onClick={handleInsertLink} style={{
                      background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: '4px 6px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, borderRadius: 4
                    }} onMouseEnter={(e) => e.currentTarget.style.background = '#F3F4F6'} onMouseLeave={(e) => e.currentTarget.style.background = 'none'}>
                      <LinkIcon size={16} /> Link
                    </button>
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} />
                  </div>
                  <button type="submit" disabled={(!newComment.trim() && !newCommentImage) || isClosed} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 14px', background: (newComment.trim() || newCommentImage) ? '#111' : '#E5E7EB',
                    color: (newComment.trim() || newCommentImage) ? '#fff' : '#9CA3AF',
                    border: 'none', borderRadius: 4, fontSize: 13, fontWeight: 700,
                    cursor: (newComment.trim() || newCommentImage) ? 'pointer' : 'not-allowed', transition: 'all 0.15s',
                  }}>
                    <Send size={14} /> Kirim
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 16px', color: '#111827' }}>Detail</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Status</span>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                  disabled={isClosed}
                  style={{
                    width: '100%', padding: '8px 10px', fontSize: 13, fontWeight: 600,
                    border: '1px solid #D1D5DB', borderRadius: 4, outline: 'none',
                    backgroundColor: '#fff', color: '#111', cursor: isClosed ? 'not-allowed' : 'pointer'
                  }}
                >
                  <option value="todo">{taskStatusLabels['todo']}</option>
                  <option value="in_progress">{taskStatusLabels['in_progress']}</option>
                  <option value="blocked">{taskStatusLabels['blocked']}</option>
                  <option value="waiting_approval">{taskStatusLabels['waiting_approval']}</option>
                  <option value="done">{taskStatusLabels['done']}</option>
                </select>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Prioritas</span>
                <span style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize' }}>{task.priority}</span>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Kategori</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{task.category || '-'}</span>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Assignee</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {task.assignee ? (
                    <>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#3B82F6', color: '#fff', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                        {task.assignee.avatar}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{task.assignee.name}</span>
                    </>
                  ) : (
                    <span style={{ fontSize: 13, color: '#9CA3AF' }}>Belum di-assign</span>
                  )}
                </div>
              </div>

              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 4 }}>Reporter</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {task.reporter ? (
                    <>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#10B981', color: '#fff', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                        {task.reporter.avatar}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{task.reporter.name}</span>
                    </>
                  ) : (
                    <span style={{ fontSize: 13, color: '#9CA3AF' }}>-</span>
                  )}
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', margin: '20px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: '#6B7280' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} /> Dibuat: {task.createdAt}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} /> Diupdate: {task.updatedAt}
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: toast.type === 'success' ? '#10B981' : '#EF4444',
          color: '#fff', padding: '12px 20px', borderRadius: 8,
          fontSize: 14, fontWeight: 600, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          animation: 'slideUp 0.3s ease'
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
