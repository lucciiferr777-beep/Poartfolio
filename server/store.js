import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import dns from 'dns';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { PortfolioModel, MessageModel, AdminModel } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, 'data');
const PORTFOLIO_PATH = path.join(DATA_DIR, 'portfolio.json');
const MESSAGES_PATH = path.join(DATA_DIR, 'messages.json');
const ADMIN_PATH = path.join(DATA_DIR, 'admin.json');

let useMongo = false;

export function getDbMode() {
  return useMongo ? 'mongodb' : 'local-json';
}

export async function initStore() {
  let uri = (process.env.MONGODB_URI || '').trim();
  // Auto-clean accidental prefixes (e.g. "MONGODB_URI=", "url - ", quotes) from env vars
  const schemeIdx = uri.search(/mongodb(\+srv)?:\/\//i);
  if (schemeIdx > 0) {
    uri = uri.slice(schemeIdx);
  }
  uri = uri.replace(/^["']+|["']+$/g, '').trim();

  if (!uri) {
    console.log('ℹ️ MONGODB_URI not set — using local JSON store.');
    useMongo = false;
    return 'local-json';
  }

  try {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    } catch (firstErr) {
      if (/querySrv|ECONNREFUSED|ETIMEOUT|ENOTFOUND/i.test(firstErr.message)) {
        console.log('ℹ️ Retrying MongoDB SRV lookup via public DNS (8.8.8.8, 1.1.1.1)...');
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      } else {
        throw firstErr;
      }
    }
    useMongo = true;
    console.log('🍃 MongoDB Atlas connected successfully!');

    // Auto-seed portfolio document in MongoDB on first run if empty
    const existing = await PortfolioModel.findById('main').lean();
    if (!existing) {
      const seedData = await readJson(PORTFOLIO_PATH, {});
      await PortfolioModel.findByIdAndUpdate(
        'main',
        { _id: 'main', data: seedData },
        { upsert: true, returnDocument: 'after' }
      );
      console.log('🌱 Seeded initial portfolio data into MongoDB Atlas.');
    }

    await ensureAdminSeeded();
    return 'mongodb';
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    throw err;
  }
}

// Simple in-process write mutex to prevent race conditions during atomic writes
let writeQueue = Promise.resolve();
function withWriteLock(fn) {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

async function atomicWriteJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

async function readJson(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

// Strict safe URL check (prevents javascript: or data: XSS in dynamic image/link fields)
const safeUrlOrPath = z
  .string()
  .max(500)
  .refine(
    (v) =>
      v === '' ||
      v.startsWith('/') ||
      v.startsWith('https://') ||
      v.startsWith('http://') ||
      v.startsWith('mailto:') ||
      v.startsWith('tel:'),
    { message: 'URL must be a relative path or http(s)/mailto/tel link' }
  );

export const portfolioUpdateSchema = z.object({
  media: z
    .object({
      heroBg: safeUrlOrPath,
      directorPortrait: safeUrlOrPath,
      menuPortrait: safeUrlOrPath,
      ctaThumb: safeUrlOrPath,
    })
    .partial()
    .optional(),
  sectionHeadings: z.record(z.string().max(180)).optional(),
  sectionVisibility: z.record(z.boolean()).optional(),
  strengthTags: z.array(z.string().min(1).max(60)).optional(),
  profile: z
    .object({
      name: z.string().min(1).max(80),
      firstName: z.string().min(1).max(40),
      navLabel: z.string().min(1).max(40),
      tagline: z.string().max(180),
      heroScriptTop: z.string().max(60),
      heroLine1: z.string().max(40),
      heroLine2: z.string().max(40),
      heroScriptBottom: z.string().max(60),
      heroSummary: z.string().max(500),
      directorTitle1: z.string().max(40),
      directorTitle2: z.string().max(40),
      directorScript: z.string().max(60),
      sinceLabel: z.string().max(40),
      sinceCopy: z.string().max(180),
      email: z.string().email().max(120),
      phone: z.string().max(30),
      location: z.string().max(100),
      aboutBio1: z.string().max(600),
      aboutBio2: z.string().max(600),
      availableForWork: z.boolean().optional(),
      socials: z.array(
        z.object({
          label: z.string().min(1).max(30),
          url: safeUrlOrPath,
        })
      ),
    })
    .partial()
    .optional(),
  services: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(80),
        meta: z.string().max(80),
        metaPosition: z.enum(['left', 'right']).default('right'),
        description: z.string().max(400),
        image: safeUrlOrPath,
        video: safeUrlOrPath.optional(),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  series: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(60),
        subtitle: z.string().max(140),
        image: safeUrlOrPath,
        video: safeUrlOrPath.optional(),
        tools: z.array(z.string().max(40)),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  insights: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        number: z.string().min(1).max(16),
        unit: z.string().min(1).max(24),
        title: z.string().min(1).max(80),
        description: z.string().max(350),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  works: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(80),
        date: z.string().max(30),
        category: z.string().max(40),
        client: z.string().max(80),
        image: safeUrlOrPath,
        video: safeUrlOrPath.optional(),
        summary: z.string().max(800),
        tools: z.array(z.string().max(40)),
        highlights: z.array(z.string().max(180)),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  testimonials: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        quote: z.string().min(5).max(600),
        name: z.string().min(1).max(60),
        role: z.string().max(80),
        avatar: safeUrlOrPath,
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  skillsMarquee: z.array(z.string().min(1).max(40)).optional(),
  experience: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(80),
        role: z.string().max(180),
        year: z.string().max(30),
        type: z.enum(['work', 'education']).default('work'),
        bullets: z.array(z.string().max(260)),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  disciplines: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        name: z.string().min(1).max(40),
        count: z.string().max(10),
        previewLeft: safeUrlOrPath,
        previewRight: safeUrlOrPath,
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  strengths: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(50),
        subtitle: z.string().max(120),
        image: safeUrlOrPath,
        accent: z.string().max(30),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  passions: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(50),
        image: safeUrlOrPath,
        video: safeUrlOrPath.optional(),
        caption: z.string().max(200),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
  articles: z
    .array(
      z.object({
        id: z.string().min(1).max(60),
        title: z.string().min(1).max(100),
        date: z.string().max(30),
        readTime: z.string().max(20),
        image: safeUrlOrPath,
        video: safeUrlOrPath.optional(),
        excerpt: z.string().max(300),
        content: z.string().max(4000),
        hidden: z.boolean().optional(),
      })
    )
    .optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email').max(120),
  service: z.string().trim().max(80).optional().default('General Inquiry'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
  website: z.string().max(200).optional(), // honeypot anti-spam field
});

export async function getPortfolio() {
  if (useMongo) {
    const doc = await PortfolioModel.findById('main').lean();
    if (doc?.data) return doc.data;
    const seed = await readJson(PORTFOLIO_PATH, {});
    await PortfolioModel.findByIdAndUpdate(
      'main',
      { _id: 'main', data: seed },
      { upsert: true }
    );
    return seed;
  }
  return readJson(PORTFOLIO_PATH, {});
}

export async function updatePortfolio(patch) {
  if (useMongo) {
    const doc = await PortfolioModel.findById('main').lean();
    const current = doc?.data || (await readJson(PORTFOLIO_PATH, {}));
    const updated = { ...current };
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (
        (key === 'profile' ||
          key === 'media' ||
          key === 'sectionHeadings' ||
          key === 'sectionVisibility') &&
        current[key] &&
        typeof current[key] === 'object'
      ) {
        updated[key] = { ...current[key], ...value };
      } else {
        updated[key] = value;
      }
    }
    updated.updatedAt = new Date().toISOString();
    await PortfolioModel.findByIdAndUpdate(
      'main',
      { _id: 'main', data: updated },
      { upsert: true, returnDocument: 'after' }
    );
    return updated;
  }

  return withWriteLock(async () => {
    const current = await readJson(PORTFOLIO_PATH, {});
    const updated = { ...current };
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (
        (key === 'profile' ||
          key === 'media' ||
          key === 'sectionHeadings' ||
          key === 'sectionVisibility') &&
        current[key] &&
        typeof current[key] === 'object'
      ) {
        updated[key] = { ...current[key], ...value };
      } else {
        updated[key] = value;
      }
    }
    updated.updatedAt = new Date().toISOString();
    await atomicWriteJson(PORTFOLIO_PATH, updated);
    return updated;
  });
}

function serializeMessage(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    service: doc.service,
    message: doc.message,
    read: Boolean(doc.read),
    status: doc.status || 'pending',
    replyText: doc.replyText || '',
    repliedAt:
      doc.repliedAt instanceof Date ? doc.repliedAt.toISOString() : doc.repliedAt || null,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
  };
}

export async function getMessages() {
  if (useMongo) {
    const list = await MessageModel.find().sort({ createdAt: -1 }).limit(500).lean();
    return list.map(serializeMessage);
  }
  return readJson(MESSAGES_PATH, []);
}

export async function addMessage({ name, email, service, message }) {
  if (useMongo) {
    const created = await MessageModel.create({
      name,
      email,
      service,
      message,
      read: false,
      status: 'pending',
      replyText: '',
      repliedAt: null,
    });
    return serializeMessage(created);
  }
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const item = {
      id: crypto.randomUUID(),
      name,
      email,
      service,
      message,
      read: false,
      status: 'pending',
      replyText: '',
      repliedAt: null,
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    await atomicWriteJson(MESSAGES_PATH, list.slice(0, 500));
    return item;
  });
}

export async function updateMessage(id, patch = {}) {
  const allowed = {};
  if (typeof patch.read === 'boolean') allowed.read = patch.read;
  if (['pending', 'accepted', 'rejected'].includes(patch.status)) allowed.status = patch.status;
  if (typeof patch.replyText === 'string') {
    allowed.replyText = patch.replyText.trim().slice(0, 2000);
    allowed.repliedAt = allowed.replyText ? new Date() : null;
    if (allowed.replyText) allowed.read = true;
  }

  if (useMongo) {
    if (!mongoose.isValidObjectId(id)) return null;
    const updated = await MessageModel.findByIdAndUpdate(
      id,
      { $set: allowed },
      { returnDocument: 'after' }
    ).lean();
    return updated ? serializeMessage(updated) : null;
  }
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    list[idx] = {
      ...list[idx],
      ...allowed,
      repliedAt:
        allowed.repliedAt instanceof Date
          ? allowed.repliedAt.toISOString()
          : allowed.repliedAt ?? list[idx].repliedAt ?? null,
    };
    await atomicWriteJson(MESSAGES_PATH, list);
    return list[idx];
  });
}

