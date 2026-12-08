import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { db, initDb, inspectTables, getTableData } from './db';
import type { BrandStory, ContactMessage, Product } from '../src/types';

const index = new Hono();

index.use('/api/*', cors({ origin: '*', allowMethods: ['GET', 'POST', 'OPTIONS'], allowHeaders: ['Content-Type', 'Authorization'] }));

const json = <T,>(data: T, message?: string, error?: string, status = 200) =>
  ((__b: any, __s?: any, __h?: any) => new Response(__b, typeof __s === 'object' && __s !== null ? __s : { status: typeof __s === 'number' ? __s : 200, headers: __h }))(JSON.stringify({ data, message: message ?? null, error: error ?? null }), status, {
    'Content-Type': 'application/json; charset=utf-8',
  });

const parseJson = async <T,>(c: any): Promise<T | null> => {
  try {
    return (await c.req.json()) as T;
  } catch {
    return null;
  }
};

const normalizeProduct = (row: any): Product => ({
  id: String(row?.id ?? ''),
  name: String(row?.name ?? ''),
  slug: String(row?.slug ?? ''),
  code: String(row?.code ?? ''),
  category: String(row?.category ?? ''),
  collection: row?.collection ?? null,
  description: String(row?.description ?? ''),
  price: Number(row?.price ?? 0),
  currency: row?.currency ?? 'INR',
  imageUrl: String(row?.imageUrl ?? ''),
  gallery: Array.isArray(row?.gallery) ? row.gallery : typeof row?.gallery === 'string' ? JSON.parse(row.gallery || '[]') : [],
  featured: Boolean(row?.featured ?? false),
  newArrival: Boolean(row?.newArrival ?? false),
  variants: Array.isArray(row?.variants) ? row.variants : typeof row?.variants === 'string' ? JSON.parse(row?.variants || '[]') : [],
  specs: row?.specs && typeof row?.specs === 'string' ? JSON.parse(row.specs) : row?.specs ?? undefined,
  tags: Array.isArray(row?.tags) ? row.tags : typeof row?.tags === 'string' ? JSON.parse(row?.tags || '[]') : [],
  createdAt: row?.createdAt ?? null,
  updatedAt: row?.updatedAt ?? null,
});

const normalizeBrandStory = (row: any): BrandStory => ({
  id: String(row?.id ?? ''),
  title: String(row?.title ?? ''),
  slug: String(row?.slug ?? ''),
  eyebrow: row?.eyebrow ?? null,
  body: String(row?.body ?? ''),
  imageUrl: String(row?.imageUrl ?? ''),
  quote: row?.quote ?? null,
  order: typeof row?.order === 'number' ? row.order : Number(row?.order ?? 0),
});

const normalizeContact = (payload: Partial<ContactMessage>): ContactMessage | null => {
  const name = String(payload?.name ?? '').trim();
  const email = String(payload?.email ?? '').trim();
  const subject = String(payload?.subject ?? '').trim();
  const message = String(payload?.message ?? '').trim();
  if (!name || !email || !subject || !message) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { name, email, subject, message, status: 'new', createdAt: new Date().toISOString() };
};

index.get('/api/products', async (c) => {
  try {
    const rows = await db.execute('SELECT * FROM products ORDER BY featured DESC, createdAt DESC');
    const data = (rows.rows ?? []).map(normalizeProduct);
    return c.json({ data, error: null, message: 'Products loaded' }, 200);
  } catch (error) {
    return c.json({ data: [], error: 'Failed to load products', message: null }, 500);
  }
});

index.get('/api/brand-story', async (c) => {
  try {
    const rows = await db.execute('SELECT * FROM brand_story ORDER BY COALESCE("order", 0) ASC, createdAt DESC');
    const data = (rows.rows ?? []).map(normalizeBrandStory);
    return c.json({ data, error: null, message: 'Brand story loaded' }, 200);
  } catch {
    return c.json({ data: [], error: 'Failed to load brand story', message: null }, 500);
  }
});

index.post('/api/contact', async (c) => {
  const payload = await parseJson<ContactMessage>(c);
  const contact = normalizeContact(payload ?? {});
  if (!contact) return c.json({ data: null, error: 'Invalid contact submission', message: null }, 400);
  try {
    const id = crypto.randomUUID();
    await db.execute({
      sql: 'INSERT INTO contact_messages (id, name, email, subject, message, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [id, contact.name, contact.email, contact.subject, contact.message, contact.status ?? 'new', contact.createdAt ?? new Date().toISOString()],
    });
    return c.json({ data: { ...contact, id }, error: null, message: 'Message received' }, 201);
  } catch {
    return c.json({ data: null, error: 'Failed to save contact message', message: null }, 500);
  }
});

index.get('/api/_admin/db/tables', async (c) => {
  try {
    const data = await inspectTables();
    return c.json({ data, error: null, message: 'Tables inspected' }, 200);
  } catch {
    return c.json({ data: [], error: 'Failed to inspect tables', message: null }, 500);
  }
});

index.get('/api/_admin/db/table/:name', async (c) => {
  const name = c.req.param('name') ?? '';
  if (!/^[a-zA-Z0-9_]+$/.test(name)) return c.json({ data: [], error: 'Invalid table name', message: null }, 400);
  try {
    const data = await getTableData(name);
    return c.json({ data, error: null, message: `Table ${name} loaded` }, 200);
  } catch {
    return c.json({ data: [], error: 'Failed to load table data', message: null }, 500);
  }
});

initDb().catch(() => undefined);

export default index;