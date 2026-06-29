# Sprint Planning — Mini Social Media Platform

## Format

- **Sprint duration:** 1 week each
- **Total sprints:** 3
- **Team size:** 1–2 developers (internship scope)
- **Estimation unit:** Story points (1 SP ≈ 2–3 hours of focused work)

---

## Sprint 1 — Foundation & Auth

**Goal:** Project setup, database ready, register/login working end-to-end.

**Duration:** Week 1

| # | Task | Layer | SP | Priority |
|---|------|-------|----|----------|
| 1 | Initialise repo, folder structure, README | Infra | 1 | P0 |
| 2 | Set up Django/Express project with env config | Backend | 2 | P0 |
| 3 | Connect PostgreSQL, run initial migrations | DB | 2 | P0 |
| 4 | `User` model — register API (`POST /auth/register`) | Backend | 2 | P0 |
| 5 | Login API (`POST /auth/login`) — return JWT | Backend | 2 | P0 |
| 6 | JWT middleware for protected routes | Backend | 2 | P0 |
| 7 | Registration page (HTML form + fetch call) | Frontend | 2 | P0 |
| 8 | Login page + store token in localStorage | Frontend | 2 | P0 |
| 9 | User profile model — bio, avatar URL | Backend | 1 | P1 |
| 10 | GET `/users/:id` — public profile endpoint | Backend | 1 | P1 |

**Sprint 1 Definition of Done:**
- [ ] User can register and receive a JWT
- [ ] User can log in and access a protected endpoint
- [ ] Token is stored client-side and sent with subsequent requests
- [ ] Profile record created on registration

---

## Sprint 2 — Posts, Likes, Comments, Follow

**Goal:** All core social features implemented and testable via Postman + basic UI.

**Duration:** Week 2

| # | Task | Layer | SP | Priority |
|---|------|-------|----|----------|
| 1 | `Post` model + `POST /posts` create endpoint | Backend | 2 | P0 |
| 2 | `GET /posts` — global feed (paginated, 20/page) | Backend | 2 | P0 |
| 3 | `GET /posts/:id` — single post view | Backend | 1 | P0 |
| 4 | `DELETE /posts/:id` — owner-only delete | Backend | 1 | P0 |
| 5 | Post creation UI + feed display | Frontend | 3 | P0 |
| 6 | `Like` model + `POST /posts/:id/like` toggle | Backend | 2 | P0 |
| 7 | `Comment` model + `POST /posts/:id/comments` | Backend | 2 | P0 |
| 8 | `GET /posts/:id/comments` — comment list | Backend | 1 | P0 |
| 9 | Like button + comment section in UI | Frontend | 3 | P0 |
| 10 | `Follower` model + `POST /users/:id/follow` | Backend | 2 | P1 |
| 11 | `DELETE /users/:id/follow` — unfollow | Backend | 1 | P1 |
| 12 | `GET /feed` — posts from followed users only | Backend | 2 | P1 |
| 13 | Follow/unfollow button on profile page | Frontend | 2 | P1 |
| 14 | Follower/following count on profile | Frontend | 1 | P1 |

**Sprint 2 Definition of Done:**
- [ ] Logged-in user can create, view, and delete own posts
- [ ] Like toggle works and count is accurate
- [ ] Comments visible per post
- [ ] Follow/unfollow works; feed filters to followed users

---

## Sprint 3 — Polish, Profile, Notifications

**Goal:** UI polished, profile pages complete, optional notifications wired up.

**Duration:** Week 3

| # | Task | Layer | SP | Priority |
|---|------|-------|----|----------|
| 1 | Profile page — avatar upload (`multipart/form-data`) | Backend + Frontend | 3 | P0 |
| 2 | `PUT /users/me` — update bio and avatar | Backend | 2 | P0 |
| 3 | User search — `GET /users?q=name` | Backend | 2 | P0 |
| 4 | Search bar in nav, live results | Frontend | 2 | P0 |
| 5 | Responsive layout audit (mobile breakpoints) | Frontend | 2 | P0 |
| 6 | Error handling — 401, 403, 404 pages | Frontend | 1 | P0 |
| 7 | `Notification` model + create on like/follow/comment | Backend | 2 | P1 |
| 8 | `GET /notifications` — list unread | Backend | 1 | P1 |
| 9 | `PATCH /notifications/:id/read` | Backend | 1 | P1 |
| 10 | Notification bell + dropdown in nav | Frontend | 2 | P1 |
| 11 | Explore feed (all public posts, not just followed) | Backend + Frontend | 2 | P1 |
| 12 | Deploy frontend + backend + connect DB | Infra | 2 | P2 |
| 13 | Write README with setup instructions | Docs | 1 | P2 |

**Sprint 3 Definition of Done:**
- [ ] Profile page shows avatar, bio, posts, follower counts
- [ ] Users discoverable via search
- [ ] App is responsive on mobile
- [ ] Deployed and accessible via public URL (if required)

---

## Velocity Summary

| Sprint | Story Points | Deliverable |
|--------|-------------|-------------|
| Sprint 1 | ~17 SP | Auth + DB foundation |
| Sprint 2 | ~26 SP | Full social core |
| Sprint 3 | ~25 SP | Polish + deploy |
| **Total** | **~68 SP** | **Complete v1** |