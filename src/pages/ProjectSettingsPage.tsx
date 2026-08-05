import { useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import type { Project, ProjectMember, UserRole } from '../types';
import { tasks as allTasks } from '../data/mockData';

export default function ProjectSettingsPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const [status, setStatus] = useState<'active' | 'closed'>(project.status);
  const [hasTeamLeader, setHasTeamLeader] = useState<boolean>(project.hasTeamLeader);
  const [approvalMode, setApprovalMode] = useState<'default' | 'restricted'>(project.approvalMode);
  const [members, setMembers] = useState<ProjectMember[]>(project.members);
  const [inviteEmail, setInviteEmail] = useState('');

  const isReadOnly = status === 'closed';

  const handleSave = () => {
    alert('Pengaturan proyek dan manajemen tim berhasil disimpan!');
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const email = inviteEmail.trim();
    const name = email.split('@')[0].replace('.', ' ');
    const formattedName = name
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    
    const newMember: ProjectMember = {
      user: {
        id: 'u_' + Date.now(),
        name: formattedName,
        email: email,
        avatar: formattedName.charAt(0).toUpperCase(),
      },
      role: 'member',
      joinedAt: new Date().toISOString().split('T')[0],
    };
    setMembers([...members, newMember]);
    setInviteEmail('');
  };

  const handleRemoveMember = (userId: string) => {
    if (members.length <= 1) {
      alert('Proyek minimal harus memiliki 1 anggota.');
      return;
    }
    setMembers(members.filter((m) => m.user.id !== userId));
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    if (isReadOnly) return;
    setMembers(
      members.map((m) => {
        if (m.user.id === userId) {
          return { ...m, role: newRole };
        }
        return m;
      })
    );
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as 'active' | 'closed';
    if (newStatus === 'closed') {
      const projectTasks = allTasks.filter(t => t.projectId === project.id);
      const hasUnfinishedTasks = projectTasks.some(t => t.status !== 'done');
      
      if (hasUnfinishedTasks) {
        const confirmClose = window.confirm(
          'Terdapat task yang belum selesai (Done). Apakah Anda yakin ingin menutup proyek ini? Seluruh task, sprint, dan komentar akan diubah menjadi Read-Only.'
        );
        if (!confirmClose) {
          return;
        }
      }
    }
    setStatus(newStatus);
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
        <span style={{ color: '#000000', fontWeight: 600 }}>Pengaturan</span>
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
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#000000', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Pengaturan Proyek &amp; Manajemen Tim
          </h1>
          <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>
            Kelola konfigurasi dasar proyek, peran akses, dan anggota tim yang bertugas.
          </p>
        </div>

        <button
          onClick={handleSave}
          style={{
            padding: '10px 20px',
            backgroundColor: '#000000',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 700,
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          Simpan Perubahan
        </button>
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
        {/* LEFT COLUMN: Konfigurasi Umum */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '6px',
            padding: '28px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#000000', marginBottom: '24px', letterSpacing: '-0.01em' }}>
            Konfigurasi Umum
          </h3>

          {/* STATUS PROYEK */}
          <div style={{ marginBottom: '24px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              STATUS PROYEK
            </label>
            <select
              value={status}
              onChange={handleStatusChange}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid #D1D5DB',
                borderRadius: '4px',
                outline: 'none',
                color: status === 'active' ? '#166534' : '#374151',
                backgroundColor: status === 'active' ? '#F0FDF4' : '#F3F4F6',
                cursor: 'pointer',
              }}
            >
              <option value="active">Aktif &mdash; Proyek sedang berjalan</option>
              <option value="closed">Tutup &mdash; Proyek selesai atau dibatalkan</option>
            </select>
          </div>

          {/* PERAN KETUA TIM (TEAM LEADER) */}
          <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #F3F4F6' }}>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '12px',
              }}
            >
              PERAN KETUA TIM (TEAM LEADER)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>
                  Aktifkan Peran Ketua Tim
                </div>
                <div style={{ fontSize: '12px', color: '#6B7280' }}>
                  Izinkan penunjukan lead khusus untuk mengelola sprint.
                </div>
              </div>
              <div
                onClick={() => !isReadOnly && setHasTeamLeader(!hasTeamLeader)}
                style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: hasTeamLeader ? (isReadOnly ? '#9CA3AF' : '#3B82F6') : '#E5E7EB',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: isReadOnly ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s',
                  flexShrink: 0,
                  opacity: isReadOnly ? 0.7 : 1,
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '3px',
                    left: hasTeamLeader ? '23px' : '3px',
                    transition: 'left 0.2s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* APPROVAL MODE */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              APPROVAL MODE
            </label>
            <select
              value={approvalMode}
              onChange={(e) => setApprovalMode(e.target.value as 'default' | 'restricted')}
              disabled={isReadOnly}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: '1px solid #D1D5DB',
                borderRadius: '4px',
                outline: 'none',
                color: isReadOnly ? '#9CA3AF' : '#111827',
                backgroundColor: isReadOnly ? '#F9FAFB' : '#FFFFFF',
                cursor: isReadOnly ? 'not-allowed' : 'pointer',
              }}
            >
              <option value="restricted">Restricted &mdash; Hanya Owner dan Team Leader yang dapat menyetujui task.</option>
              <option value="default">Default &mdash; Member dapat melakukan approve sendiri secara mandiri.</option>
            </select>
            <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '8px', lineHeight: 1.4 }}>
              {approvalMode === 'restricted'
                ? 'Pada mode ini, setiap task yang diselesaikan member akan masuk status "Waiting Approval" dan memerlukan validasi dari atasan.'
                : 'Pada mode default, seluruh anggota tim memiliki hak akses penuh untuk menandai task sebagai "Done".'}
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Manajemen Tim */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '6px',
            padding: '28px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Card Header Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#000000', margin: 0, letterSpacing: '-0.01em' }}>
              Manajemen Tim
            </h3>
            <span
              style={{
                backgroundColor: '#F3F4F6',
                color: '#4B5563',
                fontSize: '12px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '12px',
              }}
            >
              {members.length} Anggota
            </span>
          </div>

          {isReadOnly ? (
            <div style={{ padding: '16px', marginBottom: '28px', backgroundColor: '#FEF2F2', color: '#991B1B', borderRadius: '6px', fontSize: '13px' }}>
              Proyek dalam status Closed. Pengaturan tim (undang/ubah role/hapus anggota) tidak dapat dilakukan.
            </div>
          ) : (
            <form onSubmit={handleInvite} style={{ marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #F3F4F6' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#111827',
                  letterSpacing: '0.05em',
                  marginBottom: '8px',
                }}
              >
                UNDANG ANGGOTA BARU
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="nama@perusahaan.com..."
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    fontSize: '13px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '4px',
                    outline: 'none',
                    color: '#111827',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#000000')}
                  onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                />
                <button
                  type="submit"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 16px',
                    backgroundColor: '#000000',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <Plus size={16} />
                  Undang
                </button>
              </div>
            </form>
          )}

          {/* DAFTAR ANGGOTA */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#6B7280',
                letterSpacing: '0.05em',
                marginBottom: '14px',
              }}
            >
              DAFTAR ANGGOTA
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {members.map((member) => {
                const isOwner = member.role === 'owner';
                const isLeader = member.role === 'team_leader';

                return (
                  <div
                    key={member.user.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      backgroundColor: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                      borderRadius: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          backgroundColor: isOwner ? '#1D4ED8' : isLeader ? '#166534' : '#4B5563',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '13px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {member.user.avatar}
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                          {member.user.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#6B7280' }}>
                          {member.user.email}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {isOwner && (
                        <span
                          style={{
                            backgroundColor: '#DBEAFE',
                            color: '#1D4ED8',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            letterSpacing: '0.03em',
                          }}
                        >
                          PEMILIK
                        </span>
                      )}

                      {isLeader && (
                        <span
                          style={{
                            backgroundColor: '#DCFCE7',
                            color: '#166534',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            letterSpacing: '0.03em',
                          }}
                        >
                          KETUA TIM
                        </span>
                      )}

                      {!isOwner && !isLeader && !isReadOnly && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <select
                            value={member.role}
                            onChange={(e) => handleRoleChange(member.user.id, e.target.value as UserRole)}
                            style={{
                              padding: '4px 8px',
                              fontSize: '12px',
                              border: '1px solid #D1D5DB',
                              borderRadius: '4px',
                              backgroundColor: '#FFFFFF',
                              color: '#374151',
                              cursor: 'pointer',
                            }}
                          >
                            <option value="member">Member</option>
                            <option value="team_leader">Team Leader</option>
                            <option value="owner">Owner</option>
                          </select>

                          <button
                            onClick={() => handleRemoveMember(member.user.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9CA3AF',
                              cursor: 'pointer',
                              padding: '4px',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                            title="Hapus anggota"
                            onMouseEnter={(e) => (e.currentTarget.style.color = '#EF4444')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '#9CA3AF')}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                      
                      {!isOwner && !isLeader && isReadOnly && (
                        <span style={{ fontSize: '12px', color: '#6B7280', fontWeight: 500 }}>
                          MEMBER
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
