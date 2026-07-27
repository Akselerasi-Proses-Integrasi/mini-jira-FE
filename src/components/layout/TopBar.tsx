import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Clock, ChevronDown } from 'lucide-react';
import { currentUser } from '../../data/mockData';

interface TopBarProps {
  activeTab?: 'workspace' | 'archive';
  onTabChange?: (tab: 'workspace' | 'archive') => void;
  showTabs?: boolean;
}

export default function TopBar({ activeTab = 'workspace', onTabChange, showTabs = true }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const initials = currentUser.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2);

  return (
    <header className="topbar">
      <div className="topbar__left">
        {showTabs && (
          <div className="topbar__tabs">
            <button
              className={`topbar__tab ${activeTab === 'workspace' ? 'topbar__tab--active' : ''}`}
              onClick={() => onTabChange?.('workspace')}
            >
              RuangKerja
            </button>
            <button
              className={`topbar__tab ${activeTab === 'archive' ? 'topbar__tab--active' : ''}`}
              onClick={() => onTabChange?.('archive')}
            >
              Arsip
            </button>
          </div>
        )}

        <div className="topbar__search">
          <Search className="topbar__search-icon" />
          <input
            type="text"
            placeholder="Cari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="topbar__right">
        <button className="topbar__icon-btn" title="Notifikasi">
          <Bell />
        </button>
        <button className="topbar__icon-btn" title="Riwayat">
          <Clock />
        </button>
        <div style={{ position: 'relative' }}>
          <button
            className="topbar__avatar"
            onClick={() => setShowUserMenu(!showUserMenu)}
            title={currentUser.name}
          >
            {initials}
          </button>
          {showUserMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: 8,
                width: 200,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 1000,
                overflow: 'hidden',
                animation: 'slideUp 0.2s ease',
              }}
            >
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border-light)' }}>
                <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{currentUser.name}</div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                  {currentUser.email}
                </div>
              </div>
              <button
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                Profil Saya
              </button>
              <button
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-danger)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  borderTop: '1px solid var(--color-border-light)',
                }}
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/login');
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
