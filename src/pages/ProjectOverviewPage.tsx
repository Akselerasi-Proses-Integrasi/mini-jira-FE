import React, { useState, useRef } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  CalendarDays,
  GripVertical,
  Link2,
  Plus,
  Settings,
  Target,
  Trash2,
  Users,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ReactNode } from 'react';
import type { Project, Sprint, SprintBoardStatus, ExternalLink } from '../types';
import Modal from '../components/ui/Modal';

// ─── Column definitions ────────────────────────────────────────────────────────
type Column = {
  id: SprintBoardStatus;
  label: string;
  dot: string;
  description: string;
};

const COLUMNS: Column[] = [
  { id: 'todo',             label: 'TO DO',            dot: '#9CA3AF', description: 'Sprint baru dibuat dan belum dimulai.' },
  { id: 'in_progress',      label: 'IN PROGRESS',      dot: '#3B82F6', description: 'Sprint sedang berjalan.' },
  { id: 'blocked',          label: 'BLOCKED',          dot: '#EF4444', description: 'Sprint mengalami kendala/hambatan.' },
  { id: 'waiting_approval', label: 'WAITING APPROVAL', dot: '#F59E0B', description: 'Sprint selesai, menunggu verifikasi.' },
  { id: 'done',             label: 'DONE',             dot: '#22C55E', description: 'Sprint telah selesai sepenuhnya.' },
];

