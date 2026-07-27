import { useOutletContext } from 'react-router-dom';
import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Project } from '../types';
import Modal from '../components/ui/Modal';

export default function ProjectSettingsPage() {
  const { project } = useOutletContext<{ project: Project }>();
  const [hasTeamLeader, setHasTeamLeader] = useState(project.hasTeamLeader);
  const [approvalMode, setApprovalMode] = useState(project.approvalMode);
  const [showCloseModal, setShowCloseModal] = useState(false);

  const isActive = project.status === 'active';

  return (
    <div className="fade-in">
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, marginBottom: 'var(--space-6)' }}>
        Pengaturan Proyek
      </h3>

      {/* Team Structure */}
      <div className="settings-section">
        <div className="settings-section__title">Struktur Tim</div>
        <p className="settings-section__description">
          Aktifkan atau nonaktifkan peran Team Leader pada proyek ini.
        </p>
        <div className="settings-row">
          <div className="settings-row__info">
            <h4>Peran Team Leader</h4>
            <p>
              {hasTeamLeader
                ? 'Team Leader aktif. Anggota dapat ditetapkan sebagai Team Leader untuk membantu mengelola proyek.'
                : 'Team Leader nonaktif. Proyek hanya memiliki Owner dan Member.'}
            </p>
          </div>
          <div
            className={`form-toggle ${hasTeamLeader ? 'form-toggle--active' : ''}`}
            onClick={() => isActive && setHasTeamLeader(!hasTeamLeader)}
            style={{ cursor: isActive ? 'pointer' : 'not-allowed', opacity: isActive ? 1 : 0.5 }}
          >
            <div className="form-toggle__switch" />
          </div>
        </div>
      </div>

      {/* Approval Mode */}
      <div className="settings-section">
        <div className="settings-section__title">Mode Approval</div>
        <p className="settings-section__description">
          Tentukan siapa yang dapat meng-approve task dari status "Waiting Approval" menjadi "Done".
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-3)',
              padding: 'var(--space-4)',
              border: `2px solid ${approvalMode === 'default' ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-md)',
              cursor: isActive ? 'pointer' : 'not-allowed',
              opacity: isActive ? 1 : 0.5,
              transition: 'all var(--transition-fast)',
            }}
            onClick={() => isActive && setApprovalMode('default')}
          >
            <input
              type="radio"
              name="approval"
              checked={approvalMode === 'default'}
              readOnly
              style={{ marginTop: 4, accentColor: 'var(--color-primary)' }}
            />
            <div>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>Default</div>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Member dapat mengubah status task dari Waiting Approval langsung menjadi Done secara mandiri.
              </div>
            </div>
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-3)',
              padding: 'var(--space-4)',
              border: `2px solid ${approvalMode === 'restricted' ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-md)',
              cursor: isActive ? 'pointer' : 'not-allowed',
              opacity: isActive ? 1 : 0.5,
              transition: 'all var(--transition-fast)',
            }}
            onClick={() => isActive && setApprovalMode('restricted')}
          >
            <input
              type="radio"
              name="approval"
              checked={approvalMode === 'restricted'}
              readOnly
              style={{ marginTop: 4, accentColor: 'var(--color-primary)' }}
            />
            <div>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>Restricted</div>
              <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                Hanya Project Owner atau Team Leader yang dapat meng-approve task dari Waiting Approval menjadi Done.
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Danger Zone */}
      <div
        className="settings-section"
        style={{ borderColor: isActive ? 'var(--color-danger)' : 'var(--color-accent)' }}
      >
        <div className="settings-section__title">
          {isActive ? '🔴 Zona Berbahaya' : '🟢 Buka Kembali Proyek'}
        </div>
        <p className="settings-section__description">
          {isActive
            ? 'Menutup proyek akan mengunci semua sprint, task, dan komentar menjadi read-only.'
            : 'Proyek ini dalam status Closed. Anda dapat membukanya kembali untuk melanjutkan pekerjaan.'}
        </p>
        <button
          className={isActive ? 'btn btn--danger' : 'btn btn--accent'}
          onClick={() => {
            if (isActive) {
              setShowCloseModal(true);
            } else {
              alert('Proyek berhasil dibuka kembali!');
            }
          }}
        >
          {isActive ? 'Tutup Proyek' : 'Buka Kembali Proyek'}
        </button>
      </div>

      {/* Close Project Confirmation Modal */}
      <Modal
        isOpen={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        title="Tutup Proyek"
        footer={
          <>
            <button className="btn btn--secondary" onClick={() => setShowCloseModal(false)}>
              Batal
            </button>
            <button
              className="btn btn--danger"
              onClick={() => {
                setShowCloseModal(false);
                alert('Proyek berhasil ditutup!');
              }}
            >
              Ya, Tutup Proyek
            </button>
          </>
        }
      >
        <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-danger-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-5)',
            }}
          >
            <AlertTriangle size={28} color="var(--color-danger)" />
          </div>
          <h4 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-md)' }}>
            Yakin ingin menutup proyek ini?
          </h4>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
            Semua sprint, task, dan komentar akan dikunci menjadi <strong>read-only</strong>. Anda masih dapat membuka
            kembali proyek ini nanti.
          </p>
        </div>
      </Modal>
    </div>
  );
}
