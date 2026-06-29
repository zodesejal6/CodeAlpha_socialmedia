import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AVATAR_DIR = path.resolve(__dirname, '..', 'uploads', 'avatars');
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const ext = EXT[file.mimetype] || 'bin';
    cb(null, `${req.user.id}-${Date.now()}.${ext}`);
  },
});

export const avatarUpload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      const err = new Error('Avatar must be JPEG, PNG, or WebP');
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
}).single('avatar');

export function publicAvatarPath(filename) {
  return `/uploads/avatars/${filename}`;
}

export function diskPathFor(avatarUrl) {
  if (!avatarUrl || !avatarUrl.startsWith('/uploads/avatars/')) return null;
  const filename = path.basename(avatarUrl);
  return path.join(AVATAR_DIR, filename);
}
