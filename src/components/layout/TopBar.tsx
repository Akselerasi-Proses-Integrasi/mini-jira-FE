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
    <header
      style={{
        height: '60px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Left Section: Tabs & Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '36px', flex: 1, minWidth: 0, overflow: 'hidden' }}>
        {showTabs && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', height: '60px' }}>
            <button
              onClick={() => onTabChange?.('workspace')}
              style={{
                background: 'none',
                border: 'none',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                fontSize: '14px',
                fontWeight: activeTab === 'workspace' ? 700 : 500,
                color: activeTab === 'workspace' ? '#000000' : '#6B7280',
                borderBottom: activeTab === 'workspace' ? '2px solid #000000' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
                padding: '0 2px',
              }}
            >
              RuangKerja
            </button>
            <button
              onClick={() => onTabChange?.('archive')}
              style={{
                background: 'none',
                border: 'none',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                fontSize: '14px',
                fontWeight: activeTab === 'archive' ? 700 : 500,
                color: activeTab === 'archive' ? '#000000' : '#6B7280',
                borderBottom: activeTab === 'archive' ? '2px solid #000000' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
                padding: '0 2px',
              }}
            >
              Arsip
            </button>
          </div>
        )}

        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '4px',
            padding: '6px 12px',
            width: '260px',
            maxWidth: '260px',
            minWidth: '100px',
            flex: '1 1 auto',
            transition: 'border-color 0.2s',
          }}
        >
          <Search size={15} color="#9CA3AF" style={{ marginRight: '8px', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Cari..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '13px',
              width: '100%',
              color: '#111827',
            }}
          />
        </div>
      </div>

      {/* Right Section: Icons & Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
        <button
          style={{
            background: 'none',
            border: 'none',
            color: '#4B5563',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
          }}
          title="Notifikasi"
        >
          <Bell size={18} />
        </button>
        <button
          style={{
            background: 'none',
            border: 'none',
            color: '#4B5563',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
          }}
          title="Riwayat"
        >
          <Clock size={18} />
        </button>

        {/* User Avatar & Menu */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            title={currentUser.name}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#E5E7EB',
              border: '1px solid #D1D5DB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              padding: 0,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt={currentUser.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#374151' }}>
              {currentUser.avatar}
            </span>
          </button>

          {showUserMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '8px',
                width: '200px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '6px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                zIndex: 100,
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #F3F4F6' }}>
                <div style={{ fontWeight: 600, fontSize: '13px', color: '#111827' }}>{currentUser.name}</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>{currentUser.email}</div>
              </div>
              <button
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  color: '#374151',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/profile');
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                Profil Saya
              </button>
              <button
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: '13px',
                  color: '#EF4444',
                  background: 'none',
                  border: 'none',
                  borderTop: '1px solid #F3F4F6',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/login');
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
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
