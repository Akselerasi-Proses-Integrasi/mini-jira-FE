import { useState } from 'react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (projectData: {
    name: string;
    code: string;
    approvalMode: 'default' | 'restricted';
    description: string;
    startDate: string;
    endDate: string;
    hasTeamLeader: boolean;
  }) => void;
}

export default function CreateProjectModal({ isOpen, onClose, onCreate }: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('MW2');
  const [approvalMode, setApprovalMode] = useState<'default' | 'restricted'>('default');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hasTeamLeader, setHasTeamLeader] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate({
        name: name.trim(),
        code: code.trim() || 'PRJ-NEW',
        approvalMode,
        description: description.trim(),
        startDate,
        endDate,
        hasTeamLeader,
      });
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
        backdropFilter: 'blur(2px)',
      }}
    >
      <div
        className="slide-up"
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '4px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
          padding: '36px 36px 28px',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <h3 style={{ fontSize: '22px', fontWeight: 700, color: '#000000', marginBottom: '8px', textAlign: 'center', letterSpacing: '-0.02em' }}>
          Buat Proyek Baru
        </h3>
        <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.5, marginBottom: '28px', textAlign: 'center', maxWidth: '420px', margin: '0 auto 28px' }}>
          Tentukan dasar-dasar proyek Anda untuk mulai mengelola sprint dan tugas tim secara efisien.
        </p>

        <form onSubmit={handleSubmit}>
          {/* NAMA PROYEK */}
          <div style={{ marginBottom: '16px' }}>
            <label
              style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}
            >
              NAMA PROYEK
            </label>
            <input
              type="text"
              placeholder="Contoh: Modernization Web 2.0"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!code || code === 'MW2') {
                  const initials = e.target.value
                    .split(' ')
                    .map((w) => w[0]?.toUpperCase() || '')
                    .join('');
                  if (initials) setCode(initials + '1');
                }
              }}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: '1px solid #D1D5DB',
                borderRadius: '2px',
                outline: 'none',
                color: '#111827',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#000000')}
              onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
            />
          </div>

          {/* KODE PROYEK & APPROVAL MODE */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}>
                KODE PROYEK
              </label>
              <input
                type="text"
                placeholder="MW2"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  fontSize: '14px',
                  fontWeight: 600,
                  border: '1px solid #D1D5DB',
                  borderRadius: '2px',
                  outline: 'none',
                  color: '#111827',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#000000')}
                onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}>
                APPROVAL MODE
              </label>
              <select
                value={approvalMode}
                onChange={(e) => setApprovalMode(e.target.value as 'default' | 'restricted')}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '2px',
                  outline: 'none',
                  color: '#111827',
                  backgroundColor: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                <option value="default">Default</option>
                <option value="restricted">Restricted</option>
              </select>
            </div>
          </div>

          {/* DESKRIPSI */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}>
              DESKRIPSI
            </label>
            <textarea
              placeholder="Jelaskan tujuan utama proyek ini..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: '1px solid #D1D5DB',
                borderRadius: '2px',
                outline: 'none',
                color: '#111827',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#000000')}
              onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
            />
          </div>

          {/* TANGGAL MULAI & SELESAI */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}>
                TANGGAL MULAI
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '2px',
                  outline: 'none',
                  color: '#111827',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#111827', letterSpacing: '0.05em', marginBottom: '8px' }}>
                TANGGAL SELESAI
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  fontSize: '14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '2px',
                  outline: 'none',
                  color: '#111827',
                }}
              />
            </div>
          </div>

          {/* Dashed Separator Top */}
          <div style={{ borderTop: '1px dashed #D1D5DB', margin: '20px 0' }} />

          {/* Toggle Switch */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>
                Aktifkan Peran Ketua Tim
              </div>
              <div style={{ fontSize: '11px', color: '#6B7280' }}>
                Izinkan penunjukan lead khusus untuk setiap sprint.
              </div>
            </div>
            <div
              onClick={() => setHasTeamLeader(!hasTeamLeader)}
              style={{
                width: '44px',
                height: '24px',
                backgroundColor: hasTeamLeader ? '#3B82F6' : '#E5E7EB',
                borderRadius: '12px',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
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

          {/* Dashed Separator Bottom */}
          <div style={{ borderBottom: '1px dashed #D1D5DB', margin: '20px 0 24px' }} />

          {/* Bottom Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#374151',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: '8px 16px',
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 24px',
                backgroundColor: '#000000',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '2px',
                cursor: 'pointer',
              }}
            >
              Buat Proyek
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
