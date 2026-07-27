# Software Requirements Specification
## untuk Mini Jira
**Versi 1.0**

## 1. Pendahuluan

### 1.1 Tujuan Penulisan Dokumen
Tujuan Pembuatan dokumen ini adalah untuk mendefinisikan kebutuhan fungsional dan non – fungsional sistem Mini Jira secara rinci, sebagai acuan tim pengembang (System Analyst, Frontend, Backend) dalam proses perancangan antarmuka, struktur data, dan implementasi sistem, agar hasil pengembangan sesuai dengan requirement yang telah ditentukan.

### 1.2 Lingkup Masalah
Mini Jira adalah sistem manajemen proyek berbasis kolaborasi tim yang dirancang untuk membantu tim kerja merencanakan, mendistribusikan, dan memantau penyelesaian pekerjaan secara terstruktur. Sistem melibatkan 3 aktor utama yaitu Project Owner, Team Leader (Opsional), dan Member yang berinteraksi dalam 4 fase proses bisnis:
1. **Fase Perencanaan**, mencakup pembuatan proyek, penentuan struktur tim (dengan atau tanpa Team Leader), generate kode proyek, dan konfigurasi aturan approval (Default/Restricted).
2. **Fase Manajemen Anggota**, mencakup dua mekanisme bergabung, yaitu:
    * Undangan langsung via email (Invite).
    * Bergabung mandiri via kode proyek (Join by Code).
3. **Fase Eksekusi**, mencakup pengelolaan Sprint sebagai wadah siklus kerja, pembuatan dan penugasan task, perubahan status task melalui 5 tahap yaitu To Do, In Progress, Blocked, Waiting Approval, dan Done sesuai dengan matriks otorisasi, serta kolaborasi tim melalui kolom komentar.
4. **Fase Penutupan**, mencakup verifikasi penyelesaian tugas, penutupan proyek (Close Project), penguncian data menjadi read-only, serta opsi pembukaan kembali proyek (Re-open Project) oleh Project Owner.

Sistem ini tidak mencakup modul di luar manajemen proyek, seperti sistem pembayaran (payment/billing), manajemen sumber daya finansial, atau integrasi kalender eksternal.

### 1.3 Definisi, Istilah dan Singkatan
*(Belum ada isi spesifik pada dokumen asli)*

### 1.4 Referensi
* Dokumen “Penjelasan Proses Bisnis Kerja Praktek – Mini Jira” Telkom University, 2026.
* Entity Relationship Diagram (ERD) Sistem Mini Jira.

### 1.5 Deskripsi Umum Dokumen (Ikhtisar)
Dokumen ini terdiri dari tiga bab utama. Bab 1 (Pendahuluan) menjelaskan tujuan, lingkup masalah, istilah, dan referensi yang digunakan dalam penyusunan dokumen. Bab 2 (Deskripsi Keseluruhan Sistem) memaparkan gambaran umum sistem, klasifikasi pengguna berdasarkan peran (Project Owner, Team Leader, Member), lingkungan operasi (teknologi Laravel dan React), serta batasan desain dan implementasi. Bab 3 (Deskripsi Kebutuhan) merinci kebutuhan antarmuka eksternal, kebutuhan fungsional sistem yang divisualisasikan melalui Use Case Diagram dan Activity Diagram, serta kebutuhan non-fungsional yang mencakup availability, reliability, ergonomy, portability, response time, dan security.

---

## 2. Deskripsi Keseluruhan Sistem

### 2.1 Deskripsi Umum Sistem
Mini Jira adalah sistem manajemen proyek berbasis kolaborasi tim yang memungkinkan pengguna merencanakan proyek, mengelola siklus kerja (Sprint), mendistribusikan tugas (Task), melakukan komunikasi tim melalui kolom komentar, sehingga melakukan verifikasi akhir dan penutupan proyek secara terstruktur.

