import { useOutletContext } from 'react-router-dom';
import { useState } from 'react';
import { Mail, MoreHorizontal, UserPlus, Shield, ShieldOff, UserMinus } from 'lucide-react';
import type { Project, ProjectMember } from '../types';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';

export default function MemberManagementPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Undangan dikirim ke ${inviteEmail}`);
    setInviteEmail('');
    setShowInviteModal(false);
  };

  const roleOrder = { owner: 0, team_leader: 1, member: 2 };
  const sortedMembers = [...project.members].sort((a, b) => roleOrder[a.role] - roleOrder[b.role]);

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>Anggota Tim</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            {project.members.length} anggota terdaftar
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowInviteModal(true)}>
          <UserPlus size={16} />
          Undang Anggota
        </button>
      </div>

      {/* Members Table */}
      <div className="settings-section" style={{ padding: 0, overflow: 'hidden' }}>
        {/* Table Header */}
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

        {/* Member Rows */}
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
                {member.role !== 'owner' && (
                  <>
                    <button
                      className="topbar__icon-btn"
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
                              setActiveMenu(null);
                              alert(
                                member.role === 'team_leader'
                                  ? `${member.user.name} dicabut sebagai Team Leader`
                                  : `${member.user.name} ditetapkan sebagai Team Leader`
                              );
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
                            setActiveMenu(null);
                            alert(`${member.user.name} dikeluarkan dari proyek`);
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
