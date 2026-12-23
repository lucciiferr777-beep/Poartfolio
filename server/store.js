import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, 'data');
const PORTFOLIO_PATH = path.join(DATA_DIR, 'portfolio.json');
const MESSAGES_PATH = path.join(DATA_DIR, 'messages.json');
const ADMIN_PATH = path.join(DATA_DIR, 'admin.json');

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
  return readJson(PORTFOLIO_PATH, {});
}

export async function updatePortfolio(patch) {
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

export async function getMessages() {
  return readJson(MESSAGES_PATH, []);
}

export async function addMessage({ name, email, service, message }) {
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const item = {
      id: crypto.randomUUID(),
      name,
      email,
      service,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    await atomicWriteJson(MESSAGES_PATH, list.slice(0, 500));
    return item;
  });
}

export async function markMessageRead(id, read = true) {
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const idx = list.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], read };
    await atomicWriteJson(MESSAGES_PATH, list);
    return list[idx];
  });
}

export async function deleteMessage(id) {
  return withWriteLock(async () => {
    const list = await readJson(MESSAGES_PATH, []);
    const next = list.filter((m) => m.id !== id);
    if (next.length === list.length) return false;
    await atomicWriteJson(MESSAGES_PATH, next);
    return true;
  });
}

export async function ensureAdminSeeded() {
  const existing = await readJson(ADMIN_PATH, null);
  if (existing && existing.email && existing.passwordHash) {
    return existing;
  }
  const email = (process.env.ADMIN_EMAIL || 'hraj70799@gmail.com').trim().toLowerCase();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'HarshAdmin@2026';
  const passwordHash = await bcrypt.hash(initialPassword, 12);
  const record = {
    email,
    passwordHash,
    mustChangePassword: !process.env.ADMIN_INITIAL_PASSWORD,
    createdAt: new Date().toISOString(),
  };
  await atomicWriteJson(ADMIN_PATH, record);
  return record;
}

export async function verifyAdmin(email, password) {
  const admin = await ensureAdminSeeded();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const emailMatch = normalizedEmail === admin.email.toLowerCase();
  const passMatch = await bcrypt.compare(String(password || ''), admin.passwordHash);
  if (!emailMatch || !passMatch) return null;
  return { email: admin.email, mustChangePassword: Boolean(admin.mustChangePassword) };
}

export async function updateAdminPassword(newPassword) {
  return withWriteLock(async () => {
    const admin = await ensureAdminSeeded();
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const updated = {
      ...admin,
      passwordHash,
      mustChangePassword: false,
      updatedAt: new Date().toISOString(),
    };
    await atomicWriteJson(ADMIN_PATH, updated);
    return { email: updated.email };
  });
}