Sistem ini mengadopsi konsep manajemen proyek gaya agile sederhana, dimana pekerjaan dikelompokkan ke dalam sprint dan bergerak melalui alur status yang jelas (workflow state). Setiap proyek memiliki mekanisme masuk yang fleksibel baik melalui undangan langsung (invite) maupun kode proyek unik (Join by Code), serta struktur tim yang dapat disesuaikan dengan atau tanpa peran team leader. Untuk menjaga kualitas hasil kerja, sistem menyediakan mekanisme approval yang dapat dikonfigurasi (Default atau Restricted), sehingga validasi penyelesaian tugas dapat dilakukan secara mandiri oleh member atau memerlukan persetujuan dari owner/team leader, tergantung kebutuhan tim.

### 2.2 Penggolongan Karakteristik Pengguna
<Identifikasi berbagai golongan pengguna yang terkait dengan produk yang dikembangkan>

**Tabel Karakteristik Pengguna**

| Kategori Pengguna | Tugas | Hak Akses ke aplikasi | Kemampuan yang harus dimiliki |
| :--- | :--- | :--- | :--- |
| **Project Owner** | Membuat dan mengkonfigurasi proyek, Mengundang dan mengelola anggota, Menentukan struktur tim dan aturan approval, membuat Sprint dan Task, Memvalidasi penyelesaian tugas, Menutup dan membuka Kembali proyek. | Insert, Update, Delete (Full Access) | Memahami alur kerja proyek secara menyeluruh, Mampu mengambil keputusan terkait struktur tim dan aturan kerja. |
| **Team Leader** | Membantu Owner dalam manajemen Sprint dan task, Memvalidasi penyelesaian tugas jika mode approval Restricted aktif, Menutup proyek jika diberi wewenang oleh Owner. | Insert, Update, (sesuai dengan wewenang yang diberikan oleh owner) | Memahami distribusi beban kerja tim, Mampu melakukan verifikasi hasil kerja anggota. |
| **Member** | Bergabung ke proyek via kode atau undangan, Membuat dan mengerjakan Task, Mengubah status Task sesuai dengan aturan proyek yang berlaku, berdiskusi dengan tim melalui komentar. | Insert, Update (terbatas sesuai dengan matriks transisi status dan mode approval proyek) | Memahami alur status Task, Mampu melaporkan progres pekerjaan secara jelas melalui komentar ataupun deskripsi. |

### 2.3 Lingkungan Operasi
Mini Jira dikembangkan sebagai aplikasi web dengan arsitektur client-server, yang terdiri dari:
* **Backend:** Laravel (PHP framework), yang bertanggung jawab atas logika bisnis, otorisasi berbasis peran, dan pengelolaan data.
* **Frontend:** React, yang bertanggung jawab atas antarmuka pengguna dan interaksi langsung dengan pengguna.
* **Komunikasi:** Frontend dan Backend berkomunikasi melalui REST API berbasis protokol HTTPS.

Sistem dapat diakses melalui browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge) pada platform Windows, macOS, dan Linux.

### 2.4 Batasan Desain dan Implementasi
* **Teknologi:** Pengembangan sistem dibatasi pada penggunaan Laravel untuk sisi Backend dan React untuk sisi Frontend, sesuai dengan kesepakatan tim.
* **Keamanan:** Komunikasi data antara Frontend dan Backend wajib menggunakan protokol terenkripsi (HTTPS).
* **Otorisasi:** Hak akses pengguna dibatasi secara ketat berdasarkan kombinasi peran (Owner/Team Leader/Member) dan konfigurasi proyek (mode approval, struktur tim), sesuai matriks transisi status yang telah ditentukan.
* **Timeline pengembangan:** *(Belum didefinisikan)*
* **Batasan dari institusi:** *(Belum didefinisikan)*

---

## 3. Deskripsi Kebutuhan