export async function markMessageRead(id, read = true) {
  return updateMessage(id, { read });
}

export async function deleteMessage(id) {
  if (useMongo) {
    if (!mongoose.isValidObjectId(id)) return false;
    const deleted = await MessageModel.findByIdAndDelete(id).lean();
    return Boolean(deleted);
  }
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const next = list.filter((m) => m.id !== id);
    if (next.length === list.length) return false;
    await atomicWriteJson(MESSAGES_PATH, next);
    return true;
  });
}

export async function ensureAdminSeeded() {
  const defaultEmail = (process.env.ADMIN_EMAIL || 'hraj70799@gmail.com').trim().toLowerCase();
  const isProd = process.env.NODE_ENV === 'production';

  const getInitialPassword = () => {
    if (process.env.ADMIN_INITIAL_PASSWORD && process.env.ADMIN_INITIAL_PASSWORD.length >= 8) {
      return process.env.ADMIN_INITIAL_PASSWORD;
    }
    if (isProd) {
      const randomPass = crypto.randomBytes(18).toString('base64url');
      console.warn('⚠️ ADMIN_INITIAL_PASSWORD not set in production. Generated one-time secure password:', randomPass);
      return randomPass;
    }
    return crypto.randomBytes(12).toString('base64url');
  };

  if (useMongo) {
    const existing = await AdminModel.findById('primary-admin').lean();
    if (existing?.email && existing?.passwordHash) {
      return { ...existing, tokenVersion: Number(existing.tokenVersion || 0) };
    }
    const passwordHash = await bcrypt.hash(getInitialPassword(), 12);
    const created = await AdminModel.findByIdAndUpdate(
      'primary-admin',
      {
        _id: 'primary-admin',
        email: defaultEmail,
        passwordHash,
        tokenVersion: 0,
        mustChangePassword: !process.env.ADMIN_INITIAL_PASSWORD,
      },
      { upsert: true, returnDocument: 'after' }
    ).lean();
    return created;
  }

  const existing = await readJson(ADMIN_PATH, null);
  if (existing && existing.email && existing.passwordHash) {
    return { ...existing, tokenVersion: Number(existing.tokenVersion || 0) };
  }
  const passwordHash = await bcrypt.hash(getInitialPassword(), 12);
  const record = {
    email: defaultEmail,
    passwordHash,
    tokenVersion: 0,
    mustChangePassword: !process.env.ADMIN_INITIAL_PASSWORD,
    createdAt: new Date().toISOString(),
  };
  await atomicWriteJson(ADMIN_PATH, record);
  return record;
}

