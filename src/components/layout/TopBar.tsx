import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Clock } from 'lucide-react';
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

  return (
    <header className="topbar">
      <div className="topbar__left">
        {showTabs && (
          <div className="topbar__tabs">
            <button
              className={`topbar__tab${activeTab === 'workspace' ? ' topbar__tab--active' : ''}`}
              onClick={() => onTabChange?.('workspace')}
            >
              Ruang Kerja
            </button>
            <button
              className={`topbar__tab${activeTab === 'archive' ? ' topbar__tab--active' : ''}`}
              onClick={() => onTabChange?.('archive')}
            >
              Arsip
            </button>
          </div>
        )}

        <div className="topbar__search">
          <Search size={16} className="topbar__search-icon" />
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
          <Bell size={20} />
        </button>
        <button className="topbar__icon-btn" title="Riwayat">
          <Clock size={20} />
        </button>

        <div style={{ position: 'relative' }}>
          <button
            className="topbar__avatar"
            onClick={() => setShowUserMenu(!showUserMenu)}
            title={currentUser.name}
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt={currentUser.name}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            {currentUser.avatar}
          </button>

          {showUserMenu && (
            <div className="topbar__user-menu">
              <div className="topbar__user-menu-header">
                <div className="topbar__user-menu-name">{currentUser.name}</div>
                <div className="topbar__user-menu-email">{currentUser.email}</div>
              </div>
              <button
                className="topbar__user-menu-item"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
              >
                Profil Saya
              </button>
              <button
                className="topbar__user-menu-item topbar__user-menu-item--danger"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/login');
                }}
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