### 3.1 Kebutuhan Antarmuka Eksternal
Pada Bagian ini menjelaskan kebutuhan antarmuka eksternal sistem Mini Jira, yaitu segala bentuk interaksi antara sistem dengan pengguna, perangkat keras, perangkat lunak lain, maupun jaringan komunikasi. Kebutuhan antarmuka ini menjadi acuan bagi tim Frontend dalam merancang tampilan aplikasi serta bagi tim Backend dalam menentukan integrasi layanan pendukung dan protokol komunikasi yang digunakan. Rincian antarmuka eksternal terbagi menjadi empat aspek yaitu, antarmuka pemakai, antarmuka perangkat keras, antarmuka perangkat lunak, dan antarmuka komunikasi.

#### 3.1.1 Antarmuka Pemakai
<Deskripsikan segala sesuatu yang memungkinkan pengguna berinteraksi dengan perangkat lunak. Ini termasuk elemen-elemen seperti layar, tombol, ikon, dan input pengguna lainnya. Tujuannya adalah untuk menyediakan pengalaman pengguna yang intuitif dan efisien saat menggunakan perangkat lunak.>

#### 3.1.2 Antarmuka Perangkat Keras
<Deskripsikan koneksi dan interaksi antara perangkat lunak dan perangkat keras fisik, seperti printer, scanner, atau perangkat penyimpanan eksternal. Segala sesuatu yang melibatkan protokol komunikasi dan driver yang diperlukan untuk menghubungkan perangkat lunak dengan perangkat keras yang sesuai.>

#### 3.1.3 Antarmuka Perangkat Lunak
<Deskripsikan segala sesuatu yang memungkinkan interaksi antara perangkat lunak yang sedang dikembangkan dengan perangkat lunak lainnya. Contohnya adalah penggunaan API, protokol komunikasi, atau format data yang digunakan untuk berbagi informasi antara perangkat lunak yang berbeda.>

#### 3.1.4 Antarmuka Komunikasi
Komunikasi antara Frontend (React) dan Backend (Laravel) dilakukan melalui REST API menggunakan protocol HTTPS, dengan format pertukaran data JSON. Autentikasi antar layanan menggunakan token-based authentication (seperti JWT atau Laravel Sanctum).

### 3.2 Kebutuhan Fungsional

#### Tabel Modul Project Management & Settings
| No | ID | Name | Description |
| :---: | :--- | :--- | :--- |
| 1. | FR-PMS-01 | Pembuatan Proyek | Sistem harus dapat membuat proyek baru oleh project owner atau team leader yang diberi wewenang dengan data Nama Proyek, Deskripsi, dan Periode Waktu. |
| 2. | FR-PMS-02 | Penyimpanan Tautan Eksternal | Sistem harus dapat menyimpan dan menampilkan tautan eksternal pendukung proyek (GitHub, Figma, Google Sheets, dll) sebagai bagian dari data proyek. |
| 3. | FR-PMS-03 | Generate Kode Proyek | Sistem harus dapat men-generate Kode Proyek unik secara otomatis saat proyek dibuat. |
| 4. | FR-PMS-04 | Konfigurasi Struktur Tim | Sistem harus mampu menyediakan konfigurasi struktur tim (Mengaktifkan/Menonaktifkan peran Team Leader untuk suatu proyek). |
| 5. | FR-PMS-05 | Konfigurasi Mode Approval | Sistem harus mampu untuk menyediakan opsi konfigurasi mode approval task pada level proyek (Default atau Restricted) yang diatur oleh project owner, dan menyimpannya sebagai pengaturan proyek yang berlaku untuk seluruh task yang terdapat pada proyek tersebut. |
| 6. | FR-PMS-06 | Penerapan Aturan Approval | Sistem harus memungkinkan untuk menerapkan aturan approval sesuai dengan mode yang aktif.<br>- Pada mode Default, Member dapat mengubah status Task dari waiting Approval langsung menjadi Done.<br>- Pada mode Redirect, Perubahan tersebut hanya dapat dilakukan oleh project owner atau team leader. |
| 7. | FR-PMS-07 | Penutupan Proyek | Sistem harus memungkinkan untuk menutup proyek/closed project oleh project owner, mengubah status proyek dari active menjadi closed. |
| 8. | FR-PMS-08 | Read-Only Mode | Sistem harus memungkinkan untuk mengunci seluruh sprint, task, dan komentar ketika status proyek closed (read-only). |
| 9. | FR-PMS-09 | Pembukaan Kembali Proyek | Sistem harus memungkinkan untuk membuka kembali proyek/Reopen Project oleh project owner, mengubah status proyek dari closed menjadi active. |
| 10. | FR-PMS-10 | Validasi Penutupan Proyek | Sistem harus memungkinkan memvalidasi bahwa seluruh task penting berstatus done sebelum close project dapat di eksekusi (Memberi peringatan). |

