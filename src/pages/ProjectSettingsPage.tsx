import { useState } from 'react';
import { useOutletContext, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Project, ProjectMember } from '../types';

import { hasPermission } from '../utils/rbac';
import Modal from '../components/ui/Modal';

export default function ProjectSettingsPage() {
  const { project, currentUserRole } = useOutletContext<{ project: Project, currentUserRole: import('../types').UserRole }>();
  const navigate = useNavigate();
  const { projects, setProjects, sprints, setSprints, tasks: allTasks } = useAppContext();
  const [status, setStatus] = useState<'active' | 'closed'>(project.status);
  const [hasTeamLeader, setHasTeamLeader] = useState<boolean>(project.hasTeamLeader);
  const [approvalMode, setApprovalMode] = useState<'default' | 'restricted'>(project.approvalMode);
  const [members] = useState<ProjectMember[]>(project.members);
  
  const [showCloseWarning, setShowCloseWarning] = useState(false);

  const canManageProject = hasPermission(currentUserRole, 'MANAGE_PROJECT');
  const isClosed = status === 'closed';
  // Status dropdown remains accessible for Owner even when closed (FR-PMS-09: Reopen Project)
  const isStatusLocked = !canManageProject;
  // Other configuration fields are locked when closed OR when not Owner
  const isFormLocked = !canManageProject || isClosed;

  // Ambil data sprint yang ada di project ini untuk di assign
  const projectSprints = sprints.filter(s => s.projectId === project.id);
  const [sprintAssignments, setSprintAssignments] = useState(
    projectSprints.map((s) => ({
      sprintId: s.id,
      sprintName: s.name,
      assignedIds: s.assignedMemberIds ?? [] as string[],
    }))
  );
  const [selectedSprintIdx, setSelectedSprintIdx] = useState(0);

  const handleSave = () => {
    // Save project changes
    setProjects(projects.map(p => {
      if (p.id === project.id) {
        return { ...p, status, hasTeamLeader, approvalMode, members };
      }
      return p;
    }));

    // Save sprint assignments
    setSprints(sprints.map(s => {
      if (s.projectId === project.id) {
        const assignment = sprintAssignments.find(sa => sa.sprintId === s.id);
        if (assignment) {
          return { ...s, assignedMemberIds: assignment.assignedIds };
        }
      }
      return s;
    }));

    alert('Pengaturan proyek dan penugasan sprint berhasil disimpan!');
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as 'active' | 'closed';
    if (newStatus === 'closed') {
      const incompleteTasks = allTasks.filter(t => t.projectId === project.id && t.status !== 'done');
      if (incompleteTasks.length > 0) {
        setShowCloseWarning(true);
        return;
      }
    }
    setStatus(newStatus);
  };


  return (
    <div style={{ padding: '28px 36px', maxWidth: '1400px', margin: '0 auto' }} className="fade-in">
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
          <button
            onClick={() => navigate(`/project/${project.id}/overview`)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: 'none', border: '1px solid #E5E7EB',
              borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, color: '#6B7280',
              marginBottom: 10,
            }}
          >
            <ArrowLeft size={13} /> Kembali
          </button>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#000000', marginBottom: '8px', letterSpacing: 0 }}>
            Pengaturan Proyek
          </h1>
          <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>
            Kelola konfigurasi dasar proyek, peran akses, dan anggota tim yang bertugas.
          </p>
        </div>

        {canManageProject && (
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
        )}
      </div>

      {/* Two Column Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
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
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#000000', marginBottom: '24px', letterSpacing: 0 }}>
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
              disabled={isStatusLocked}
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
                cursor: !isStatusLocked ? 'pointer' : 'not-allowed',
                opacity: !isStatusLocked ? 1 : 0.7,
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
                onClick={() => !isFormLocked && setHasTeamLeader(!hasTeamLeader)}
                style={{
                  width: '44px',
                  height: '24px',
                  backgroundColor: hasTeamLeader ? '#3B82F6' : '#E5E7EB',
                  borderRadius: '12px',
                  position: 'relative',
                  cursor: !isFormLocked ? 'pointer' : 'not-allowed',
                  opacity: !isFormLocked ? 1 : 0.7,
                  transition: 'background-color 0.2s',
                  flexShrink: 0,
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
              disabled={isFormLocked}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: '1px solid #D1D5DB',
                borderRadius: '4px',
                outline: 'none',
                color: '#111827',
                backgroundColor: '#FFFFFF',
                cursor: !isFormLocked ? 'pointer' : 'not-allowed',
                opacity: !isFormLocked ? 1 : 0.7,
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

        {/* RIGHT COLUMN: Assign Member ke Sprint */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '6px',
          padding: '28px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#000', marginBottom: '4px' }}>
            Assign Member ke Sprint
          </h3>
          <p style={{ fontSize: '12px', color: '#6B7280', margin: '0 0 20px 0' }}>
            Pilih sprint lalu tentukan anggota yang ditugaskan.
          </p>

          {sprintAssignments.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '32px 16px', fontSize: '13px',
              color: '#9CA3AF', border: '2px dashed #E5E7EB', borderRadius: '8px',
            }}>
              Belum ada sprint di proyek ini.
            </div>
          ) : (
            <>
              {/* Sprint Dropdown */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block', fontSize: '11px', fontWeight: 700,
                  color: '#374151', letterSpacing: '0.05em', marginBottom: '8px',
                }}>
                  PILIH SPRINT
                </label>
                <select
                  value={selectedSprintIdx}
                  onChange={(e) => setSelectedSprintIdx(Number(e.target.value))}
                  disabled={isFormLocked}
                  style={{
                    width: '100%', padding: '10px 12px', fontSize: '13px', fontWeight: 600,
                    border: '1px solid #D1D5DB', borderRadius: '6px', outline: 'none',
                    color: '#111827', backgroundColor: '#F9FAFB', cursor: !isFormLocked ? 'pointer' : 'not-allowed',
                    opacity: !isFormLocked ? 1 : 0.7,
                  }}
                >
                  {sprintAssignments.map((sa, i) => (
                    <option key={sa.sprintId} value={i}>{sa.sprintName}</option>
                  ))}
                </select>
              </div>

              {/* Member List for selected sprint */}
              {(() => {
                const sa = sprintAssignments[selectedSprintIdx];
                if (!sa) return null;
                const allSelected = members.every((m) => sa.assignedIds.includes(m.user.id));
                return (
                  <div>
                    {/* Header row */}
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', marginBottom: '10px',
                    }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#6B7280', letterSpacing: '0.05em' }}>
                        ANGGOTA PROYEK
                      </span>
                      <button
                        disabled={isFormLocked}
                        onClick={() => {
                          setSprintAssignments((prev) =>
                            prev.map((s, i) => i !== selectedSprintIdx ? s : {
                              ...s,
                              assignedIds: allSelected ? [] : members.map((m) => m.user.id),
                            })
                          );
                        }}
                        style={{
                          fontSize: '11px', color: '#6B7280', background: 'none',
                          border: 'none', cursor: !isFormLocked ? 'pointer' : 'not-allowed', textDecoration: 'underline', padding: 0,
                          opacity: !isFormLocked ? 1 : 0.5,
                        }}
                      >
                        {allSelected ? 'Batalkan Semua' : 'Pilih Semua'}
                      </button>
                    </div>

                    {/* Member list rows */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {members.map((member) => {
                        const checked = sa.assignedIds.includes(member.user.id);
                        const isOwner = member.role === 'owner';
                        const isLeader = member.role === 'team_leader';
                        const avatarBg = isOwner ? '#1D4ED8' : isLeader ? '#166534' : '#4B5563';
                        return (
                          <label
                            key={member.user.id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '12px',
                              padding: '10px 12px', borderRadius: '8px', cursor: 'pointer',
                              backgroundColor: checked ? '#F0FDF4' : '#F9FAFB',
                              border: `1px solid ${checked ? '#86EFAC' : '#E5E7EB'}`,
                              transition: 'all 0.12s',
                            }}
                          >
                            {/* Avatar */}
                            <div style={{
                              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                              backgroundColor: avatarBg, color: '#fff',
                              fontSize: '12px', fontWeight: 700,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              {member.user.avatar}
                            </div>

                            {/* Name + email */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
                                {member.user.name}
                              </div>
                              <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: 1 }}>
                                {member.user.email}
                              </div>
                            </div>

                            {/* Checkbox */}
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={isFormLocked}
                              onChange={() => {
                                setSprintAssignments((prev) =>
                                  prev.map((s, i) => {
                                    if (i !== selectedSprintIdx) return s;
                                    const ids = checked
                                      ? s.assignedIds.filter((id) => id !== member.user.id)
                                      : [...s.assignedIds, member.user.id];
                                    return { ...s, assignedIds: ids };
                                  })
                                );
                              }}
                              style={{ width: 16, height: 16, accentColor: '#16A34A', flexShrink: 0, cursor: !isFormLocked ? 'pointer' : 'not-allowed' }}
                            />
                          </label>
                        );
                      })}
                    </div>

                    <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '12px' }}>
                      {sa.assignedIds.length} dari {members.length} anggota ditugaskan ke sprint ini.
                    </p>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </div>

      <Modal
        isOpen={showCloseWarning}
        onClose={() => setShowCloseWarning(false)}
        title="Peringatan Penutupan Proyek"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCloseWarning(false)}>
              Batal
            </button>
            <button
              className="btn btn--primary"
              style={{ backgroundColor: '#EF4444' }}
              onClick={() => {
                setStatus('closed');
                setShowCloseWarning(false);
              }}
            >
              Ya, Tutup Proyek
            </button>
          </>
        }
      >
        <div style={{ fontSize: '14px', color: '#374151', lineHeight: 1.5 }}>
          Terdapat beberapa task yang <strong>belum selesai (belum Done)</strong>. Menutup proyek akan mengunci semua pengaturan dan memblokir pergerakan task. Apakah Anda yakin ingin menutup proyek ini?
        </div>
      </Modal>
    </div>
  );
}

