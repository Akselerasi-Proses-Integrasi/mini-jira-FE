import React, { useState } from 'react';
import { useOutletContext, useNavigate, Link } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  CalendarDays,
  Link2,
  Plus,
  Settings,
  Target,
  Trash2,
  Users,
  LayoutList,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ReactNode } from 'react';
import type { Project, Sprint, ExternalLink } from '../types';
import Modal from '../components/ui/Modal';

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

  const projectSprints = sprints.filter((s) => s.projectId === project.id);
  const isClosed       = project.status === 'closed';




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
      startDate: newSprint.startDate || '',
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
                      padding: '4px 10px', borderRadius: isClosed ? 6 : '6px 0 0 6px',
                      fontSize: 12, fontWeight: 600, color: '#374151',
                      background: '#F3F4F6', border: '1px solid #E5E7EB',
                      borderRight: isClosed ? undefined : 'none', textDecoration: 'none',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#E5E7EB')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#F3F4F6')}
                  >
                    {iconMap[link.type]} {link.label}
                  </a>
                  {/* Hide delete button when closed (FR-PMS-08) */}
                  {!isClosed && (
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
                  )}
                </div>
              );
            })}

            {/* Add Link button / inline form — hidden when closed (FR-PMS-08) */}
            {!isClosed && (
              <>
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
              </>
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

      {/* ── Sprint List ─────────────────────────────────────────────────────── */}
      <div style={{ marginTop: 24 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, marginBottom: 16 }}>
          <LayoutList size={18} />
          Daftar Sprint
        </h3>

        {projectSprints.length === 0 ? (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            background: '#F9FAFB',
            border: '1px dashed #E5E7EB',
            borderRadius: 8,
            color: '#6B7280',
          }}>
            Belum ada sprint di proyek ini.
            {!isClosed && (
              <div style={{ marginTop: 12 }}>
                <button className="btn btn--primary" onClick={() => setShowCreateSprint(true)}>
                  <Plus size={15} /> Buat Sprint Pertama
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 16,
          }}>
            {projectSprints.map((sprint) => {
              const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
              const doneCount   = sprintTasks.filter((t) => t.status === 'done').length;
              const pct         = sprintTasks.length > 0 ? Math.round((doneCount / sprintTasks.length) * 100) : 0;
              
              // Status Styling
              let statusLabel = 'Belum Mulai';
              let statusColor = '#6B7280';
              let statusBg    = '#F3F4F6';

              if (sprint.status === 'active') {
                statusLabel = 'Berjalan';
                statusColor = '#1D4ED8';
                statusBg    = '#DBEAFE';
              } else if (sprint.status === 'completed') {
                statusLabel = 'Selesai';
                statusColor = '#15803D';
                statusBg    = '#DCFCE7';
              }

              return (
                <div
                  key={sprint.id}
                  className="card"
                  onClick={() => navigate(`/project/${project.id}/sprints/${sprint.id}/board`)}
                  style={{
                    padding: 20,
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s, transform 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>
                        {sprint.name}
                      </h4>
                      <span style={{
                        padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600,
                        backgroundColor: statusBg, color: statusColor, whiteSpace: 'nowrap'
                      }}>
                        {statusLabel}
                      </span>
                    </div>

                    {sprint.goal && (
                      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 6, lineHeight: 1.4 }}>
                        <Target size={14} style={{ marginTop: 2, flexShrink: 0, color: '#9CA3AF' }} />
                        {sprint.goal}
                      </p>
                    )}

                    {(sprint.startDate || sprint.endDate) && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6B7280', marginBottom: 16 }}>
                        <CalendarDays size={13} />
                        <span>{sprint.startDate || '-'} s/d {sprint.endDate || '-'}</span>
                      </div>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginTop: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6B7280', marginBottom: 6, fontWeight: 500 }}>
                      <span>Progress Tasks ({doneCount}/{sprintTasks.length})</span>
                      <span>{pct}%</span>
                    </div>
                    <div style={{ height: 6, backgroundColor: '#E5E7EB', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${pct}%`,
                        backgroundColor: pct === 100 ? '#22C55E' : '#3B82F6',
                        borderRadius: 99,
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
              <label className="form-label">Tanggal Mulai <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85em', fontWeight: 'normal' }}>(Opsional)</span></label>
              <input type="date" className="form-input" value={newSprint.startDate}
                onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Selesai <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85em', fontWeight: 'normal' }}>(Opsional)</span></label>
              <input type="date" className="form-input" value={newSprint.endDate}
                onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>

    </div>
  );
}
