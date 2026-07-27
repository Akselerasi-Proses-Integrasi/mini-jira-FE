// ==========================================
// Mini Jira — Mock / Dummy Data (Presisi Gambar Mockup)
// ==========================================

import type { User, Project, Sprint, Task, Comment } from '../types';

// ---- Users ----
export const currentUser: User = {
  id: 'u1',
  name: 'Anda (Project Manager)',
  email: 'anda@minijira.com',
  avatar: 'ME',
};

export const userAndi: User = {
  id: 'u2',
  name: 'Andi Pratama',
  email: 'andi@minijira.com',
  avatar: 'A',
};

export const userBudi: User = {
  id: 'u3',
  name: 'Budi Santoso',
  email: 'budi@minijira.com',
  avatar: 'B',
};

export const userCitra: User = {
  id: 'u4',
  name: 'Citra Dewi',
  email: 'citra@minijira.com',
  avatar: 'C',
};

export const userSarah: User = {
  id: 'u5',
  name: 'Sarah Lee',
  email: 'sarah@minijira.com',
  avatar: 'SL',
};

export const userProductTeam: User = {
  id: 'u6',
  name: 'Product Team',
  email: 'product@minijira.com',
  avatar: 'PT',
};

export const userBackendOps: User = {
  id: 'u7',
  name: 'Backend Ops',
  email: 'backend@minijira.com',
  avatar: 'BO',
};

export const users: User[] = [
  currentUser,
  userAndi,
  userBudi,
  userCitra,
  userSarah,
  userProductTeam,
  userBackendOps,
];

// ---- Projects ----
export const projects: Project[] = [
  {
    id: 'p1',
    code: 'PRJ-001',
    name: 'Redesain Aplikasi Mobile',
    description: 'Pembaruan antarmuka pengguna menyeluruh untuk meningkatkan pengalaman pengguna dan performa aplikasi mobile perusahaan.',
    status: 'active',
    approvalMode: 'restricted',
    hasTeamLeader: true,
    startDate: '2026-10-01',
    endDate: '2026-12-31',
    members: [
      { user: userAndi, role: 'owner', joinedAt: '2026-10-01' },
      { user: userBudi, role: 'team_leader', joinedAt: '2026-10-02' },
      { user: userCitra, role: 'member', joinedAt: '2026-10-03' },
      { user: userSarah, role: 'member', joinedAt: '2026-10-04' },
      { user: currentUser, role: 'owner', joinedAt: '2026-10-01' },
    ],
    externalLinks: [
      { id: 'el1', label: 'GitHub Repository', url: 'https://github.com/minijira/redesain-mobile', type: 'github' },
      { id: 'el2', label: 'Figma Assets', url: 'https://figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira', type: 'figma' },
      { id: 'el3', label: 'Spesifikasi (Sheets)', url: 'https://docs.google.com/spreadsheets/example', type: 'sheets' },
    ],
    createdAt: '2026-10-01',
  },
  {
    id: 'p2',
    code: 'PRJ-002',
    name: 'Migrasi Database Cloud',
    description: 'Pemindahan infrastruktur database ke cloud AWS untuk skalabilitas dan kehandalan yang lebih baik.',
    status: 'active',
    approvalMode: 'default',
    hasTeamLeader: false,
    startDate: '2026-09-15',
    endDate: '2026-11-30',
    members: [
      { user: userAndi, role: 'owner', joinedAt: '2026-09-15' },
      { user: userBudi, role: 'member', joinedAt: '2026-09-16' },
      { user: userCitra, role: 'member', joinedAt: '2026-09-17' },
    ],
    externalLinks: [
      { id: 'el4', label: 'AWS Console Architecture', url: 'https://aws.amazon.com', type: 'other' },
    ],
    createdAt: '2026-09-15',
  },
  {
    id: 'p3',
    code: 'PRJ-003',
    name: 'Kampanye Pemasaran Q3',
    description: 'Perencanaan dan eksekusi materi promosi untuk peluncuran fitur baru pada kuartal ketiga tahun ini.',
    status: 'closed',
    approvalMode: 'default',
    hasTeamLeader: true,
    startDate: '2026-07-01',
    endDate: '2026-09-30',
    members: [
      { user: userAndi, role: 'owner', joinedAt: '2026-07-01' },
      { user: userSarah, role: 'team_leader', joinedAt: '2026-07-02' },
      { user: userCitra, role: 'member', joinedAt: '2026-07-03' },
      { user: userBudi, role: 'member', joinedAt: '2026-07-04' },
      { user: currentUser, role: 'member', joinedAt: '2026-07-05' },
      { user: userProductTeam, role: 'member', joinedAt: '2026-07-06' },
      { user: userBackendOps, role: 'member', joinedAt: '2026-07-07' },
      { user: { id: 'u8', name: 'Dewi Kartika', email: 'dewi@minijira.com', avatar: 'D' }, role: 'member', joinedAt: '2026-07-08' },
    ],
    externalLinks: [],
    createdAt: '2026-07-01',
  },
];

// ---- Comments ----
const commentsTkt102: Comment[] = [
  {
    id: 'c1',
    taskId: 't2',
    author: userSarah,
    content: 'Mockup untuk sidebar sudah saya update di lampiran. Tolong direview ya sebelum diimplementasi.',
    createdAt: '2026-10-25T09:41:00',
    timeString: '09:41 AM',
  },
  {
    id: 'c2',
    taskId: 't2',
    author: currentUser,
    content: 'Sip, saya cek sekarang. Target kelar sebelum jam makan siang.',
    createdAt: '2026-10-25T09:45:00',
    timeString: '09:45 AM',
  },
];