#### Tabel Modul User & Role Management
| No | ID | Name | Description |
| :---: | :--- | :--- | :--- |
| 1. | FR-URM-01 | Invite Via Email | Sistem harus memungkinkan untuk mengundang pengguna ke proyek melalui email oleh project owner atau team leader. |
| 2. | FR-URM-02 | Join By Code | Sistem harus memungkinkan untuk memvalidasi kode proyek yang dimasukkan pengguna dan menambahkan pengguna sebagai member. |
| 3. | FR-URM-03 | Penetapan Team Leader | Sistem harus memungkinkan untuk menetapkan ataupun mencabut peran team leader kepada seorang member oleh project owner. |
| 4. | FR-URM-04 | Pembatasan Hak Akses | Sistem harus mampu untuk membatasi hak akses pengguna berdasarkan role (Owner, Team Leader, Member) sesuai dengan konfigurasi proyek yang telah ditentukan. |
| 5. | FR-URM-05 | Registrasi Akun | Sistem harus memungkinkan untuk mendaftarkan pengguna baru dengan data [nama, email dan password]. |
| 6. | FR-URM-06 | Login | Sistem harus mampu untuk melakukan autentikasi pengguna terdaftar untuk mengakses sistem. |

#### Tabel Modul Sprint & Task Management
| No | ID | Name | Description |
| :---: | :--- | :--- | :--- |
| 1. | FR-STM-01 | Pembuatan Sprint | Sistem harus memungkinkan untuk membuat Sprint dengan periode tertentu untuk mengelola Task. |
| 2. | FR-STM-02 | Pembuatan Task | Sistem harus memungkinkan membuat task baru didalam sprint oleh semua role. |
| 3. | FR-STM-03 | Penetapan Assignee | Sistem harus dapat menetapkan Assignee pada task secara opsional (boleh unassigned). |
| 4. | FR-STM-04 | Perubahan Status Task | Sistem harus memungkinkan untuk mengubah status task melalui 5 state yaitu To Do, In Progress, Blocked, Waiting Approval, Done. |
| 5. | FR-STM-05 | Validasi Transisi Status | Sistem harus memungkinkan untuk memvalidasi perubahan status Task sesuai matriks transisi. |
| 6. | FR-STM-06 | Reject Task | Sistem harus memungkinkan untuk mengizinkan reject/reopen status task dari waiting approval kembali ke In Progress. |
| 7. | FR-STM-07 | Reopen Task dari Done | Sistem harus memungkinkan reopen task dari status done ke status lain, Khusus oleh team leader dan project owner. |
| 8. | FR-STM-08 | Pembatasan Status saat Closed | Sistem harus mampu untuk memblokir seluruh perubahan status task jika proyek berstatus closed. |

