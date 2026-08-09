import { useParams, Outlet, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function ProjectLayout() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { projects, currentUser } = useAppContext();
  const project = projects.find((p) => p.id === projectId) || projects[0];

  if (!project) {
    return (
      <div style={{ padding: '60px 40px', textAlign: 'center' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
          Proyek tidak ditemukan
        </h3>
        <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '20px' }}>
          Proyek yang Anda cari tidak tersedia atau telah dihapus.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#000000',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '4px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Kembali ke Dasbor
        </button>
      </div>
    );
  }

  const currentUserRole = project.members.find(m => m.user.id === currentUser.id)?.role;

  return (
    <div style={{ width: '100%', minHeight: '100%' }}>
      <Outlet context={{ project, currentUserRole }} />
    </div>
  );
}
