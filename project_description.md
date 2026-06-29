# Project Description — Mini Social Media Platform

## Overview

A lightweight, full-stack social media platform enabling users to create profiles, publish posts, interact via comments and likes, and follow/unfollow other users. The platform prioritises simplicity over feature bloat — no stories, no reels, no algorithmic feed. Just clean social interaction.

---

## Problem Statement

Existing social platforms are overloaded with features, ads, and dark patterns. This platform targets developers and small communities who want a distraction-free, self-hostable social layer.

---

## Core Features

### User System
- Registration and login (email + password)
- Public user profile with bio, avatar, and post count
- Follow / unfollow other users
- Follower and following count

### Post System
- Create, read, and delete text posts (max 280 chars or image + caption)
- Timeline feed showing posts from followed users
- Global explore feed showing all public posts

### Interaction System
- Like / unlike a post
- Comment on a post
- View comment threads per post

### Notifications (Optional — Sprint 3)
- In-app notification when someone follows you
- In-app notification when someone likes or comments on your post

---

## Out of Scope (v1)

- Direct messaging
- Stories / reels
- Video uploads
- Paid tiers
- Admin moderation panel

---

## Target Users

- Developers building on top of the platform
- Small communities (~100–500 active users)
- Educational use (internship project scope)

---

## Success Metrics

| Metric | Target |
|--------|--------|
| User registration | Working end-to-end |
| Post + like + comment | Functional CRUD |
| Follow system | Followers reflected in feed |
| Auth security | JWT-protected routes |
| Responsive UI | Mobile + desktop |