Ringkasan Aplikasi: Career Path AI
Career Path AI adalah aplikasi web sederhana yang dirancang untuk membantu pengguna menemukan dan merencanakan jalur karir mereka melalui serangkaian kuesioner interaktif yang ditenagai oleh AI. Aplikasi ini akan memberikan output berupa visualisasi flowchart jalur karir beserta penjelasan langkah-langkahnya dalam format Markdown yang mudah dibaca.

Fitur Utama
Manajemen Pengguna Sederhana:

Pengguna bisa menyimpan riwayat sesi perencanaan karir mereka berdasarkan ID unik tanpa perlu mendaftar.

Screening Awal Interaktif:

Sesi dimulai dengan beberapa pertanyaan umum untuk mengumpulkan data dasar seperti:

Minat & Hobi

Keahlian (Soft skills & Hard skills)

Latar Belakang Pendidikan

Pengalaman Kerja (jika ada)

Nilai-nilai yang dicari dalam pekerjaan (misal: gaji tinggi, work-life balance, kontribusi sosial).

Pertanyaan Mendalam Dinamis (AI-Powered):

Berdasarkan jawaban awal, AI akan secara dinamis membuat pertanyaan-pertanyaan lanjutan yang lebih spesifik dan mendalam untuk menggali potensi pengguna.

Contoh: Jika pengguna menjawab minat pada "teknologi" dan keahlian "analisis data", AI bisa bertanya, "Apakah Anda lebih tertarik pada peran Data Scientist yang fokus pada riset, atau Data Analyst yang lebih fokus pada laporan bisnis?"

Generasi Rencana Karir (Flowchart & Markdown):

Setelah semua pertanyaan dijawab, AI akan memproses seluruh informasi dan menghasilkan:

Flowchart Visual: Diagram alur yang menunjukkan langkah-langkah karir yang disarankan. Contoh: Mulai dari "Belajar Python" -> "Magang sebagai Data Analyst" -> "Posisi Junior Data Scientist" -> "Spesialisasi di Machine Learning".

Penjelasan Detail (Markdown): Teks yang menjelaskan setiap langkah dalam flowchart, termasuk rekomendasi kursus, sertifikasi yang relevan, dan estimasi waktu.

Dashboard & Riwayat Hasil:

Halaman sederhana bagi pengguna untuk melihat kembali semua hasil rencana karir yang pernah dibuat.

Alur Aplikasi (User Flow)
Masuk Aplikasi: Pengguna membuka aplikasi, sebuah ID unik untuk sesi pengguna akan dibuat jika belum ada.

Mulai Sesi Baru: Pengguna menekan tombol "Mulai Rencanakan Karir".

Pengisian Kuesioner Awal: Pengguna menjawab 5-7 pertanyaan umum yang sudah disiapkan.

Analisis AI & Pertanyaan Lanjutan: Jawaban dikirim ke AI. AI mengembalikan 3-5 pertanyaan lanjutan yang lebih spesifik.

Pengisian Kuesioner Lanjutan: Pengguna menjawab pertanyaan dari AI.

Pembuatan Rencana Karir: Semua jawaban (awal dan lanjutan) dikirim kembali ke AI untuk diproses menjadi sebuah rencana karir.

Visualisasi Hasil: Aplikasi menampilkan flowchart dan penjelasan Markdown yang dihasilkan oleh AI.

Penyimpanan: Hasil sesi otomatis tersimpan dan diasosiasikan dengan ID unik pengguna.

Skema Database (PostgreSQL)
Ini adalah skema database yang sangat disederhanakan dan tidak memerlukan tabel users.

1. Tabel career_sessions
   Mencatat setiap sesi perencanaan yang dimulai oleh pengguna, diidentifikasi oleh user_id teks.

CREATE TABLE career_sessions (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id TEXT NOT NULL, -- ID unik pengguna, bisa dari local storage
status VARCHAR(50) NOT NULL DEFAULT 'in_progress', -- Contoh: 'in_progress', 'completed'
created_at TIMESTAMPTZ DEFAULT now()
);

2. Tabel session_answers
   Menyimpan jawaban-jawaban dari pengguna untuk setiap sesi. Kita gunakan tipe data JSONB agar fleksibel.

CREATE TABLE session_answers (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
session_id UUID REFERENCES career_sessions(id) ON DELETE CASCADE,
initial_answers JSONB, -- Menyimpan jawaban dari kuesioner awal
detailed_answers JSONB, -- Menyimpan jawaban dari kuesioner lanjutan AI
created_at TIMESTAMPTZ DEFAULT now()
);

Catatan: JSONB dipilih agar kita tidak perlu membuat skema kaku untuk pertanyaan yang bisa berubah-ubah, terutama yang dari AI.

3. Tabel career_plans
   Menyimpan output final (rencana karir) yang dihasilkan AI.

CREATE TABLE career_plans (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
session_id UUID UNIQUE REFERENCES career_sessions(id) ON DELETE CASCADE,
-- Data untuk membuat flowchart, bisa disimpan sebagai JSON
flowchart_data JSONB NOT NULL,
-- Penjelasan dalam format Markdown
markdown_explanation TEXT NOT NULL,
created_at TIMESTAMPTZ DEFAULT now()
);
