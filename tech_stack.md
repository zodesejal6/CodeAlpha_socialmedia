# Tech Stack — Mini Social Media Platform

## Architecture: Monolithic MVC (Internship Scope)

A traditional client-server architecture. One backend process, one database, one frontend. No microservices — keep it deployable on a single VPS.

---

## Frontend

| Layer | Choice | Reason |
|-------|--------|--------|
| Language | HTML + CSS + Vanilla JS | Task requirement; no build tooling needed |
| Styling | CSS (custom) or TailwindCSS CDN | Fast, responsive layout without a bundler |
| HTTP Client | `fetch()` API | Native, no dependency |
| Routing | SPA-lite via `history.pushState` | Single page feel without a framework |

### Optional Upgrade
If the team is comfortable, switch to **React (Vite)** for component reuse (PostCard, ProfileHeader, CommentList). Not required per the task.

---

## Backend

### Option A — Django (Python)

| Layer | Choice |
|-------|--------|
| Framework | Django 4.x + Django REST Framework |
| Auth | `djangorestframework-simplejwt` |
| ORM | Django ORM |
| Image Upload | `Pillow` + local `media/` or Cloudinary |
| CORS | `django-cors-headers` |

```
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers pillow
```

**Use this if:** team knows Python, wants admin panel for free, prefers convention over configuration.

---

### Option B — Express.js (Node.js)

| Layer | Choice |
|-------|--------|
| Framework | Express.js 4.x |
| Auth | `jsonwebtoken` + `bcryptjs` |
| ORM | Prisma or Sequelize |
| Image Upload | `multer` + local storage or Cloudinary |
| CORS | `cors` npm package |

```
npm install express jsonwebtoken bcryptjs cors multer prisma
```

**Use this if:** team knows JavaScript end-to-end, wants a single language stack.

---

## Database

| Choice | Notes |
|--------|-------|
| **PostgreSQL** (recommended) | Relational, handles followers/following join tables cleanly |
| **MySQL** | Acceptable alternative, widely hosted |
| **SQLite** | Development only — not for production |

### Core Schema (ERD outline)

```
users         → id, username, email, password_hash, bio, avatar_url, created_at
posts         → id, user_id (FK), content, image_url, created_at
likes         → id, user_id (FK), post_id (FK), created_at
comments      → id, user_id (FK), post_id (FK), content, created_at
followers     → id, follower_id (FK → users), following_id (FK → users), created_at
notifications → id, user_id (FK), type, ref_id, is_read, created_at  [Sprint 3]
```

---

## Auth

- JWT-based stateless authentication
- Access token stored in `localStorage` (acceptable for internship; use `httpOnly` cookie in production)
- Protected routes: all write operations require `Authorization: Bearer <token>` header

> // SECURITY: localStorage tokens are XSS-vulnerable. For production, migrate to httpOnly cookies.

---

## Deployment (Optional)

| Service | Purpose |
|---------|---------|
| **Railway / Render** | Free-tier backend hosting |
| **Vercel / Netlify** | Frontend static hosting |
| **Supabase / Neon** | Managed PostgreSQL (free tier) |
| **Cloudinary** | Image CDN (free tier, 25GB) |

---

## Dev Tooling

| Tool | Purpose |
|------|---------|
| Git + GitHub | Version control |
| Postman | API testing |
| pgAdmin / TablePlus | DB inspection |
| `.env` files | Secret management |