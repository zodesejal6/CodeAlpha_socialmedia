# Mini Social Media Platform

Lightweight full-stack social platform. Express + MongoDB backend, vanilla HTML/CSS/JS frontend.

See [project_description.md](project_description.md), [roadmap.md](roadmap.md), [tech_stack.md](tech_stack.md), and [sprint_planning.md](sprint_planning.md) for scope.

## Stack

- **Backend:** Node.js + Express + Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JWT (stored in `localStorage`)
- **Frontend:** Vanilla HTML/CSS/JS, served via `live-server`

## Project layout

```
/server   Express API (port 4000 by default)
/client   Static frontend (port 5500 by default)
```

## First-time setup

### 1. Backend

```bash
cd server
npm install
npm run dev
```

The API will run at `http://localhost:4000`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Opens `http://localhost:5500` in your browser.

## Environment variables (`server/.env`)

| Key            | Description                                  |
|----------------|----------------------------------------------|
| `PORT`         | Express port (default 4000)                  |
| `MONGODB_URI`  | MongoDB Atlas connection string              |
| `JWT_SECRET`   | Secret used to sign JWTs                     |
| `JWT_EXPIRES`  | Token lifetime (default `7d`)                |
| `CLIENT_ORIGIN`| Allowed CORS origin (default `http://localhost:5500`) |

## API

### Auth
| Method | Route              | Auth | Description                  |
|--------|--------------------|------|------------------------------|
| POST   | `/auth/register`   | no   | Create user, return JWT      |
| POST   | `/auth/login`      | no   | Verify password, return JWT  |
| GET    | `/auth/me`         | yes  | Current user                 |

### Users
| Method | Route                    | Auth     | Description                                |
|--------|--------------------------|----------|--------------------------------------------|
| GET    | `/users/:id`             | optional | Public profile + counts + `followedByMe`   |
| GET    | `/users/:id/posts`       | optional | Paginated posts by user                    |
| POST   | `/users/:id/follow`      | yes      | Follow user                                |
| DELETE | `/users/:id/follow`      | yes      | Unfollow user                              |

### Posts
| Method | Route                       | Auth     | Description                                |
|--------|-----------------------------|----------|--------------------------------------------|
| GET    | `/posts`                    | optional | Global feed (paginated, 20/page)           |
| POST   | `/posts`                    | yes      | Create post (max 280 chars)                |
| GET    | `/posts/:id`                | optional | Single post                                |
| DELETE | `/posts/:id`                | yes      | Delete own post (cascades likes/comments)  |
| POST   | `/posts/:id/like`           | yes      | Toggle like, returns `{ liked, likeCount }`|
| GET    | `/posts/:id/comments`       | no       | List comments                              |
| POST   | `/posts/:id/comments`       | yes      | Add comment                                |

### Feed
| Method | Route       | Auth | Description                                  |
|--------|-------------|------|----------------------------------------------|
| GET    | `/feed`     | yes  | Posts from followed users (and self)         |

### Users (Sprint 3)
| Method | Route              | Auth | Description                                  |
|--------|--------------------|------|----------------------------------------------|
| GET    | `/users?q=<name>`  | no   | Prefix-match search by username (limit 10)   |
| PUT    | `/users/me`        | yes  | Update bio and/or avatar (multipart/form-data)|

### Notifications (Sprint 3)
| Method | Route                          | Auth | Description                            |
|--------|--------------------------------|------|----------------------------------------|
| GET    | `/notifications`               | yes  | List recent (default 20, max 50)       |
| GET    | `/notifications/unread-count`  | yes  | `{ count }` — for the bell badge       |
| PATCH  | `/notifications/:id/read`      | yes  | Mark one read                          |
| PATCH  | `/notifications/read-all`      | yes  | Mark all read                          |

### Uploads
Avatars are served from `GET /uploads/avatars/<filename>` (Express static). The frontend's `avatarSrc()` helper prefixes the API base.

### Pagination
All list endpoints accept `?page=N&limit=N` (default page=1, limit=20, max limit=50).

## Sprint progress

- [x] Sprint 1 — Auth + DB foundation
- [x] Sprint 2 — Posts, likes, comments, follow
- [x] Sprint 3 — Avatar upload, search, notifications, mobile, deploy docs

See [DEPLOY.md](DEPLOY.md) for production deployment instructions.
