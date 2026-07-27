import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface JoinProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (code: string) => void;
}

export default function JoinProjectModal({ isOpen, onClose, onJoin }: JoinProjectModalProps) {
  const [code, setCode] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      onJoin(code.trim());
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
          maxWidth: '500px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '4px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
          padding: '36px 36px 28px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <h3 style={{ fontSize: '22px', fontWeight: 700, color: '#000000', marginBottom: '8px', letterSpacing: '-0.02em' }}>
          Gabung Proyek
        </h3>
        <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.5, marginBottom: '24px' }}>
          Masukkan kode unik proyek untuk bergabung dengan tim. Kode ini biasanya terdiri dari prefix departemen dan nomor urut.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '6px' }}>
            <label
              htmlFor="join-code"
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              KODE PROYEK
            </label>
            <input
              id="join-code"
              type="text"
              placeholder="Contoh: PRJ-123"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: '1px solid #D1D5DB',
                borderRadius: '2px',
                outline: 'none',
                color: '#111827',
                backgroundColor: '#FFFFFF',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#000000')}
              onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
            />
          </div>
          <div style={{ fontSize: '11px', color: '#6B7280', fontStyle: 'italic', marginBottom: '28px' }}>
            *) Pastikan kode yang Anda masukkan sudah benar.
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 700,
              border: 'none',
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.05em',
              marginBottom: '12px',
              transition: 'opacity 0.2s',
            }}
          >
            GABUNG PROYEK &rarr;
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: 'transparent',
              color: '#6B7280',
              fontSize: '12px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '0.05em',
            }}
          >
            BATAL
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            width: '100%',
            height: '1px',
            backgroundColor: '#F3F4F6',
            borderTop: '1px solid #E5E7EB',
            margin: '20px 0',
          }}
        />

        {/* Footer Info Box */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', backgroundColor: '#F9FAFB', padding: '12px 14px', borderRadius: '4px' }}>
          <div style={{ width: '24px', height: '24px', borderRadius: '4px', backgroundColor: '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#4B5563' }}>
            <HelpCircle size={15} />
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#111827', marginBottom: '2px' }}>
              Tidak punya kode?
            </div>
            <div style={{ fontSize: '11px', color: '#6B7280', lineHeight: 1.4 }}>
              Hubungi admin workspace atau pimpinan tim Anda untuk mendapatkan akses ke proyek yang relevan.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
