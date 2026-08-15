import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListTodo, ArrowRight, Calendar, CheckCircle2, Clock, AlertCircle, Layers } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function MySprintsPage() {
  const { sprints, projects, tasks } = useAppContext();
  const [filter, setFilter] = useState<'all' | 'active' | 'planning' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Combine sprints with their project data and task counts
  const enrichedSprints = sprints.map((sprint) => {
    const project = projects.find((p) => p.id === sprint.projectId);
    const teamLeader = project?.members.find((m) => m.role === 'team_leader')?.user;
    const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
    const totalTasks = sprintTasks.length;
    const doneTasks = sprintTasks.filter((t) => t.status === 'done').length;
    const blockedTasks = sprintTasks.filter((t) => t.status === 'blocked').length;
    const inProgressTasks = sprintTasks.filter((t) => t.status === 'in_progress').length;
    const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    return {
      ...sprint,
      project,
      teamLeader,
      totalTasks,
      doneTasks,
      blockedTasks,
      inProgressTasks,
      progressPercent,
    };
  });

  const filteredSprints = enrichedSprints.filter((sprint) => {
    if (filter !== 'all' && sprint.status !== filter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = sprint.name.toLowerCase().includes(q);
      const matchProject = sprint.project?.name.toLowerCase().includes(q) || sprint.project?.code.toLowerCase().includes(q);
      const matchGoal = sprint.goal?.toLowerCase().includes(q);
      return matchName || matchProject || matchGoal;
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="badge badge--active">Aktif</span>;
      case 'completed':
        return <span className="badge badge--closed">Selesai</span>;
      case 'planning':
      default:
        return <span className="badge badge--todo">Perencanaan</span>;
    }
  };

  return (
    <div className="page-container fade-in">
      {/* Header */}
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div className="page-header__info">
          <h2>Sprint Saya</h2>
          <p>Pantau progres dan kelola semua sprint yang berjalan di berbagai proyek Anda.</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
          paddingBottom: 16,
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn ${filter === 'all' ? 'btn--primary' : 'btn--secondary'}`}
            style={{ fontSize: 13, padding: '6px 14px' }}
            onClick={() => setFilter('all')}
          >
            Semua ({enrichedSprints.length})
          </button>
          <button
            className={`btn ${filter === 'active' ? 'btn--primary' : 'btn--secondary'}`}
            style={{ fontSize: 13, padding: '6px 14px' }}
            onClick={() => setFilter('active')}
          >
            Aktif ({enrichedSprints.filter((s) => s.status === 'active').length})
          </button>
          <button
            className={`btn ${filter === 'planning' ? 'btn--primary' : 'btn--secondary'}`}
            style={{ fontSize: 13, padding: '6px 14px' }}
            onClick={() => setFilter('planning')}
          >
            Perencanaan ({enrichedSprints.filter((s) => s.status === 'planning').length})
          </button>
          <button
            className={`btn ${filter === 'completed' ? 'btn--primary' : 'btn--secondary'}`}
            style={{ fontSize: 13, padding: '6px 14px' }}
            onClick={() => setFilter('completed')}
          >
            Selesai ({enrichedSprints.filter((s) => s.status === 'completed').length})
          </button>
        </div>

        <input
          type="text"
          placeholder="Cari sprint atau proyek..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="form-input"
          style={{ maxWidth: 280, fontSize: 13, padding: '6px 12px' }}
        />
      </div>

      {/* Sprints Grid */}
      {filteredSprints.length === 0 ? (
        <div
          style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: 'var(--color-surface)',
            border: '1px dashed var(--color-border)',
            borderRadius: 8,
          }}
        >
          <ListTodo size={36} style={{ color: 'var(--color-text-secondary)', marginBottom: 12 }} />
          <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Tidak Ada Sprint Ditemukan</h4>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', maxWidth: 360, margin: '0 auto' }}>
            {searchQuery
              ? 'Tidak ada sprint yang cocok dengan kata kunci pencarian Anda.'
              : 'Belum ada sprint yang terdaftar dalam status ini.'}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: 20,
          }}
        >
          {filteredSprints.map((sprint) => (
            <div
              key={sprint.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 20,
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
            >
              <div>
                {/* Card Top: Project Code & Status */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--color-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Layers size={14} /> {sprint.project?.code || 'PRJ'}
                  </span>
                  {getStatusBadge(sprint.status)}
                </div>

                {/* Sprint Title & Project Name */}
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 4px', color: 'var(--color-text)' }}>
                  {sprint.name}
                </h3>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--color-text-secondary)',
                    fontWeight: 500,
                    marginBottom: 12,
                  }}
                >
                  {sprint.project?.name || 'Proyek'}
                </div>

                {/* Sprint Goal */}
                {sprint.goal && (
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.5,
                      marginBottom: 16,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {sprint.goal}
                  </p>
                )}

                {/* Date range & Leader */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 12,
                    color: 'var(--color-text-secondary)',
                    marginBottom: 16,
                  }}
                >
                  {(sprint.startDate || sprint.endDate) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={13} />
                      <span>
                        {sprint.startDate || '-'} s/d {sprint.endDate || '-'}
                      </span>
                    </div>
                  )}
                  {sprint.teamLeader && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600 }}>Lead:</span>
                      <span>{sprint.teamLeader.name}</span>
                    </div>
                  )}
                </div>

                {/* Progress Bar & Stats */}
                <div style={{ marginBottom: 20 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 12,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>Progres Task</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                      {sprint.doneTasks}/{sprint.totalTasks} ({sprint.progressPercent}%)
                    </span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 6,
                      backgroundColor: 'var(--color-border)',
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${sprint.progressPercent}%`,
                        height: '100%',
                        backgroundColor: '#10B981',
                        borderRadius: 3,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>

                  {/* Task Stat Badges */}
                  <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 11, color: 'var(--color-text-secondary)' }}>
                    {sprint.inProgressTasks > 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={11} color="#3B82F6" /> {sprint.inProgressTasks} In Progress
                      </span>
                    )}
                    {sprint.blockedTasks > 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <AlertCircle size={11} color="#EF4444" /> {sprint.blockedTasks} Blocked
                      </span>
                    )}
                    {sprint.doneTasks > 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <CheckCircle2 size={11} color="#10B981" /> {sprint.doneTasks} Selesai
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                className="btn btn--primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  fontSize: 13,
                  padding: '8px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
                onClick={() => {
                  if (sprint.projectId) {
                    navigate(`/project/${sprint.projectId}/sprints/${sprint.id}/board`);
                  }
                }}
              >
                Buka Board Sprint <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