#### Tabel Modul Collaboration Engine
| No | ID | Name | Description |
| :---: | :--- | :--- | :--- |
| 1. | FR-CE-01 | Komentar Teks | Sistem harus memungkinkan untuk menambahkan komentar pada task berupa teks biasa. |
| 2. | FR-CE-02 | Upload Gambar pada komentar | Sistem harus memungkinkan untuk mengunggah gambar/berkas pada komentar task. |
| 3. | FR-CE-03 | Hyperlink pada Komentar | Sistem harus memungkinkan untuk menyisipkan tautan (hyperlink) pada komentar task. |
| 4. | FR-CE-04 | Pembatasan Komentar saat Closed | Sistem harus mampu untuk memblokir penambahan komentar baru jika proyek berstatus closed. |

### 3.2.1 Use Case Diagram

![Use Case Diagram](https://via.placeholder.com/800x600.png?text=Use+Case+Diagram+-+Mini+Jira)

#### Table Asosiasi Modul Project Management & Settings
| No | Use Case | Aktor | Tipe Relasi | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| 1. | Buat Proyek Baru | Project Owner, Team Leader (jika diberi wewenang) | Asosiasi langsung | FR-PMS-01 |
| 2. | Simpan Tautan Eksternal | Project Owner | `<<extend>>` dari "Buat Proyek Baru" | Opsional, terjadi saat proses input proyek ;FR-PMS-02 |
| 3. | Generate Kode Proyek | (sistem, otomatis) | `<<include>>` dari "Buat Proyek Baru" | Selalu terjadi begitu proyek dibuat;FR-PMS-03 |
| 4. | Konfigurasi Struktur Tim | Project Owner | `<<extend>>` dari "Buat Proyek Baru" | Opsional, aktif/nonaktifkan Team Leader;FR-PMS-04 |
| 5. | Konfigurasi Mode Approval | Project Owner | `<<extend>>` dari "Buat Proyek Baru" | Opsional, pilih Default/Restricted;FR-PMS-05 |
| 6. | Terapkan Aturan Approval | (sistem, otomatis) | `<<include>>` dari "Ubah Status Task" | Selalu dicek saat validasi status;FR-PMS-06 |
| 7. | Tutup Proyek | Project Owner | Asosiasi langsung | FR-PMS-07 |
| 8. | Kunci Akses (Read-Only) | (sistem, otomatis) | `<<include>>` dari "Tutup Proyek" | Selalu terjadi setelah Close Project;FR-PMS-08 |
| 9. | Buka Kembali Proyek | Project Owner | Asosiasi langsung | FR-PMS-09 |
| 10. | Validasi Penutupan Proyek | (sistem, otomatis) | `<<include>>` dari "Tutup Proyek" | Dicek sebelum Close Project dieksekusi;FR-PMS-10 |

#### Table Asosiasi Modul User & Role Management
| No | Use Case | Aktor | Tipe Relasi | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| 1. | Registrasi Akun | Project Owner, Team Leader, Member | Asosiasi langsung | FR-URM-05 |
| 2. | Login | Project Owner, Team Leader, Member | Asosiasi langsung | FR-URM-06 |
| 3. | Invite via Email | Project Owner, Team Leader | Asosiasi langsung | FR-URM-01 |
| 4. | Join by Code | Member | Asosiasi langsung | FR-URM-02 |
| 5. | Tetapkan Team Leader | Project Owner | Asosiasi langsung | FR-URM-03 |
| 6. | Buat Proyek Baru | Project Owner, Team Leader (jika diberi wewenang) | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 7. | Konfigurasi Struktur Tim | Project Owner | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 8. | Konfigurasi Mode Approval | Project Owner | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 9. | Tutup / Buka Kembali Proyek | Project Owner | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 10. | Invite via Email | Project Owner, Team Leader | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 11. | Tetapkan Team Leader | Project Owner | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 12. | Ubah Status Task (approve Waiting→Done) | Project Owner, Team Leader (mode Restricted) | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |
| 13. | Reopen Task dari Done | Project Owner, Team Leader | `<<include>>` Pembatasan Hak Akses | FR-URM-04 |

#### Table Asosiasi Modul Sprint & Task Management
| No | Use Case | Aktor | Tipe Relasi | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| 1. | Buat Sprint | Project Owner, Team Leader (perlu konfirmasi apakah Member juga boleh) | Asosiasi langsung | FR-STM-01 |
| 2. | Buat Task | Project Owner, Team Leader, Member | Asosiasi langsung | FR-STM-02 |
| 3. | Tetapkan Assignee | Project Owner, Team Leader, Member | `<<extend>>` dari "Buat Task" | Opsional, boleh unassigned; FR-STM-03 |
| 4. | Ubah Status Task | Project Owner, Team Leader, Member | Asosiasi langsung | FR-STM-04 |
| 5. | Validasi Transisi Status | (sistem, otomatis) | `<<include>>` dari "Ubah Status Task" | Selalu dicek sesuai matriks transisi; FR-STM-05 |
| 6. | Reject Task | Project Owner, Team Leader, Member | `<<extend>>` dari "Ubah Status Task" | Kondisional, dari Waiting Approval ke In Progress; FR-STM-06 |
| 7. | Reopen Task dari Done | Project Owner, Team Leader | `<<extend>>` dari "Ubah Status Task" | Kondisional, khusus Owner/TL ; FR-STM-07 |
| 8. | Pembatasan Status saat Closed | (sistem, otomatis) | `<<include>>` dari "Ubah Status Task" | Selalu dicek jika proyek Closed;FR-STM-08 |

#### Table Asosiasi Modul Collaboration Engine
| No | Use Case | Aktor | Tipe Relasi | Keterangan |
| :---: | :--- | :--- | :--- | :--- |
| 1. | Tambah Komentar Teks | Project Owner, Team Leader, Member | Asosiasi langsung | FR-CE-01 |
| 2. | Upload Gambar pada Komentar | Project Owner, Team Leader, Member | `<<extend>>` dari "Tambah Komentar Teks" | Opsional, lampiran tambahan;FR-CE-02 |
| 3. | Sisipkan Hyperlink pada Komentar | Project Owner, Team Leader, Member | `<<extend>>` dari "Tambah Komentar Teks" | Opsional, lampiran tambahan ;FR-CE-03 |
| 4. | Pembatasan Komentar saat Closed | (sistem, otomatis) | `<<include>>` dari "Tambah Komentar Teks" | Selalu dicek jika proyek Closed;FR-CE-04 |

### 3.2.2 Activity Diagram
<Buat activity diagram berdasarkan use case yang telah dibuat pada poin sebelumnya>

### 3.3 Kebutuhan Non-Fungsional
<Uraikan dengan ringkas kebutuhan non fungsional dalam tabel sebagai berikut. Isilah Kolom Kebutuhan dengan kalimat yang jelas dan kelak dapat ditest untuk dipenuhi. Tuliskan dengan TIDAK ADA- bila tidak tersedia.>

| No | Parameter | Deskripsi Kebutuhan |
| :---: | :--- | :--- |
| 1 | Availability | Perangkat Lunak harus terus dapat beroperasi 7 hari perminggu, 24 jam per hari tanpa gagal |
| 2 | Reliability | Kegagalan dalam proses transaksi memiliki toleransi satu kali gagal dalam satu minggu |
| 3 | Ergonomy | Tampilan antarmuka web Super Monster Mall mudah dipahami user dan estetikanya bagus |
| 4 | Portability | Perangkat Lunak dapat dipakai di platofrm Windows dan Linux |
| 5 | Memory | TIDAK ADA |
| 6 | Response time | Perangkat Lunak mampu mengirimkan notifikasi e-mail kepada pengguna maksimal dalam waktu 30 detik. Perangkat Lunak mampu melakukan update data dalam waktu 5 detik |
| 7 | Safety | TIDAK ADA |
| 8 | Security | Perangkat lunak menggunakan standar enkripsi HTTPS |
