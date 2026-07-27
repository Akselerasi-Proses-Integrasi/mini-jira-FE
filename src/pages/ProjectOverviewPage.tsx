import { useOutletContext } from 'react-router-dom';
import { Copy, Check, ExternalLink as LinkIcon, Code2, Layout, FileSpreadsheet, Link2, Users, Calendar, Shield, UserCheck } from 'lucide-react';
import { useState } from 'react';
import type { Project } from '../types';
import Avatar from '../components/ui/Avatar';
import { sprints, tasks } from '../data/mockData';

export default function ProjectOverviewPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const [copied, setCopied] = useState(false);

  const projectSprints = sprints.filter((s) => s.projectId === project.id);
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const doneTasks = projectTasks.filter((t) => t.status === 'done');

  const handleCopy = () => {
    navigator.clipboard.writeText(project.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const linkIcons: Record<string, React.ReactNode> = {
    github: <Code2 size={16} />,
    figma: <Layout size={16} />,
    sheets: <FileSpreadsheet size={16} />,
    other: <Link2 size={16} />,
  };

  const linkIconClasses: Record<string, string> = {
    github: 'external-link__icon--github',
    figma: 'external-link__icon--figma',
    sheets: 'external-link__icon--sheets',
    other: 'external-link__icon--other',
  };

  return (
    <div className="fade-in">
      {/* Stats Cards */}
      <div className="project-overview__meta">
        <div className="meta-card">
          <div className="meta-card__label">Kode Proyek</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className="meta-card__value" style={{ fontFamily: "'SF Mono', 'Fira Code', monospace" }}>
              {project.code}
            </span>
            <button
              onClick={handleCopy}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                borderRadius: 'var(--radius-sm)',
                color: copied ? 'var(--color-accent-dark)' : 'var(--color-text-muted)',
                transition: 'all var(--transition-fast)',
              }}
              title="Salin kode proyek"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        <div className="meta-card">
          <div className="meta-card__label">Anggota Tim</div>
          <div className="meta-card__value">{project.members.length}</div>
          <div className="meta-card__subtext">
            {project.members.filter((m) => m.role === 'team_leader').length > 0
              ? `${project.members.filter((m) => m.role === 'team_leader').length} Team Leader`
              : 'Tanpa Team Leader'}
          </div>
        </div>

        <div className="meta-card">
          <div className="meta-card__label">Sprint</div>
          <div className="meta-card__value">{projectSprints.length}</div>
          <div className="meta-card__subtext">
            {projectSprints.filter((s) => s.status === 'active').length} aktif
          </div>
        </div>

        <div className="meta-card">
          <div className="meta-card__label">Progres Task</div>
          <div className="meta-card__value">
            {projectTasks.length > 0 ? Math.round((doneTasks.length / projectTasks.length) * 100) : 0}%
          </div>
          <div className="meta-card__subtext">
            {doneTasks.length}/{projectTasks.length} selesai
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Project Info */}
        <div className="settings-section">
          <h3 className="settings-section__title">Informasi Proyek</h3>
          <div style={{ marginTop: 'var(--space-4)' }}>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <Calendar size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
                Periode
              </span>
              <span className="task-detail__info-value">
                {new Date(project.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                {' — '}
                {new Date(project.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <Shield size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
                Approval
              </span>
              <span className="task-detail__info-value">
                <span className={`badge ${project.approvalMode === 'default' ? 'badge--active' : 'badge--waiting'}`}>
                  {project.approvalMode === 'default' ? 'Default' : 'Restricted'}
                </span>
              </span>
            </div>
            <div className="task-detail__info-row">
              <span className="task-detail__info-label">
                <UserCheck size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
                Team Leader
              </span>
              <span className="task-detail__info-value">
                {project.hasTeamLeader ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
          </div>
        </div>

        {/* External Links */}
        <div className="settings-section">
          <h3 className="settings-section__title">Tautan Eksternal</h3>
          {project.externalLinks.length > 0 ? (
            <div className="external-links" style={{ marginTop: 'var(--space-4)' }}>
              {project.externalLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="external-link"
                >
                  <div className={`external-link__icon ${linkIconClasses[link.type]}`}>
                    {linkIcons[link.type]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="external-link__label">{link.label}</div>
                    <div className="external-link__url">{link.url}</div>
                  </div>
                  <LinkIcon size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                </a>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-4)' }}>
              Belum ada tautan eksternal.
            </p>
          )}
        </div>
      </div>

      {/* Members Preview */}
      <div className="settings-section" style={{ marginTop: 'var(--space-6)' }}>
        <h3 className="settings-section__title">Anggota Tim</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
          {project.members.map((member) => (
            <div
              key={member.user.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-3) var(--space-4)',
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border-light)',
              }}
            >
              <Avatar name={member.user.name} size="sm" />
              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{member.user.name}</div>
                <span
                  className={`badge ${
                    member.role === 'owner'
                      ? 'badge--owner'
                      : member.role === 'team_leader'
                      ? 'badge--leader'
                      : 'badge--member'
                  }`}
                  style={{ fontSize: '10px' }}
                >
                  {member.role === 'owner' ? 'Owner' : member.role === 'team_leader' ? 'Team Leader' : 'Member'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