function defaultBoardStatus(status: string): SprintBoardStatus {
  if (status === 'active')    return 'in_progress';
  if (status === 'completed') return 'done';
  return 'todo';
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function ProjectOverviewPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const { tasks, sprints, setSprints, projects, setProjects } = useAppContext();
  const navigate = useNavigate();

  const [showCreateSprint, setShowCreateSprint] = useState(false);
  const [newSprint, setNewSprint] = useState({ name: '', goal: '', startDate: '', endDate: '' });

  // External links state
  const [externalLinks, setExternalLinks] = useState<ExternalLink[]>(project.externalLinks ?? []);
  const [showAddLink, setShowAddLink] = useState(false);
  const [newLink, setNewLink] = useState({ label: '', url: '', type: 'other' as ExternalLink['type'] });

  const handleAddLink = () => {
    if (!newLink.url.trim()) return;
    const link: ExternalLink = {
      id: 'el_' + Date.now(),
      label: newLink.label || newLink.url,
      url: newLink.url.startsWith('http') ? newLink.url : 'https://' + newLink.url,
      type: newLink.type,
    };
    const updated = [...externalLinks, link];
    setExternalLinks(updated);
    setProjects(projects.map(p => p.id === project.id ? { ...p, externalLinks: updated } : p));
    setNewLink({ label: '', url: '', type: 'other' });
    setShowAddLink(false);
  };

  const handleRemoveLink = (id: string) => {
    const updated = externalLinks.filter(l => l.id !== id);
    setExternalLinks(updated);
    setProjects(projects.map(p => p.id === project.id ? { ...p, externalLinks: updated } : p));
  };

  // Drag state
  const dragId = useRef<string | null>(null);
  const [dragOver, setDragOver] = useState<SprintBoardStatus | null>(null);

  const projectSprints = sprints.filter((s) => s.projectId === project.id);
  const isClosed       = project.status === 'closed';

  const getBoardStatus = (s: Sprint): SprintBoardStatus =>
    s.boardStatus ?? defaultBoardStatus(s.status);

  const updateBoardStatus = (sprintId: string, col: SprintBoardStatus) => {
    setSprints((prev) =>
      prev.map((s) => (s.id === sprintId ? { ...s, boardStatus: col } : s))
    );
  };

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const onDragStart = (e: React.DragEvent, sprintId: string) => {
    dragId.current = sprintId;
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, colId: SprintBoardStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(colId);
  };

  const onDrop = (e: React.DragEvent, colId: SprintBoardStatus) => {
    e.preventDefault();
    if (dragId.current && !isClosed) updateBoardStatus(dragId.current, colId);
    dragId.current = null;
    setDragOver(null);
  };

  const onDragEnd = () => {
    dragId.current = null;
    setDragOver(null);
  };

  // ── Create handlers ────────────────────────────────────────────────────────
  const handleCreateSprint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSprint.name.trim() || isClosed) return;
    const created: Sprint = {
      id: 'sp' + Date.now(),
      projectId: project.id,
      name: newSprint.name.trim(),
      goal: newSprint.goal || undefined,
      status: 'planning',
      boardStatus: 'todo',
      startDate: newSprint.startDate || new Date().toISOString().split('T')[0],
      endDate: newSprint.endDate || '',
      tasks: [],
    };
    setSprints((prev) => [...prev, created]);
    setShowCreateSprint(false);
    setNewSprint({ name: '', goal: '', startDate: '', endDate: '' });
  };


  return (
    <div className="page-container page-container--wide system-page fade-in">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/dashboard">Dasbor</Link>
        <span className="breadcrumb__sep">/</span>
        <span>{project.name}</span>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">Project Control</span>
      </nav>

      {/* Header */}
      <div className="page-header" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div className="page-header__info" style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: '1px solid #E5E7EB',
                borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, color: '#6B7280',
              }}
            >
              <ArrowLeft size={13} /> Kembali
            </button>
          </div>
          <h2>{project.name}</h2>
          <p>{project.description}</p>

          {/* External Links Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 }}>
            {externalLinks.map((link) => {
              const iconMap: Record<ExternalLink['type'], ReactNode> = {
                github: <Link2 size={12} />,
                figma: <span style={{ fontSize: 11, fontWeight: 800 }}>F</span>,
                sheets: <span style={{ fontSize: 11, fontWeight: 800 }}>S</span>,
                other: <Link2 size={12} />,
              };
              return (
                <div key={link.id} style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '4px 10px', borderRadius: '6px 0 0 6px',
                      fontSize: 12, fontWeight: 600, color: '#374151',
                      background: '#F3F4F6', border: '1px solid #E5E7EB',
                      borderRight: 'none', textDecoration: 'none',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#E5E7EB')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#F3F4F6')}
                  >
                    {iconMap[link.type]} {link.label}
                  </a>
                  <button
                    onClick={() => handleRemoveLink(link.id)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: 26, height: '100%', padding: '4px 0',
                      background: '#F3F4F6', border: '1px solid #E5E7EB', borderRadius: '0 6px 6px 0',
                      cursor: 'pointer', color: '#9CA3AF',
                    }}
                    title="Hapus link"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              );
            })}

            {/* Add Link button / inline form */}
            {showAddLink ? (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
                background: '#F9FAFB', border: '1px solid #E5E7EB',
                borderRadius: 8, padding: '6px 10px',
              }}>
                <select
                  value={newLink.type}
                  onChange={e => setNewLink(p => ({ ...p, type: e.target.value as ExternalLink['type'] }))}
                  style={{ fontSize: 12, border: '1px solid #E5E7EB', borderRadius: 4, padding: '3px 6px', outline: 'none' }}
                >
                  <option value="other">Other</option>
                  <option value="github">GitHub</option>
                  <option value="figma">Figma</option>
                  <option value="sheets">Sheets</option>
                </select>
                <input
                  placeholder="Label (opsional)"
                  value={newLink.label}
                  onChange={e => setNewLink(p => ({ ...p, label: e.target.value }))}
                  style={{ fontSize: 12, border: '1px solid #E5E7EB', borderRadius: 4, padding: '3px 8px', outline: 'none', width: 110 }}
                />
                <input
                  placeholder="https://..."
                  value={newLink.url}
                  onChange={e => setNewLink(p => ({ ...p, url: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleAddLink()}
                  style={{ fontSize: 12, border: '1px solid #E5E7EB', borderRadius: 4, padding: '3px 8px', outline: 'none', width: 160 }}
                />
                <button onClick={handleAddLink} style={{ fontSize: 12, fontWeight: 700, background: '#111827', color: '#fff', border: 'none', borderRadius: 4, padding: '3px 10px', cursor: 'pointer' }}>Tambah</button>
                <button onClick={() => setShowAddLink(false)} style={{ fontSize: 12, background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer' }}>✕</button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddLink(true)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                  background: 'none', border: '1px dashed #D1D5DB', color: '#6B7280', cursor: 'pointer',
                }}
              >
                <Link2 size={12} /> Tambah Tautan
              </button>
            )}
          </div>
        </div>
        <div className="page-header__actions">
          <button className="btn btn--primary" onClick={() => navigate(`/project/${project.id}/members`)}>
            <Users size={15} /> Tim
          </button>
          <button className="btn btn--primary" onClick={() => setShowCreateSprint(true)} disabled={isClosed}>
            <Plus size={15} /> Tambah Sprint
          </button>
          <button className="btn btn--primary" onClick={() => navigate(`/project/${project.id}/settings`)}>
            <Settings size={15} /> Settings
          </button>
        </div>
      </div>

      {isClosed && (
        <div className="readonly-banner">
          <Archive size={18} />
          <div>
            <strong>Project Closed - Read Only</strong>
            <span>Sprint dan task dikunci. Buka kembali proyek dari Settings.</span>
          </div>
        </div>
      )}

      {/* Drag hint */}
      {!isClosed && (
        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
          <GripVertical size={12} style={{ display: 'inline', verticalAlign: -2 }} /> Seret sprint untuk mengubah status · Klik sprint untuk membuka detail
        </p>
      )}

      {/* ── 5-Column Sprint Kanban ───────────────────────────────────────────── */}
      <div className="system-kanban" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        {COLUMNS.map((col) => {
          const colSprints = projectSprints.filter((s) => getBoardStatus(s) === col.id);
          const isOver = dragOver === col.id;

          return (
            <div
              key={col.id}
              className="kanban__column"
              onDragOver={(e) => onDragOver(e, col.id)}
              onDrop={(e) => onDrop(e, col.id)}
              style={{
                outline: isOver ? `2px dashed ${col.dot}` : undefined,
                outlineOffset: '-3px',
                borderRadius: 'var(--radius-md)',
                transition: 'outline 0.12s',
              }}
            >
              {/* Column header */}
              <div className="kanban__column-header">
                <div className="kanban__column-title">
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    backgroundColor: col.dot, display: 'inline-block',
                    marginRight: 6, flexShrink: 0,
                  }} />
                  <span>{col.label}</span>
                </div>
                <span className="kanban__column-count">{colSprints.length}</span>
              </div>
              <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', lineHeight: 1.4 }}>
                {col.description}
              </p>

              {/* Sprint cards */}
              <div className="kanban__column-body">
                {colSprints.map((sprint) => {
                  const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
                  const doneCount   = sprintTasks.filter((t) => t.status === 'done').length;
                  const pct         = sprintTasks.length > 0 ? Math.round((doneCount / sprintTasks.length) * 100) : 0;

                  return (
                    <div
                      key={sprint.id}
                      draggable={!isClosed}
                      onDragStart={(e) => onDragStart(e, sprint.id)}
                      onDragEnd={onDragEnd}
                      className="kanban__card"
                      style={{
                        borderLeft: `3px solid ${col.dot}`,
                        cursor: isClosed ? 'pointer' : 'grab',
                        padding: '12px 14px',
                        transition: 'box-shadow 0.15s, opacity 0.15s',
                      }}
                      onClick={() => navigate(`/project/${project.id}/sprints/${sprint.id}/board`)}
                    >
                      {/* Drag handle + name */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                        {!isClosed && (
                          <GripVertical
                            size={14}
                            style={{ color: 'var(--color-text-muted)', marginTop: 2, flexShrink: 0 }}
                          />
                        )}
                        <h4 className="kanban__card-title" style={{ margin: 0, flex: 1 }}>
                          {sprint.name}
                        </h4>
                      </div>

                      {sprint.goal && (
                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', margin: '4px 0 0 0', display: 'flex', alignItems: 'flex-start', gap: 4 }}>
                          <Target size={11} style={{ marginTop: 2, flexShrink: 0 }} />
                          {sprint.goal}
                        </p>
                      )}

                      {(sprint.startDate || sprint.endDate) && (
                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <CalendarDays size={11} />
                          {sprint.startDate}{sprint.endDate ? ` → ${sprint.endDate}` : ''}
                        </p>
                      )}

                      {/* Progress */}
                      <div style={{ marginTop: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--color-text-muted)', marginBottom: 4 }}>
                          <span>{doneCount}/{sprintTasks.length} task</span>
                          <span>{pct}%</span>
                        </div>
                        <div style={{ height: 4, backgroundColor: 'var(--color-border)', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, backgroundColor: col.dot, borderRadius: 99, transition: 'width 0.3s' }} />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colSprints.length === 0 && (
                  <div style={{
                    padding: 'var(--space-6) var(--space-3)',
                    textAlign: 'center',
                    color: 'var(--color-text-muted)',
                    fontSize: 'var(--font-size-xs)',
                    border: '1px dashed var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                  }}>
                    Kosong
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Create Sprint Modal ──────────────────────────────────────────────── */}
      <Modal
        isOpen={showCreateSprint}
        onClose={() => setShowCreateSprint(false)}
        title="Tambah Sprint Baru"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCreateSprint(false)}>Batal</button>
            <button className="btn btn--primary"   onClick={handleCreateSprint}>Simpan Sprint</button>
          </>
        }
      >
        <form onSubmit={handleCreateSprint}>
          <div className="form-group">
            <label className="form-label">Nama Sprint <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input className="form-input" placeholder="Contoh: Sprint 3 — Fitur Pembayaran"
              value={newSprint.name} onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Sprint Goal</label>
            <textarea className="form-input" rows={2} placeholder="Tujuan utama sprint ini..."
              value={newSprint.goal} onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Tanggal Mulai</label>
              <input type="date" className="form-input" value={newSprint.startDate}
                onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Selesai</label>
              <input type="date" className="form-input" value={newSprint.endDate}
                onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>

    </div>
  );
}
