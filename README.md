# Blog API Monorepo

Personal Blog CMS with CRUD operations, SEO, and AI Search.

## 🏗️ Architecture

```
blog-api/
├── backend/          # Express + MongoDB API
├── admin/            # React Admin Panel (port 5173)
├── frontend/         # Public Blog (port 3000)
└── shared/           # Shared components (optional)
```

## 🚀 Quick Start

```bash
# Install all dependencies (from root)
npm run install:all

# Run all services
npm run dev

# Or run separately:
npm run dev:backend   # API at http://localhost:5000
npm run dev:admin     # Admin at http://localhost:5173
npm run dev:frontend  # Blog at http://localhost:3000
```

## 📦 Workspaces

This project uses npm workspaces to share dependencies:
- Common packages (React, Axios) are hoisted to root
- Each workspace has its own specific dependencies
- Saves disk space and ensures version consistency

## 🔧 Environment Variables

Copy `.env.example` to `.env` in each workspace:

```bash
cp backend/.env.example backend/.env
cp admin/.env.example admin/.env
cp frontend/.env.example frontend/.env
```

## 📝 Features

- ✅ Markdown Editor with live preview
- ✅ Image upload to Cloudinary
- ✅ SEO optimized (sitemap, meta tags)
- ✅ AI-powered search
- ✅ Bilingual support (TH/EN)
- ✅ Dark mode

## 🚀 Deployment

### Backend (Railway/Render)
```bash
cd backend
npm start
```

### Admin (Vercel)
```bash
cd admin
npm run build
```

### Frontend (Vercel)
```bash
cd frontend
npm run build
```
