import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  initStore,
  getDbMode,
  getPortfolio,
  updatePortfolio,
  portfolioUpdateSchema,
  getMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  contactMessageSchema,
  ensureAdminSeeded,
  getAdminRecord,
  verifyAdmin,
  updateAdminPassword,
} from './store.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, '..', 'dist');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Secure file upload configuration (images & videos only, UUID names, 25MB max)
const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
]);

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME.get(file.mimetype) || '.bin';
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WEBP, GIF images and MP4/WEBM videos are allowed'));
    }
    return cb(null, true);
  },
});

const PORT = Number(process.env.PORT) || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';
const FORCE_HTTPS = process.env.FORCE_HTTPS === 'true';

// Use env JWT_SECRET or generate a cryptographically secure ephemeral secret per process
const JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 24
    ? process.env.JWT_SECRET
    : crypto.randomBytes(48).toString('hex');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers via Helmet (safe for both HTTP localhost and HTTPS production)
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    hsts: FORCE_HTTPS,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        mediaSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: FORCE_HTTPS ? [] : null,
      },
    },
  })
);

// Strict CORS configuration (auto-allows Render's own URL too)
const allowedOrigins = [
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  ...(process.env.RENDER_EXTERNAL_URL ? [process.env.RENDER_EXTERNAL_URL.trim()] : []),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || (!IS_PROD && origin.startsWith('http://localhost'))) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

// Safe JSON body limit
app.use(express.json({ limit: '200kb' }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again shortly.' },
});

const JWT_ISSUER = 'harsh-portfolio-api';
const JWT_AUDIENCE = 'harsh-portfolio-admin';

// Strict brute-force protection for Admin Login (5 attempts per 15 min)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many failed login attempts. Locked for 15 minutes.' },
});

// Anti-spam limiter for Contact Form
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Message limit reached. Please email directly at hraj70799@gmail.com.' },
});

app.use('/api', apiLimiter);

// JWT verification middleware (checks signature, issuer, audience, role & tokenVersion)
async function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = authHeader.slice(7).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const admin = await getAdminRecord();
    if (Number(payload.tv || 0) !== Number(admin.tokenVersion || 0)) {
      return res.status(401).json({ error: 'Session invalidated. Please sign in again.' });
    }
    req.admin = { email: payload.email, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'harsh-raj-portfolio-api',
    database: getDbMode(),
    timestamp: new Date().toISOString(),
  });
});

// PUBLIC: Fetch full dynamic portfolio data
app.get('/api/portfolio', async (_req, res, next) => {
  try {
    const data = await getPortfolio();
    res.set('Cache-Control', 'no-cache');
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// PUBLIC: Submit Contact / Inquiry form (validated + honeypot + rate-limited)
app.post('/api/contact', contactLimiter, async (req, res, next) => {
  try {
    const parsed = contactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    // Silent discard if honeypot field was filled by a bot
    if (parsed.data.website && parsed.data.website.length > 0) {
      return res.status(201).json({ ok: true, message: 'Thank you for reaching out!' });
    }
    const saved = await addMessage(parsed.data);
    return res.status(201).json({
      ok: true,
      id: saved.id,
      message: 'Message received! Harsh will get back to you soon.',
    });
  } catch (err) {
    next(err);
  }
});

// AUTH: Admin login
app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const admin = await verifyAdmin(email, password);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { email: admin.email, role: 'admin', tv: admin.tokenVersion },
      JWT_SECRET,
      {
        algorithm: 'HS256',
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        expiresIn: '6h',
      }
    );
    return res.json({ token, admin: { email: admin.email, mustChangePassword: admin.mustChangePassword } });
  } catch (err) {
    next(err);
  }
});

// AUTH: Verify current session
app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ admin: { email: req.admin.email, role: req.admin.role } });
});

// AUTH: Change admin password (requires currentPassword & invalidates all old JWTs)
app.post('/api/auth/change-password', requireAdmin, async (req, res, next) => {
  try {
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!currentPassword) {
      return res.status(400).json({ error: 'Current password is required' });
    }
    if (newPassword.length < 10 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 10 and 128 characters' });
    }
    const updated = await updateAdminPassword(currentPassword, newPassword);
    const freshToken = jwt.sign(
      { email: updated.email, role: 'admin', tv: updated.tokenVersion },
      JWT_SECRET,
      {
        algorithm: 'HS256',
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
        expiresIn: '6h',
      }
    );
    return res.json({ ok: true, token: freshToken, admin: { email: updated.email } });
  } catch (err) {
    next(err);
  }
});

// ADMIN: Update portfolio content dynamically (strictly validated with Zod)
app.put('/api/portfolio', requireAdmin, async (req, res, next) => {
  try {
    const parsed = portfolioUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid portfolio data',
        details: parsed.error.flatten(),
      });
    }
    const updated = await updatePortfolio(parsed.data);
    return res.json({ ok: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// ADMIN: List contact messages
app.get('/api/messages', requireAdmin, async (_req, res, next) => {
  try {
    const messages = await getMessages();
    return res.json({ messages });
  } catch (err) {
    next(err);
  }
});

// ADMIN: Update message (read/unread, accept/reject status, save reply)
app.patch('/api/messages/:id', requireAdmin, async (req, res, next) => {
  try {
    const patch = {};
    if (typeof req.body?.read === 'boolean') patch.read = req.body.read;
    if (['pending', 'accepted', 'rejected'].includes(req.body?.status)) {
      patch.status = req.body.status;
    }
    if (typeof req.body?.replyText === 'string') {
      patch.replyText = req.body.replyText;
    }
    const updated = await updateMessage(req.params.id, patch);
    if (!updated) return res.status(404).json({ error: 'Message not found' });
    return res.json({ ok: true, message: updated });
  } catch (err) {
    next(err);
  }
});

// ADMIN: Delete message
app.delete('/api/messages/:id', requireAdmin, async (req, res, next) => {
  try {
    const deleted = await deleteMessage(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Message not found' });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ADMIN: Upload image or video file securely
app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    const url = `/uploads/${req.file.filename}`;
    const isVideo = req.file.mimetype.startsWith('video/');
    return res.status(201).json({
      ok: true,
      url,
      filename: req.file.filename,
      type: isVideo ? 'video' : 'image',
      size: req.file.size,
    });
  });
});

// Serve uploaded media files safely
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: IS_PROD ? '7d' : 0,
    setHeaders: (res) => {
      res.set('X-Content-Type-Options', 'nosniff');
    },
  })
);

// Serve built Vite SPA in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { maxAge: IS_PROD ? '7d' : 0 }));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Global error handler (never leaks stack traces to clients)
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
});

async function start() {
  try {
    await initStore();
    await ensureAdminSeeded();
    app.listen(PORT, () => {
      console.log(`✅ Harsh Raj Portfolio Server running at http://localhost:${PORT} [DB: ${getDbMode()}]`);
    });
  } catch (err) {
    console.error('❌ Server startup aborted:', err.message);
    process.exit(1);
  }
}

start();
