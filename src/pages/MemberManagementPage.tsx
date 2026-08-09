import { useOutletContext, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Archive, ArrowLeft, KeyRound, Mail, MoreHorizontal, UserPlus, Shield, ShieldOff, UserMinus } from 'lucide-react';
import type { Project, ProjectMember } from '../types';
import { useAppContext } from '../context/AppContext';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import { hasPermission } from '../utils/rbac';

export default function MemberManagementPage() {
  const { project, currentUserRole } = useOutletContext<{ project: Project, currentUserRole: import('../types').UserRole }>();
  const { projects, setProjects } = useAppContext();
  const navigate = useNavigate();
  const [members, setMembers] = useState<ProjectMember[]>(project.members);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const isClosed = project.status === 'closed';

  const canManageMembers = hasPermission(currentUserRole, 'MANAGE_MEMBERS');

  const persistMembers = (nextMembers: ProjectMember[]) => {
    setMembers(nextMembers);
    setProjects(projects.map((item) => (item.id === project.id ? { ...item, members: nextMembers } : item)));
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (isClosed || !inviteEmail.trim()) return;
    const email = inviteEmail.trim();
    const name = email.split('@')[0].replace('.', ' ');
    const formattedName = name
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    const invited: ProjectMember = {
      user: {
        id: 'u_' + Date.now(),
        name: formattedName,
        email,
        avatar: formattedName.charAt(0).toUpperCase(),
      },
      role: 'member',
      joinedAt: new Date().toISOString().split('T')[0],
    };
    persistMembers([...members, invited]);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const toggleLeader = (member: ProjectMember) => {
    const nextRole = member.role === 'team_leader' ? 'member' : 'team_leader';
    persistMembers(members.map((item) => (item.user.id === member.user.id ? { ...item, role: nextRole } : item)));
    setActiveMenu(null);
  };

  const removeMember = (member: ProjectMember) => {
    persistMembers(members.filter((item) => item.user.id !== member.user.id));
    setActiveMenu(null);
  };

  const roleOrder = { owner: 0, team_leader: 1, member: 2 };
  const sortedMembers = [...members].sort((a, b) => roleOrder[a.role] - roleOrder[b.role]);

  return (
    <div className="system-page fade-in">
      <div className="page-header">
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
          <h2>User & Role Management</h2>
          <p>Kelola invite email, join by code, dan penetapan Team Leader sesuai FR-URM.</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowInviteModal(true)} disabled={isClosed || !canManageMembers}>
          <UserPlus size={16} />
          Undang Anggota
        </button>
      </div>

      {isClosed && (
        <div className="readonly-banner">
          <Archive size={18} />
          <div>
            <strong>Project Closed - Role Read Only</strong>
            <span>Undangan dan perubahan role dikunci karena proyek sudah masuk arsip.</span>
          </div>
        </div>
      )}

      <div className="module-grid">
        <section className="module-card">
          <div className="module-card__header">
            <h3 className="module-card__title">Invite via Email</h3>
            <Mail size={18} />
          </div>
          <p className="system-panel__description">
            Owner atau Team Leader mengundang pengguna langsung sebagai Member proyek.
          </p>
          <button className="btn btn--primary mt-4" onClick={() => setShowInviteModal(true)} disabled={isClosed || !canManageMembers}>
            <UserPlus size={16} />
            Kirim Invite
          </button>
        </section>
        <section className="module-card">
          <div className="module-card__header">
            <h3 className="module-card__title">Join by Code</h3>
            <KeyRound size={18} />
          </div>
          <p className="system-panel__description">
            Pengguna dapat bergabung dengan kode proyek unik yang di-generate saat proyek dibuat.
          </p>
          <div className="metric-card mt-4">
            <div className="metric-card__value">{project.code}</div>
            <div className="metric-card__label">Kode Proyek</div>
          </div>
        </section>
      </div>

      <div className="settings-section" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 160px 140px 80px',
            gap: 'var(--space-4)',
            padding: 'var(--space-3) var(--space-5)',
            background: 'var(--color-bg)',
            borderBottom: '1px solid var(--color-border)',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          <span>Anggota</span>
          <span>Peran</span>
          <span>Bergabung</span>
          <span></span>
        </div>

        <div className="members-list">
          {sortedMembers.map((member) => (
            <div
              key={member.user.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 160px 140px 80px',
                gap: 'var(--space-4)',
                alignItems: 'center',
                padding: 'var(--space-4) var(--space-5)',
                borderBottom: '1px solid var(--color-border-light)',
                transition: 'background var(--transition-fast)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              {/* User Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <Avatar name={member.user.name} size="md" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-base)' }}>{member.user.name}</div>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
                    {member.user.email}
                  </div>
                </div>
              </div>

              {/* Role Badge */}
              <div>
                <span
                  className={`badge ${
                    member.role === 'owner'
                      ? 'badge--owner'
                      : member.role === 'team_leader'
                      ? 'badge--leader'
                      : 'badge--member'
                  }`}
                >
                  {member.role === 'owner' ? 'Owner' : member.role === 'team_leader' ? 'Team Leader' : 'Member'}
                </span>
              </div>

              {/* Joined Date */}
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
                {new Date(member.joinedAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </div>

              {/* Actions */}
              <div style={{ position: 'relative' }}>
                {canManageMembers && member.role !== 'owner' && (
                  <>
                    <button
                      className="topbar__icon-btn"
                      disabled={isClosed}
                      onClick={() => setActiveMenu(activeMenu === member.user.id ? null : member.user.id)}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                    {activeMenu === member.user.id && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          width: 200,
                          background: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          boxShadow: 'var(--shadow-lg)',
                          zIndex: 10,
                          overflow: 'hidden',
                          animation: 'slideUp 0.15s ease',
                        }}
                      >
                        {project.hasTeamLeader && (
                          <button
                            style={{
                              width: '100%',
                              padding: '10px 14px',
                              textAlign: 'left',
                              fontSize: 'var(--font-size-sm)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                            }}
                            onClick={() => {
                              if (!isClosed) toggleLeader(member);
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            {member.role === 'team_leader' ? (
                              <>
                                <ShieldOff size={14} /> Cabut Team Leader
                              </>
                            ) : (
                              <>
                                <Shield size={14} /> Jadikan Team Leader
                              </>
                            )}
                          </button>
                        )}
                        <button
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            textAlign: 'left',
                            fontSize: 'var(--font-size-sm)',
                            color: 'var(--color-danger)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                          }}
                          onClick={() => {
                            if (!isClosed) removeMember(member);
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                        >
                          <UserMinus size={14} /> Keluarkan
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="Undang Anggota via Email"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowInviteModal(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={handleInvite} disabled={!inviteEmail.trim()}>
              <Mail size={16} />
              Kirim Undangan
            </button>
          </>
        }
      >
        <form onSubmit={handleInvite}>
          <div className="form-group">
            <label className="form-label">Alamat Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="contoh@email.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
            <p className="form-hint">Undangan akan dikirim ke email ini untuk bergabung sebagai Member.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
