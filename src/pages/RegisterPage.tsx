import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAppContext();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      login();
      setIsLoading(false);
      navigate('/dashboard');
    }, 600);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F3F4F6',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        padding: '20px',
      }}
    >
      <div
        className="slide-up"
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          padding: '40px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Header Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
            }}
          >
            M
          </div>
          <span style={{ fontSize: '20px', fontWeight: 700, color: '#000000', letterSpacing: 0 }}>
            Mini Jira
          </span>
        </div>

        <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '16px', fontWeight: 500 }}>
          Manajemen Proyek
        </div>

        <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '28px', textAlign: 'center' }}>
          Daftarkan akun baru untuk bergabung ke tim kerja.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="name"
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              NAMA LENGKAP
            </label>
            <input
              id="name"
              type="text"
              placeholder="Contoh: Anda Pratama"
              value={name}
              onChange={(e) => setName(e.target.value)}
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

          <div style={{ marginBottom: '16px' }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              EMAIL
            </label>
            <input
              id="email"
              type="email"
              placeholder="nama@perusahaan.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <div style={{ marginBottom: '24px' }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: '11px',
                fontWeight: 700,
                color: '#111827',
                letterSpacing: '0.05em',
                marginBottom: '8px',
              }}
            >
              KATA SANDI
            </label>
            <input
              id="password"
              type="password"
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              border: 'none',
              borderRadius: '2px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            {isLoading ? 'Membuat Akun...' : 'Daftar Akun'}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            width: '100%',
            height: '1px',
            backgroundColor: '#F3F4F6',
            borderTop: '1px solid #E5E7EB',
            margin: '28px 0',
          }}
        />

        {/* Footer */}
        <div style={{ fontSize: '13px', color: '#6B7280', textAlign: 'center' }}>
          Sudah memiliki akun?{' '}
          <Link
            to="/login"
            style={{
              color: '#000000',
              fontWeight: 700,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            Masuk Sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}