// ---- Tasks ----
export const tasks: Task[] = [
  {
    id: 't1',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-101',
    title: 'Buat wireframe untuk halaman profil pengguna baru',
    description: 'Mendesain layout profil pengguna dengan opsi pengaturan avatar dan keamanan akun.',
    status: 'todo',
    priority: 'medium',
    category: 'DESIGN',
    creatorTeam: 'UI/UX Design',
    assignee: userCitra,
    reporter: userAndi,
    comments: [
      { id: 'cx1', taskId: 't1', author: userCitra, content: 'Sedang mengumpulkan referensi dari Dribbble.', createdAt: '2026-10-24T10:00:00', timeString: '10:00 AM' },
      { id: 'cx2', taskId: 't1', author: userAndi, content: 'Pastikan konsisten dengan design system yang ada.', createdAt: '2026-10-24T10:15:00', timeString: '10:15 AM' },
    ],
    createdAt: '2026-10-24',
    updatedAt: '2026-10-24',
  },
  {
    id: 't2',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-102',
    title: 'Implementasi UI Sidebar Menggunakan Tailwind',
    description: 'Membagikan komponen sidebar kiri menjadi navigasi responsif dengan dukungan mode gelap dan minimasi.',
    status: 'in_progress',
    priority: 'high',
    category: 'FRONTEND',
    creatorTeam: 'Dibuat oleh Product Team',
    assignee: userSarah,
    reporter: userProductTeam,
    comments: commentsTkt102,
    createdAt: '2026-10-24',
    updatedAt: '2026-10-25',
  },
  {
    id: 't3',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-103',
    title: 'Desain ulang sistem navigasi utama',
    description: 'Menyusun ulang hierarki menu atas dan sidebar agar lebih intuitif bagi pengguna baru.',
    status: 'todo',
    priority: 'low',
    category: 'DESIGN',
    creatorTeam: 'UI/UX Design',
    assignee: userSarah,
    reporter: userAndi,
    comments: [],
    createdAt: '2026-10-25',
    updatedAt: '2026-10-25',
  },
  {
    id: 't4',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-104',
    title: 'Integrasi API Pembayaran Pihak Ketiga',
    description: 'Melakukan koneksi REST API untuk gateway pembayaran otomatis bulanan.',
    status: 'blocked',
    priority: 'critical',
    category: 'BACKEND',
    creatorTeam: 'Backend Ops',
    haltedReason: 'Menunggu kredensial dari klien.',
    assignee: userAndi,
    reporter: userBackendOps,
    comments: [
      { id: 'cx3', taskId: 't4', author: userAndi, content: 'Klien belum mengirimkan API Key untuk sandbox environment.', createdAt: '2026-10-26T08:30:00', timeString: '08:30 AM' },
    ],
    createdAt: '2026-10-24',
    updatedAt: '2026-10-26',
  },
  {
    id: 't5',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-105',
    title: 'Setup Database Schema',
    description: 'Merancang struktur tabel relasional untuk modul komentar, lampiran, dan log aktivitas.',
    status: 'todo',
    priority: 'medium',
    category: 'BACKEND',
    creatorTeam: 'Backend Ops',
    assignee: userBudi,
    reporter: userBackendOps,
    comments: [],
    createdAt: '2026-10-24',
    updatedAt: '2026-10-25',
  },
  {
    id: 't6',
    sprintId: 's1',
    projectId: 'p1',
    code: 'TKT-100',
    title: 'Setup repositori dan arsitektur awal',
    description: 'Inisialisasi proyek Vite React TypeScript, ESLint, dan konfigurasi environment.',
    status: 'done',
    priority: 'high',
    category: 'OPS',
    creatorTeam: 'DevOps',
    assignee: userAndi,
    reporter: userAndi,
    comments: [],
    createdAt: '2026-10-20',
    updatedAt: '2026-10-22',
  },
];

// ---- Sprints ----
export const sprints: Sprint[] = [
  {
    id: 's1',
    projectId: 'p1',
    name: 'Implementasi UI Sidebar Menggunakan Tailwind',
    goal: 'Menyelesaikan antarmuka sidebar dan fondasi utama aplikasi.',
    status: 'active',
    startDate: '2026-10-24',
    endDate: '2026-11-07',
    tasks: tasks.filter(t => t.sprintId === 's1'),
    notesUrl: 'https://www.figma.com/design/fEayDuhHjGilvD7y3ZPp17/Mini-Jira?node-id=1-436&t=6tVNlqqW2mJ1RdnY-0',
    attachments: [
      { id: 'att1', name: 'Mockup-v1.pdf', size: '2.4 MB', type: 'pdf' },
      { id: 'att2', name: 'Specs-Backend.docx', size: '1.1 MB', type: 'doc' },
    ],
  },
  {
    id: 's2',
    projectId: 'p1',
    name: 'Sprint 2 — Integrasi Fitur Utama',
    goal: 'Mengembangkan fitur-fitur inti termasuk pembayaran, notifikasi, dan analitik.',
    status: 'planning',
    startDate: '2026-11-08',
    endDate: '2026-11-22',
    tasks: [],
  },
  {
    id: 's3',
    projectId: 'p2',
    name: 'Sprint 1 — AWS Architecture Setup',
    goal: 'Migrasi skema dan pengujian performa cloud database.',
    status: 'active',
    startDate: '2026-09-15',
    endDate: '2026-10-01',
    tasks: [],
  },
];
