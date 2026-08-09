import {
  Archive,
  CheckCircle2,
  ClipboardList,
  FolderPlus,
  MessageSquare,
  RefreshCcw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';

const flowSteps = [
  {
    title: 'Buat proyek',
    description:
      'Project Owner membuat proyek, mengisi nama, deskripsi, periode kerja, dan aturan dasar proyek.',
    icon: FolderPlus,
  },
  {
    title: 'Atur tim',
    description:
      'Owner menentukan struktur tim, mengaktifkan Team Leader jika dibutuhkan, lalu mengundang anggota atau membagikan kode proyek.',
    icon: Users,
  },
  {
    title: 'Buat sprint',
    description:
      'Tim membuat sprint sebagai wadah pekerjaan untuk periode tertentu, misalnya Sprint 1 untuk desain UI atau implementasi fitur.',
    icon: ClipboardList,
  },
  {
    title: 'Kelola task',
    description:
      'Owner, Team Leader, atau Member membuat task, memilih penanggung jawab, lalu memindahkan status sesuai progres pekerjaan.',
    icon: Settings,
  },
  {
    title: 'Diskusi pekerjaan',
    description:
      'Anggota berdiskusi di detail task melalui komentar, tautan, atau lampiran agar konteks pekerjaan tetap tersimpan.',
    icon: MessageSquare,
  },
  {
    title: 'Approval selesai',
    description:
      'Task yang selesai masuk Waiting Approval. Pada mode restricted, hanya Owner atau Team Leader yang dapat memvalidasi menjadi Done.',
    icon: ShieldCheck,
  },
  {
    title: 'Tutup proyek',
    description:
      'Jika pekerjaan utama selesai, Owner menutup proyek. Data proyek menjadi arsip dan tidak bisa diubah oleh anggota.',
    icon: Archive,
  },
];

const roles = [
  {
    name: 'Project Owner',
    description:
      'Pemilik proyek yang membuat proyek, mengatur konfigurasi, mengelola anggota, melakukan approval, dan menutup proyek.',
  },
  {
    name: 'Team Leader',
    description:
      'Peran opsional yang membantu Owner mengelola sprint, task, dan approval jika struktur tim menggunakannya.',
  },
  {
    name: 'Member',
    description:
      'Anggota pelaksana yang bergabung lewat undangan atau kode proyek, membuat task, mengubah status, dan berdiskusi.',
  },
];

const taskStatuses = [
  ['To Do', 'Task baru dibuat dan belum mulai dikerjakan.'],
  ['In Progress', 'Task sedang dikerjakan oleh assignee.'],
  ['Blocked', 'Task mengalami hambatan dan membutuhkan bantuan atau klarifikasi.'],
  ['Waiting Approval', 'Task selesai dikerjakan dan menunggu validasi.'],
  ['Done', 'Task sudah diverifikasi dan dinyatakan selesai.'],
];

const modules = [
  'Project Management & Settings',
  'User & Role Management',
  'Sprint & Task Management',
  'Collaboration Engine',
];

export default function HelpPage() {
  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <div className="page-header__info">
          <h2>Penjelasan Sistem Mini Jira</h2>
          <p>Flow kerja proyek dari perencanaan, eksekusi task, approval, sampai penutupan proyek.</p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: 'var(--space-5)',
          alignItems: 'start',
        }}
      >
        <section className="settings-section">
          <h3 className="settings-section__title">Gambaran Umum</h3>
          <p className="settings-section__description">
            Mini Jira adalah sistem manajemen proyek untuk membantu tim merencanakan proyek,
            membagi pekerjaan ke dalam sprint, mengelola task, berdiskusi, melakukan approval,
            dan mengarsipkan proyek secara terstruktur.
          </p>

          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            {flowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="settings-row"
                  style={{ alignItems: 'flex-start', gap: 'var(--space-4)' }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div className="settings-row__info" style={{ flex: 1 }}>
                    <h4>
                      {index + 1}. {step.title}
                    </h4>
                    <p>{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside>
          <section className="settings-section">
            <h3 className="settings-section__title">Aktor Sistem</h3>
            <p className="settings-section__description">
              Setiap pengguna memiliki batas akses sesuai perannya di proyek.
            </p>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {roles.map((role) => (
                <div key={role.name}>
                  <span className="badge badge--todo">{role.name}</span>
                  <p
                    style={{
                      marginTop: 'var(--space-2)',
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {role.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="settings-section">
            <h3 className="settings-section__title">Modul Utama</h3>
            <p className="settings-section__description">
              Empat modul ini menjadi dasar rancangan fitur Mini Jira.
            </p>
            <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
              {modules.map((moduleName) => (
                <div
                  key={moduleName}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={15} />
                  <span>{moduleName}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <section className="settings-section">
        <h3 className="settings-section__title">Flow Status Task</h3>
        <p className="settings-section__description">
          Task berpindah status mengikuti alur kerja berikut agar progres mudah dipantau.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {taskStatuses.map(([status, description], index) => (
            <div key={status} className="card" style={{ minHeight: 0 }}>
              <div className="card__header">
                <span className="card__code">STEP {index + 1}</span>
                {index < taskStatuses.length - 1 ? <RefreshCcw size={14} /> : <CheckCircle2 size={14} />}
              </div>
              <h4 className="card__title">{status}</h4>
              <p className="card__description" style={{ WebkitLineClamp: 'unset' }}>
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h3 className="settings-section__title">Aturan Approval</h3>
        <div className="settings-row">
          <div className="settings-row__info">
            <h4>Mode Default</h4>
            <p>Member dapat mengubah task dari Waiting Approval menjadi Done.</p>
          </div>
          <span className="badge badge--active">Allowed</span>
        </div>
        <div className="settings-row">
          <div className="settings-row__info">
            <h4>Mode Restricted</h4>
            <p>Member tetap bisa mengerjakan task, tetapi approval Done hanya dilakukan oleh Owner atau Team Leader.</p>
          </div>
          <span className="badge badge--waiting">Approval</span>
        </div>
        <div className="settings-row">
          <div className="settings-row__info">
            <h4>Project Closed</h4>
            <p>Setelah proyek ditutup, sprint, task, dan komentar menjadi read-only sampai Owner membuka kembali proyek.</p>
          </div>
          <span className="badge badge--closed">Read Only</span>
        </div>
      </section>
    </div>
  );
}
