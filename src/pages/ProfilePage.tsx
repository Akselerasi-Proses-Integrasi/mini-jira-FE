import { useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { currentUser } from '../data/mockData';
import Avatar from '../components/ui/Avatar';

export default function ProfilePage() {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginBottom: 'var(--space-8)' }}>
        Profil Saya
      </h2>

      <div className="profile-card">
        <div className="profile-card__banner" />
        <div className="profile-card__content">
          <div className="profile-card__avatar-wrap" style={{ position: 'relative', display: 'inline-block' }}>
            <div className="profile-card__avatar">
              {currentUser.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)}
            </div>
            <button
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-primary)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '3px solid var(--color-surface)',
              }}
              title="Ubah foto profil"
            >
              <Camera size={14} />
            </button>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">
                Alamat Email
              </label>
              <input
                id="profile-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <p className="form-hint">Email digunakan untuk login dan menerima undangan proyek.</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-password">
                Password Baru (opsional)
              </label>
              <input
                id="profile-password"
                type="password"
                className="form-input"
                placeholder="Kosongkan jika tidak ingin mengubah password"
              />
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
              {saved && (
                <span
                  style={{
                    color: 'var(--color-accent-dark)',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  ✓ Tersimpan
                </span>
              )}
              <button type="submit" className="btn btn--primary">
                <Save size={16} />
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
