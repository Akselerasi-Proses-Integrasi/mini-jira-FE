import { useState } from 'react';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import {
  Calendar,
  Settings,
  CheckSquare,
  Square,
  Link as LinkIcon,
  FileText,
  File,
  Download,
  Send,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';
import type { Project, Sprint, Task, Comment } from '../types';
import { sprints as allSprints, tasks as allTasks, currentUser } from '../data/mockData';
import Modal from '../components/ui/Modal';

export default function SprintBoardPage() {
  const { projectId, sprintId } = useParams();
  const { project } = useOutletContext<{ project: Project }>();
  const navigate = useNavigate();
  const isReadOnly = project.status === 'closed';

  const sprintInitial = allSprints.find((s) => s.id === sprintId) || allSprints[0];
  const [sprint, setSprint] = useState<Sprint>(sprintInitial);
  const [tasksList, setTasksList] = useState<Task[]>(
    allTasks.filter((t) => t.sprintId === sprint.id || t.id === 't2' || t.id === 't5')
  );

  // Discussion comments state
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
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: sprint.name,
    startDate: sprint.startDate,
    endDate: sprint.endDate,
  });

  const toggleTaskDone = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isReadOnly) return;
    setTasksList((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, status: t.status === 'done' ? 'in_progress' : 'done' };
        }
        return t;
      })
    );
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const added: Comment = {
      id: 'dc_' + Date.now(),
      taskId: 'sprint-chat',
      author: currentUser,
      content: newComment.trim(),
      createdAt: now.toISOString(),
      timeString: timeStr,
    };
    setComments([...comments, added]);
    setNewComment('');
  };

  const handleSaveSprint = (e: React.FormEvent) => {
    e.preventDefault();
    setSprint({ ...sprint, name: editForm.name, startDate: editForm.startDate, endDate: editForm.endDate });
    setShowEditModal(false);
  };

  const formatDateRange = (start: string, end: string) => {
    try {
      const s = new Date(start);
      const e = new Date(end);
      const sDay = s.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      const eDay = e.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      return `${sDay} - ${eDay}`;
    } catch {
      return '24 Okt - 07 Nov';
    }
  };

  return (
    <div style={{ padding: '28px clamp(16px, 4vw, 36px)', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }} className="fade-in">
      {/* Breadcrumbs */}
      <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px', fontWeight: 500 }}>
        <Link to="/dashboard" style={{ color: '#6B7280', textDecoration: 'none' }}>
          Dasbor
        </Link>{' '}
        <span style={{ margin: '0 6px' }}>/</span>
        <Link to={`/project/${project.id}/overview`} style={{ color: '#4B5563', textDecoration: 'none' }}>
          {project.name}
        </Link>{' '}
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: '#000000', fontWeight: 600 }}>Sprint 1</span>
      </div>

      {/* Header Section */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#000000', margin: 0, letterSpacing: '-0.02em' }}>
              {sprint.name}
            </h1>
            <span
              style={{
                backgroundColor: '#DCFCE7',
                color: '#166534',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '12px',
                letterSpacing: '0.03em',
              }}
            >
              SEDANG BERJALAN
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B7280', fontSize: '13px', fontWeight: 500 }}>
            <Calendar size={15} />
            <span>{formatDateRange(sprint.startDate, sprint.endDate)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        {!isReadOnly && (
          <button
            onClick={() => setShowEditModal(true)}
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
            Edit Sprint
          </button>
        )}
      </div>

      {/* Two Column Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '28px',
          alignItems: 'start',
        }}
      >
        {/* LEFT COLUMN: Tasks, Notes, Attachments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Daftar Tugas Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#000000', margin: 0 }}>
                Daftar Tugas
              </h3>
              {!isReadOnly && (
                <button
                  onClick={() => navigate(`/project/${project.id}/overview`)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563EB',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  + Tambah Tugas
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasksList.map((task) => {
                const isDone = task.status === 'done';
                const isHigh = task.priority === 'high' || task.priority === 'critical';

                return (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/project/${project.id}/task/${task.id}`)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      backgroundColor: isDone ? '#F9FAFB' : '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#000000')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <button
                        onClick={(e) => toggleTaskDone(task.id, e)}
                        disabled={isReadOnly}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          cursor: isReadOnly ? 'default' : 'pointer',
                          color: isDone ? '#2563EB' : '#9CA3AF',
                          marginTop: '2px',
                          opacity: isReadOnly ? 0.7 : 1,
                        }}
                      >
                        {isDone ? <CheckSquare size={18} /> : <Square size={18} />}
                      </button>
                      <div>
                        <div
                          style={{
                            fontSize: '14px',
                            fontWeight: 700,
                            color: isDone ? '#6B7280' : '#111827',
                            textDecoration: isDone ? 'line-through' : 'none',
                            marginBottom: '4px',
                          }}
                        >
                          {task.title}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6B7280' }}>
                          {task.code} &bull; {task.creatorTeam || 'Backend Ops'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: isHigh ? '#FEE2E2' : '#FEF3C7',
                          color: isHigh ? '#991B1B' : '#92400E',
                        }}
                      >
                        {isHigh ? 'Prioritas Tinggi' : 'Prioritas Sedang'}
                      </span>

                      {task.assignee && (
                        <div
                          title={task.assignee.name}
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            backgroundColor: '#000000',
                            color: '#FFFFFF',
                            fontSize: '11px',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {task.assignee.avatar}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Catatan Sprint Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#000000', marginBottom: '14px' }}>
              Catatan Sprint
            </h3>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 14px',
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                borderRadius: '4px',
              }}
            >
              <LinkIcon size={16} color="#4B5563" style={{ flexShrink: 0 }} />
              <a
                href="https://www.figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: '13px',
                  color: '#2563EB',
                  textDecoration: 'underline',
                  wordBreak: 'break-all',
                }}
              >
                https://www.figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira?node-id=1-436&amp;t=6tVNlqqW2mJ1RdnY-0
              </a>
            </div>
          </div>

          {/* Lampiran Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: '6px',
              padding: '24px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#000000', marginBottom: '14px' }}>
              Lampiran (2)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '4px',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#000000')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={18} color="#EF4444" />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Mockup-v1.pdf</div>
                    <div style={{ fontSize: '11px', color: '#6B7280' }}>2.4 MB</div>
                  </div>
                </div>
                <button
                  onClick={() => alert('Mengunduh berkas: Mockup-v1.pdf')}
                  style={{ background: 'none', border: 'none', color: '#4B5563', cursor: 'pointer', padding: '4px' }}
                  title="Unduh"
                >
                  <Download size={16} />
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '4px',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#000000')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <File size={18} color="#2563EB" />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Specs-Backend.docx</div>
                    <div style={{ fontSize: '11px', color: '#6B7280' }}>1.1 MB</div>
                  </div>
                </div>
                <button
                  onClick={() => alert('Mengunduh berkas: Specs-Backend.docx')}
                  style={{ background: 'none', border: 'none', color: '#4B5563', cursor: 'pointer', padding: '4px' }}
                  title="Unduh"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Diskusi Tim (Collaboration Engine) */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '6px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minHeight: '620px',
          }}
        >
          <div style={{ marginBottom: '20px', borderBottom: '1px solid #F3F4F6', paddingBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#000000', marginBottom: '4px' }}>
              Diskusi Tim
            </h3>
            <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>
              Ruang obrolan khusus untuk koordinasi internal sprint ini.
            </p>
          </div>

          {/* Comments List */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              overflowY: 'auto',
              maxHeight: '420px',
              marginBottom: '20px',
              paddingRight: '4px',
            }}
          >
            {comments.map((c) => {
              const isMe = c.author.id === currentUser.id;

              return (
                <div key={c.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: isMe ? '#000000' : '#E5E7EB',
                      color: isMe ? '#FFFFFF' : '#374151',
                      fontSize: '12px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {c.author.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                        {c.author.name}
                      </span>
                      <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                        {c.timeString || '09:41 AM'}
                      </span>
                    </div>
                    <div
                      style={{
                        backgroundColor: isMe ? '#F3F4F6' : '#F9FAFB',
                        border: '1px solid #E5E7EB',
                        padding: '10px 14px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        color: '#111827',
                        lineHeight: 1.4,
                      }}
                    >
                      {c.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* New Comment Form */}
          {isReadOnly ? (
            <div style={{ marginTop: 'auto', padding: '16px', textAlign: 'center', color: '#6B7280', fontSize: '13px', backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '6px' }}>
              Proyek dalam status Closed. Form diskusi telah dinonaktifkan (Read-Only).
            </div>
          ) : (
            <form onSubmit={handleSendComment} style={{ marginTop: 'auto' }}>
              <div
                style={{
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  backgroundColor: '#FFFFFF',
                  transition: 'border-color 0.2s',
                }}
              >
                <textarea
                  placeholder="Tulis pesan untuk tim..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    fontSize: '13px',
                    resize: 'none',
                    fontFamily: 'inherit',
                    color: '#111827',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      backgroundColor: '#000000',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: newComment.trim() ? 'pointer' : 'not-allowed',
                      opacity: newComment.trim() ? 1 : 0.5,
                      transition: 'all 0.15s',
                    }}
                  >
                    Kirim &rarr;
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Edit Sprint Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Sprint"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowEditModal(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleSaveSprint}>
              Simpan Perubahan
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveSprint}>
          <div className="form-group">
            <label className="form-label">Nama Sprint</label>
            <input
              className="form-input"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Tanggal Mulai</label>
              <input
                type="date"
                className="form-input"
                value={editForm.startDate}
                onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Selesai</label>
              <input
                type="date"
                className="form-input"
                value={editForm.endDate}
                onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
