import React, { useState, useRef } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Clock, Send, AlertTriangle, Image as ImageIcon, Link as LinkIcon, X, Archive } from 'lucide-react';
import type { Project, Task, TaskStatus, Comment, UserRole } from '../types';
import {
  taskStatusLabels,
  taskStatusColors,
  isTransitionAllowed,
  getTransitionBlockedReason,
  getTransitionLabel,
  ALLOWED_TRANSITIONS,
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

  // Comments specific to this task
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

  // ── Assignee handler ──────────────────────────────────────────────────────
  const handleAssigneeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isClosed) return;
    const newAssigneeId = e.target.value;
    const newAssignee = newAssigneeId ? project.members.find(m => m.user.id === newAssigneeId)?.user : undefined;
    
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, assignee: newAssignee, updatedAt: new Date().toISOString() } : t
    ));
    showToast('Assignee berhasil diperbarui', 'success');
  };

  // ── Status transition handler ─────────────────────────────────────────────
  const handleStatusChange = (newStatus: TaskStatus) => {
    if (task.status === newStatus || isClosed) return;

    if (!isTransitionAllowed(task.status, newStatus)) {
      showToast(`⛔ Transisi ditolak! ${getTransitionBlockedReason(task.status, newStatus)}`, 'error');
      return;
    }

    // FR-PMS-06: Approval mode RBAC check
    if (newStatus === 'done' && task.status === 'waiting_approval') {
      if (!hasPermission(currentUserRole, 'APPROVE_TASK', project.approvalMode)) {
        showToast('⛔ Akses ditolak! Hanya Owner atau Team Leader yang dapat menyetujui task.', 'error');
        return;
      }
    }
    // FR-STM-07: Reopen RBAC check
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

  // ── Build valid transition buttons ────────────────────────────────────────
  const getAvailableTransitions = (): { status: TaskStatus; label: string; allowed: boolean; reason?: string }[] => {
    const transitions = ALLOWED_TRANSITIONS[task.status] ?? [];
    return transitions.map((targetStatus) => {
      const label = getTransitionLabel(task.status, targetStatus);

      // Check RBAC for specific transitions
      if (targetStatus === 'done' && task.status === 'waiting_approval') {
        const canApprove = hasPermission(currentUserRole, 'APPROVE_TASK', project.approvalMode);
        if (!canApprove) {
          return { status: targetStatus, label, allowed: false, reason: 'Hanya Owner/Team Leader (mode Restricted)' };
        }
      }
      if (targetStatus === 'in_progress' && task.status === 'done') {
        const canReopen = hasPermission(currentUserRole, 'REOPEN_TASK');
        if (!canReopen) {
          return { status: targetStatus, label, allowed: false, reason: 'Hanya Owner/Team Leader yang dapat reopen' };
        }
      }

      return { status: targetStatus, label, allowed: true };
    });
  };

  // ── Transition button style ───────────────────────────────────────────────
  const getTransitionButtonStyle = (targetStatus: TaskStatus, allowed: boolean): React.CSSProperties => {
    const baseColor = taskStatusColors[targetStatus];
    if (!allowed) {
      return {
        padding: '8px 14px', fontSize: 13, fontWeight: 600, border: '1px solid #E5E7EB',
        borderRadius: 6, cursor: 'not-allowed', opacity: 0.5,
        background: '#F9FAFB', color: '#9CA3AF',
        display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center',
        transition: 'all 0.15s',
      };
    }
    return {
      padding: '8px 14px', fontSize: 13, fontWeight: 600, border: `1.5px solid ${baseColor}`,
      borderRadius: 6, cursor: 'pointer',
      background: '#fff', color: baseColor,
      display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center',
      transition: 'all 0.15s',
    };
  };

  // ── Comment handlers ──────────────────────────────────────────────────────
  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (isClosed) return;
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

  // ── Render comment content with hyperlinks + auto-detect URLs (FR-CE-03) ─
  const renderCommentContent = (content: string) => {
    // First pass: replace markdown-style links [label](url)
    // Second pass: auto-detect plain URLs
    const mdLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
    const urlRegex = /(https?:\/\/[^\s<]+)/g;

    // Split by markdown links first
    const segments: (string | React.ReactNode)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = mdLinkRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        segments.push(content.substring(lastIndex, match.index));
      }
      segments.push(
        <a key={`md-${match.index}`} href={match[2]} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline' }}>
          {match[1]}
        </a>
      );
      lastIndex = mdLinkRegex.lastIndex;
    }
    if (lastIndex < content.length) {
      segments.push(content.substring(lastIndex));
    }

    // Now process plain-text segments to auto-detect URLs
    const result: (string | React.ReactNode)[] = [];
    segments.forEach((seg, segIdx) => {
      if (typeof seg !== 'string') {
        result.push(seg);
        return;
      }
      // Split plain text by URLs
      let plainLastIndex = 0;
      let urlMatch;
      const localUrlRegex = /(https?:\/\/[^\s<]+)/g;
      while ((urlMatch = localUrlRegex.exec(seg)) !== null) {
        if (urlMatch.index > plainLastIndex) {
          result.push(seg.substring(plainLastIndex, urlMatch.index));
        }
        result.push(
          <a key={`url-${segIdx}-${urlMatch.index}`} href={urlMatch[0]} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'underline', wordBreak: 'break-all' }}>
            {urlMatch[0]}
          </a>
        );
        plainLastIndex = localUrlRegex.lastIndex;
      }
      if (plainLastIndex < seg.length) {
        result.push(seg.substring(plainLastIndex));
      }
    });

    return result;
  };

  const availableTransitions = getAvailableTransitions();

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

      {/* Closed banner */}
      {isClosed && (
        <div className="readonly-banner" style={{ marginBottom: 20 }}>
          <Archive size={18} />
          <div>
            <strong>Project Closed — Read Only</strong>
            <span>Status task dan komentar tidak dapat diubah.</span>
          </div>
        </div>
      )}

      <div className="task-layout">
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

            {/* Comment Form — fully disabled when closed (FR-PMS-08 / FR-CE-04) */}
            {isClosed ? (
              <div style={{
                padding: '16px', borderRadius: 6, background: '#F9FAFB',
                border: '1px solid #E5E7EB', textAlign: 'center',
                fontSize: 13, color: '#9CA3AF', fontWeight: 500,
              }}>
                <Archive size={16} style={{ display: 'inline', verticalAlign: -3, marginRight: 6 }} />
                Komentar dikunci — proyek berstatus <strong>closed</strong>.
              </div>
            ) : (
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
                    <button type="submit" disabled={!newComment.trim() && !newCommentImage} style={{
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
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 16px', color: '#111827' }}>Detail</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Current Status Badge */}
              <div>
                <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 6 }}>Status Saat Ini</span>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 6,
                  background: taskStatusColors[task.status] + '18',
                  border: `1.5px solid ${taskStatusColors[task.status]}`,
                  fontSize: 13, fontWeight: 700, color: taskStatusColors[task.status],
                }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: taskStatusColors[task.status], display: 'inline-block',
                  }} />
                  {taskStatusLabels[task.status]}
                </div>
              </div>

              {/* Transition Action Buttons (FR-PMS-06 / FR-STM-05 / FR-STM-06 / FR-STM-07) */}
              {!isClosed && availableTransitions.length > 0 && (
                <div>
                  <span style={{ display: 'block', fontSize: 12, color: '#6B7280', marginBottom: 8 }}>Ubah Status</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {availableTransitions.map(({ status: targetStatus, label, allowed, reason }) => (
                      <div key={targetStatus}>
                        <button
                          onClick={() => allowed && handleStatusChange(targetStatus)}
                          disabled={!allowed}
                          style={getTransitionButtonStyle(targetStatus, allowed)}
                          title={reason || label}
                          onMouseEnter={(e) => {
                            if (allowed) {
                              e.currentTarget.style.background = taskStatusColors[targetStatus];
                              e.currentTarget.style.color = '#fff';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (allowed) {
                              e.currentTarget.style.background = '#fff';
                              e.currentTarget.style.color = taskStatusColors[targetStatus];
                            }
                          }}
                        >
                          <span style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: allowed ? taskStatusColors[targetStatus] : '#D1D5DB',
                            display: 'inline-block',
                          }} />
                          {label}
                        </button>
                        {!allowed && reason && (
                          <span style={{ fontSize: 11, color: '#EF4444', display: 'block', marginTop: 2, paddingLeft: 4 }}>
                            {reason}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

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
                <select
                  value={task.assignee?.id || ''}
                  onChange={handleAssigneeChange}
                  disabled={isClosed}
                  style={{
                    width: '100%', padding: '6px 10px', borderRadius: 6,
                    border: '1px solid #E5E7EB', background: isClosed ? '#F3F4F6' : '#fff',
                    fontSize: 13, color: '#111827', cursor: isClosed ? 'not-allowed' : 'pointer'
                  }}
                >
                  <option value="">Belum di-assign</option>
                  {project.members.map(m => (
                    <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                  ))}
                </select>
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
