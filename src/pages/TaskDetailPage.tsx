import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, MessageSquare, Image, Link2, Send, Calendar, User, Flag, Activity } from 'lucide-react';
import { tasks } from '../data/mockData';
import { taskStatusLabels } from '../types';
import type { TaskStatus, Project } from '../types';
import Avatar from '../components/ui/Avatar';

const statusTransitions: Record<TaskStatus, TaskStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['blocked', 'waiting_approval'],
  blocked: ['in_progress'],
  waiting_approval: ['done', 'in_progress'],
  done: ['in_progress'],
};

const statusBadgeClass: Record<TaskStatus, string> = {
  todo: 'badge--todo',
  in_progress: 'badge--in-progress',
  blocked: 'badge--blocked',
  waiting_approval: 'badge--waiting',
  done: 'badge--done',
};

const priorityLabels: Record<string, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
  critical: 'Kritis',
};

export default function TaskDetailPage() {
  const { projectId, taskId } = useParams();
  const { project } = useOutletContext<{ project: Project }>();
  const navigate = useNavigate();
  const task = tasks.find((t) => t.id === taskId);
  const [commentText, setCommentText] = useState('');
  const [currentStatus, setCurrentStatus] = useState<TaskStatus>(task?.status || 'todo');
  
  const isReadOnly = project?.status === 'closed';

  if (!task) {
    return (
      <div className="empty-state">
        <h3 className="empty-state__title">Task tidak ditemukan</h3>
        <button className="btn btn--primary" onClick={() => navigate(-1)}>
          Kembali
        </button>
      </div>
    );
  }

  const availableTransitions = statusTransitions[currentStatus] || [];

  const handleStatusChange = (newStatus: TaskStatus) => {
    setCurrentStatus(newStatus);
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    alert(`Komentar ditambahkan: ${commentText}`);
    setCommentText('');
  };

  return (
    <div className="fade-in">
      {/* Back button and task code */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
        <button className="btn btn--ghost btn--sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
        </button>
        <span
          style={{
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-text-muted)',
            fontWeight: 600,
          }}
        >
          {task.code}
        </span>
        <span className={`badge ${statusBadgeClass[currentStatus]}`}>{taskStatusLabels[currentStatus]}</span>
      </div>

      <div className="task-detail">
        {/* Main Content */}
        <div className="task-detail__main">
          {/* Title */}
          <h2
            style={{
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 700,
              marginBottom: 'var(--space-6)',
              lineHeight: 1.3,
            }}
          >
            {task.title}
          </h2>

          {/* Description */}
          <div className="task-detail__section">
            <h4 className="task-detail__section-title">Deskripsi</h4>
            <p className="task-detail__description">{task.description}</p>
          </div>

          {/* Status Transitions */}
          {!isReadOnly && availableTransitions.length > 0 && (
            <div className="task-detail__section">
              <h4 className="task-detail__section-title">Ubah Status</h4>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {availableTransitions.map((nextStatus) => {
                  const isReject = currentStatus === 'waiting_approval' && nextStatus === 'in_progress';
                  const isDone = nextStatus === 'done';
                  const isReopen = currentStatus === 'done' && nextStatus === 'in_progress';

                  let btnClass = 'btn btn--secondary btn--sm';
                  if (isDone) btnClass = 'btn btn--accent btn--sm';
                  if (isReject || isReopen) btnClass = 'btn btn--ghost btn--sm';

                  return (
                    <button key={nextStatus} className={btnClass} onClick={() => handleStatusChange(nextStatus)}>
                      {isReject ? '↩ Reject' : isReopen ? '↩ Reopen' : `→ ${taskStatusLabels[nextStatus]}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="task-detail__section">
            <h4 className="task-detail__section-title">
              <MessageSquare size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
              Komentar ({task.comments.length})
            </h4>

            {task.comments.length > 0 ? (
              <div>
                {task.comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <Avatar name={comment.author.name} size="sm" />
                    <div className="comment__body">
                      <div className="comment__header">
                        <span className="comment__author">{comment.author.name}</span>
                        <span className="comment__time">
                          {new Date(comment.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="comment__content">
                        {comment.content}
                        {comment.hyperlink && (
                          <>
                            <br />
                            <a href={comment.hyperlink} target="_blank" rel="noopener noreferrer">
                              {comment.hyperlink}
                            </a>
                          </>
                        )}
                      </p>
                      {comment.imageUrl && (
                        <img src={comment.imageUrl} alt="Lampiran" className="comment__image" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
                Belum ada komentar.
              </p>
            )}

            {/* Comment Form */}
            {isReadOnly ? (
              <div style={{ padding: '16px', textAlign: 'center', color: '#6B7280', fontSize: '13px', backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '6px', marginTop: '16px' }}>
                Proyek dalam status Closed. Komentar baru dinonaktifkan (Read-Only).
              </div>
            ) : (
              <form onSubmit={handleComment} className="comment-form">
                <Avatar name="Fazri Rahman" size="sm" />
                <div className="comment-form__input-wrap">
                  <textarea
                    placeholder="Tulis komentar..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <div className="comment-form__actions">
                    <div className="comment-form__tools">
                      <button type="button" className="comment-form__tool-btn" title="Unggah gambar">
                        <Image size={16} />
                      </button>
                      <button type="button" className="comment-form__tool-btn" title="Sisipkan link">
                        <Link2 size={16} />
                      </button>
                    </div>
                    <button type="submit" className="btn btn--primary btn--sm" disabled={!commentText.trim()}>
                      <Send size={14} />
                      Kirim
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="task-detail__sidebar">
          <div className="settings-section">
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
              Detail
            </h4>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <Activity size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Status
              </span>
              <span className={`badge ${statusBadgeClass[currentStatus]}`}>{taskStatusLabels[currentStatus]}</span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <Flag size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Prioritas
              </span>
              <span className={`badge badge--priority-${task.priority}`}>{priorityLabels[task.priority]}</span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <User size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Assignee
              </span>
              <span className="task-detail__info-value">
                {task.assignee ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <Avatar name={task.assignee.name} size="sm" />
                    {task.assignee.name}
                  </span>
                ) : (
                  <span style={{ color: 'var(--color-text-muted)' }}>Unassigned</span>
                )}
              </span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <User size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Reporter
              </span>
              <span className="task-detail__info-value">
                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <Avatar name={task.reporter.name} size="sm" />
                  {task.reporter.name}
                </span>
              </span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <Calendar size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Dibuat
              </span>
              <span className="task-detail__info-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                {new Date(task.createdAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div className="task-detail__info-row" style={{ borderBottom: 'none' }}>
              <span className="task-detail__info-label">
                <Calendar size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
                Diperbarui
              </span>
              <span className="task-detail__info-value" style={{ fontSize: 'var(--font-size-xs)' }}>
                {new Date(task.updatedAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