export async function getAdminRecord() {
  return ensureAdminSeeded();
}

export async function verifyAdmin(email, password) {
  const admin = await ensureAdminSeeded();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const emailMatch = normalizedEmail === admin.email.toLowerCase();
  // Always run bcrypt.compare even if email doesn't match (prevents timing enumeration)
  const passMatch = await bcrypt.compare(String(password || ''), admin.passwordHash);
  if (!emailMatch || !passMatch) return null;
  return {
    email: admin.email,
    tokenVersion: Number(admin.tokenVersion || 0),
    mustChangePassword: Boolean(admin.mustChangePassword),
  };
}

export async function updateAdminPassword(currentPassword, newPassword) {
  const admin = await ensureAdminSeeded();
  const currentMatch = await bcrypt.compare(String(currentPassword || ''), admin.passwordHash);
  if (!currentMatch) {
    const err = new Error('Current password is incorrect');
    err.status = 401;
    throw err;
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const nextVersion = Number(admin.tokenVersion || 0) + 1;

  if (useMongo) {
    const updated = await AdminModel.findByIdAndUpdate(
      'primary-admin',
      {
        email: admin.email,
        passwordHash,
        tokenVersion: nextVersion,
        mustChangePassword: false,
      },
      { upsert: true, returnDocument: 'after' }
    ).lean();
    return { email: updated.email, tokenVersion: Number(updated.tokenVersion || nextVersion) };
  }

  return withWriteLock(async () => {
    const updated = {
      ...admin,
      passwordHash,
      tokenVersion: nextVersion,
      mustChangePassword: false,
      updatedAt: new Date().toISOString(),
    };
    await atomicWriteJson(ADMIN_PATH, updated);
    return { email: updated.email, tokenVersion: nextVersion };
  });
}
