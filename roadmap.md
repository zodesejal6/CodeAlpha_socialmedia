# Roadmap — Mini Social Media Platform

## Vision

Ship a working, deployable mini social media platform across 3 weeks. The roadmap is intentionally linear — each phase gates the next. No skipping ahead.

---

## Timeline Overview

```
Week 1          Week 2          Week 3          Post-submission
──────────────────────────────────────────────────────────────
[ Foundation ]  [ Social Core ] [ Polish + Deploy ] [ v2 ideas ]
Auth · DB       Posts · Likes   Profile · Search    DMs · Media
User model      Comments        Notifications       Real-time feed
                Follow system   Deploy              
```

---

## Phase 1 — Foundation (Week 1)

**Theme:** Nothing works until auth works.

| Milestone | Status |
|-----------|--------|
| Repo initialised, folder structure set | ⬜ Todo |
| Django/Express project running locally | ⬜ Todo |
| PostgreSQL connected, migrations run | ⬜ Todo |
| Register + Login APIs returning JWT | ⬜ Todo |
| Frontend login/register forms wired | ⬜ Todo |
| Token stored and sent on all requests | ⬜ Todo |

**Exit criteria:** A user can register, log in, and hit a protected route. That's it.

---

## Phase 2 — Social Core (Week 2)

**Theme:** The features that make it a social platform.

| Milestone | Status |
|-----------|--------|
| Post creation + feed API | ⬜ Todo |
| Post UI — create + display | ⬜ Todo |
| Like toggle (API + UI) | ⬜ Todo |
| Comment creation + display | ⬜ Todo |
| Follow / unfollow (API + UI) | ⬜ Todo |
| Personalised feed (followed users only) | ⬜ Todo |

**Exit criteria:** A logged-in user can post, like, comment, and follow another user. The feed updates accordingly.

---

## Phase 3 — Polish & Deploy (Week 3)

**Theme:** Make it presentable and publicly accessible.

| Milestone | Status |
|-----------|--------|
| Profile page with avatar upload | ⬜ Todo |
| Edit profile (bio, avatar) | ⬜ Todo |
| User search | ⬜ Todo |
| Responsive UI (mobile pass) | ⬜ Todo |
| In-app notifications (P1) | ⬜ Todo |
| Explore feed (public timeline) | ⬜ Todo |
| Deploy to Railway / Render + Vercel | ⬜ Todo |
| README with setup + live URL | ⬜ Todo |

**Exit criteria:** App is live at a public URL. All P0 features functional on mobile and desktop.

---

## Post-Submission Ideas (v2)

These are explicitly out of scope for v1 but worth noting for future iterations:

| Feature | Complexity | Notes |
|---------|-----------|-------|
| Real-time feed updates | Medium | WebSocket / SSE — fits Task 3 scope |
| Direct messaging | Medium | Requires message model + inbox UI |
| Image/video posts | Medium | CDN + presigned upload URLs |
| Hashtags + topic pages | Low | Tag model, filter by tag endpoint |
| Post bookmarks | Low | Many-to-many: users ↔ posts |
| Moderation / report system | High | Admin role, review queue |
| OAuth login (Google/GitHub) | Medium | Passport.js or django-allauth |

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Auth JWT bugs block Sprint 2 | Medium | High | Nail Sprint 1 exit criteria; test with Postman before moving on |
| Image upload complexity | Medium | Medium | Default to text-only posts; add avatar in Sprint 3 |
| PostgreSQL config issues | Low | High | Use Supabase or Neon managed DB from day 1 |
| Scope creep (adding DMs, stories) | High | Medium | Strictly follow this roadmap; defer v2 features |
| Deploy failures in Sprint 3 | Medium | Medium | Test deploy mid-sprint, not on the last day |

---

## Definition of Done (Project-wide)

- [ ] All P0 Sprint tasks completed and tested
- [ ] App deployed and accessible via public URL
- [ ] README documents: setup steps, env vars, API endpoints
- [ ] Code pushed to GitHub with meaningful commit history
- [ ] No hardcoded secrets in source (use `.env`)
