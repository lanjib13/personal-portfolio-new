# Portfolio Frontend & Admin CMS

Aplikasi frontend berbasis **Next.js 15 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS** untuk menampilkan website portofolio personal **NATH (Moh Nurul Lanjib)** sekaligus panel **Admin CMS** yang terhubung ke Backend REST API.

## Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Bahasa:** TypeScript (strict mode)
- **Styling & Theme:** Tailwind CSS v3.4 + `next-themes` (Light & Dark Mode)
- **Ikon & Validasi:** Lucide React, Zod
- **Utility Styling:** `clsx`, `tailwind-merge`
- **Caching & Revalidation:** On-demand ISR via `/api/revalidate`

## Fitur Utama

### Halaman Publik
- **Hero Full-Screen Parallax:** Teks raksasa `PORTOFOLIO NATH` di belakang foto setengah badan transparan dengan efek scroll parallax dua arah dan animasi ketik berurutan.
- **Tentang (`/about` & `#tentang`):** Profil pemilik dengan foto transparan beranimasi hover (grayscale → berwarna) serta tautan unduh CV PDF.
- **Proyek (`/projects` & `/projects/[slug]`):** Carousel horizontal di landing page dan halaman detail lengkap dengan dukungan dua tautan GitHub (**Frontend** & **Backend**) serta tautan tambahan.
- **Keahlian (`/skills`):** Marquee teknologi 2 baris yang bergerak otomatis secara berlawanan arah lengkap dengan ikon teknologi.
- **Pengalaman (`/experience`) & Pendidikan (`/education`):** Riwayat organisasi, karier, dan akademik yang terstruktur.
- **Prestasi & Sertifikat (`/achievements`):** Grid sertifikat berbasis gambar dengan **Lightbox HD**.
- **Galeri (`/gallery`):** Dokumentasi visual dengan marquee 2 baris dan **Lightbox HD**.
- **Kontak (`/contact` & `#kontak`):** Layout simetris 50/50 dengan formulir pesan tervalidasi yang terhubung ke Backend API.
- **Light / Dark Mode:** Toggle tema langsung dari navbar (default: Light Mode).
- **Scroll Parallax & Typing Headings:** Pita teks parallax `PORTOFOLIO NATH` dan efek ketik halus tanpa layout shift di setiap judul section.
- **Kebijakan Privasi (`/privacy-policy`):** Halaman informasi privasi.

### Admin CMS (`/admin`)
- Login terproteksi berbasis HTTP-only cookie JWT & CSRF token (`/admin/login`).
- Sidebar tetap (fixed) yang tidak ikut ter-scroll.
- Manajemen konten lengkap:
  - **Dashboard** ringkasan data portofolio
  - **Profile** (biodata, upload foto profil & CV PDF)
  - **Hero Slides** (kelola multi-slide Hero)
  - **Social Links**
  - **Skills** & **Technologies**
  - **Projects** (thumbnail, galeri proyek, status, teknologi, GitHub FE/BE, tautan tambahan)
  - **Experience** & **Education**
  - **Achievements** (upload sertifikat gambar/PDF)
  - **Gallery** (upload, edit, ganti foto, hapus)
  - **Messages** (pesan masuk dari halaman kontak)
  - **Settings** (SEO, warna aksen, favicon, background Hero cadangan)

## Struktur Folder

```text
frontend/
├── public/
│   └── images/              # Aset statis publik (foto Hero transparan, dll.)
├── src/
│   ├── app/
│   │   ├── (public)/        # Route publik: /, /about, /projects, /skills,
│   │   │                    # /experience, /education, /achievements,
│   │   │                    # /gallery, /contact, /privacy-policy
│   │   ├── admin/
│   │   │   ├── login/       # Halaman login Admin CMS
│   │   │   └── (protected)/ # Halaman CRUD Admin CMS terproteksi
│   │   └── api/
│   │       └── revalidate/  # Route handler On-Demand ISR revalidation
│   ├── components/
│   │   ├── admin/           # Komponen shell & form Admin CMS
│   │   ├── public/          # Komponen section halaman publik (Hero, Grid, Footer, dll.)
│   │   ├── shared/          # Komponen bersama (Parallax, TypingText, Theme, Ikon)
│   │   └── ui/              # Komponen UI dasar reusable
│   ├── lib/
│   │   └── validations/     # Skema validasi Zod & helper API
│   └── types/               # Definisi tipe TypeScript
├── .env.example             # Template environment variable
└── package.json
```

## Setup & Menjalankan Secara Lokal

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi Environment Variable
Salin `.env.example` menjadi `.env.local` di root folder `frontend/`, lalu sesuaikan nilainya:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
REVALIDATE_SECRET=change-this-revalidate-secret
```

> **Catatan:** Pastikan `REVALIDATE_SECRET` sama dengan yang dikonfigurasi pada backend, dan jangan pernah melakukan commit file `.env.local` ke repository Git.

### 3. Jalankan Server Development
```bash
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

### 4. Pengecekan Tipe & Build Produksi
```bash
npm run typecheck
npm run build
npm run start
```

## Script Tersedia

| Script | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Next.js |
| `npm run build` | Build aplikasi untuk produksi |
| `npm run start` | Menjalankan server produksi Next.js |
| `npm run typecheck` | Pengecekan tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Menjalankan ESLint (`next lint`) |

## Repository Terkait

- **Backend API & CMS:** [Be-porto-new](https://github.com/lanjib13/Be-porto-new)
