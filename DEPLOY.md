# Deployment Guide

Target setup: **MongoDB Atlas** (free M0) + **Railway** (backend) + **Vercel** (frontend). Total cost: $0 for a demo.

> ⚠️ The backend uses local disk for avatar uploads (`/server/uploads/avatars/`). Railway/Render free tiers have **ephemeral disks** — uploaded files are wiped on every deploy or restart. For real production, swap [middleware/upload.js](server/middleware/upload.js) to use Cloudinary or S3. The demo is fine.

---

## 1. MongoDB Atlas

If you haven't already during local setup:

1. [cloud.mongodb.com](https://cloud.mongodb.com) → create a free **M0** cluster.
2. **Database Access** → add a user (alphanumeric password to avoid URL-encoding headaches).
3. **Network Access** → add IP `0.0.0.0/0` (allow from anywhere — required because Railway IPs aren't predictable).
4. **Database** → **Connect** → **Drivers** → copy the URI. Add `/socialMedia` before the `?`:
   ```
   mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/socialMedia?retryWrites=true&w=majority
   ```

---

## 2. Deploy the backend to Railway

1. Push your project to GitHub (the whole repo, not just `/server`).
2. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo** → pick this repo.
3. Settings → **Root Directory** → set to `server`.
4. Settings → **Build Command** → `npm install`. **Start Command** → `node server.js`.
5. **Variables** tab → add:
   | Key             | Value                                                                 |
   |-----------------|-----------------------------------------------------------------------|
   | `MONGODB_URI`   | Your Atlas URI from step 1                                            |
   | `JWT_SECRET`    | Run `openssl rand -hex 32` locally, paste the output                  |
   | `JWT_EXPIRES`   | `7d`                                                                  |
   | `CLIENT_ORIGIN` | Your Vercel URL (set after step 3 — start with `*`, tighten later)    |
   | `PORT`          | Leave unset — Railway sets this automatically                         |
6. **Settings** → **Networking** → **Generate Domain** to get a public URL like `https://your-app.up.railway.app`.
7. Test: open `https://your-app.up.railway.app/health` — should return `{"ok":true}`.

---

## 3. Deploy the frontend to Vercel

The frontend is static — no build needed.

1. [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
2. **Root Directory** → set to `client`.
3. **Framework Preset** → **Other** (no framework).
4. **Build & Output Settings** → override **Build Command** to be empty, **Output Directory** to `.`.
5. Before deploying, update [client/js/config.js](client/js/config.js) to point at your Railway URL:
   ```js
   window.APP_CONFIG = {
     API_BASE: 'https://your-app.up.railway.app',
   };
   ```
   Commit and push. Vercel auto-deploys.
6. After deploy, copy the Vercel URL (e.g. `https://your-app.vercel.app`) and go back to Railway → update `CLIENT_ORIGIN` to that exact URL (no trailing slash). Redeploy.

---

## 4. Verify end-to-end

1. Open `https://your-app.vercel.app/register.html` — create an account.
2. Post something — should persist in Atlas.
3. Atlas → **Browse Collections** → confirm `socialMedia.users` and `socialMedia.posts` are populated.
4. Open browser DevTools → Network — confirm requests go to your Railway URL with the JWT header.

---

## Common deploy gotchas

| Symptom                                              | Fix                                                                              |
|------------------------------------------------------|----------------------------------------------------------------------------------|
| `CORS error` in browser console                      | `CLIENT_ORIGIN` on Railway must match the Vercel origin exactly (scheme + host)  |
| `MongoServerError: bad auth`                         | Wrong password or special chars not URL-encoded. Regenerate with alphanumeric.   |
| Railway crashes with `EADDRINUSE`                    | Don't hardcode `PORT=4000`. Use `process.env.PORT` (we already do)               |
| `Cannot find module '/app/server.js'`                | Root Directory not set to `server` in Railway settings                           |
| Avatars work for 5 min then 404                      | Expected — ephemeral disk on free tier. Migrate to Cloudinary for persistence.   |
| Frontend loads but every API call fails              | Forgot to update `client/js/config.js` with the Railway URL, then redeploy       |

---

## Migrating uploads to Cloudinary (when you outgrow free-tier disk)

Replace [server/middleware/upload.js](server/middleware/upload.js):

1. `npm install cloudinary multer-storage-cloudinary` in `/server`.
2. Add `CLOUDINARY_URL` to Railway env (get it from Cloudinary dashboard).
3. Swap the multer storage from `diskStorage` to `CloudinaryStorage`.
4. `publicAvatarPath` returns the full Cloudinary URL instead of `/uploads/avatars/...`.
5. The frontend's `avatarSrc()` already handles absolute URLs — no client changes needed.
