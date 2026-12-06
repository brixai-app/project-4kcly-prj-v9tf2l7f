import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { auth } from './auth';
import { db, initDb } from './db';

const index = new Hono();

const json = <T,>(data: T, success = true, message?: string, status = 200) =>
  ((__d: any, __s?: any, __h?: any) => new Response(JSON.stringify(__d), typeof __s === 'object' && __s !== null ? { ...__s, headers: { 'Content-Type': 'application/json', ...(__s.headers || {}) } } : { status: typeof __s === 'number' ? __s : 200, headers: { 'Content-Type': 'application/json', ...(__h || {}) } }))({ data, success, ...(message ? { message } : {}) }, status);

const getUserId = (c: any) => c.get('userId') ?? c.req.header('x-user-id') ?? null;
const parseBody = async (c: any) => {
  try {
    return await c.req.json();
  } catch {
    return null;
  }
};

const rows = async (sql: string, params: unknown[] = []) => {
  const result = await db.execute({ sql, args: params as any });
  return (result?.rows ?? []) as any[];
};

const row = async (sql: string, params: unknown[] = []) => (await rows(sql, params))?.[0] ?? null;

const ensureDb = async () => {
  try {
    await initDb();
  } catch {}
};

index.use('/api/*', cors({ origin: '*', allowHeaders: ['Content-Type', 'Authorization', 'x-user-id'], allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] }));
index.use('/api/auth/*', auth.handler);

index.get('/api/health', (c) => json({ ok: true, timestamp: new Date().toISOString() }));

index.get('/api/categories', async (c) => {
  await ensureDb();
  const data = await rows('select * from categories order by name asc');
  return json(data);
});

index.get('/api/products', async (c) => {
  await ensureDb();
  const q = c.req.query('q')?.trim() ?? '';
  const categoryId = c.req.query('categoryId')?.trim() ?? '';
  const inStockOnly = c.req.query('inStockOnly') === 'true';
  const sortBy = c.req.query('sortBy') ?? 'featured';
  const where: string[] = [];
  const args: unknown[] = [];
  if (q) { where.push('(lower(name) like ? or lower(description) like ?)'); args.push(`%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`); }
  if (categoryId) { where.push('categoryId = ?'); args.push(categoryId); }
  if (inStockOnly) where.push('inStock = 1');
  const orderBy = sortBy === 'price-asc' ? 'price asc' : sortBy === 'price-desc' ? 'price desc' : sortBy === 'newest' ? 'createdAt desc' : 'featured desc, createdAt desc';
  const data = await rows(`select * from products ${where.length ? `where ${where.join(' and ')}` : ''} order by ${orderBy}`, args);
  return json(data);
});

index.get('/api/products/:slug', async (c) => {
  await ensureDb();
  const slug = c.req.param('slug');
  const data = await row('select * from products where slug = ? limit 1', [slug]);
  return data ? json(data) : json(null, false, 'Product not found', 404);
});

index.get('/api/cart', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json([], false, 'Unauthorized', 401);
  const data = await rows('select * from cart_items where userId = ? order by addedAt desc', [userId]);
  return json(data);
});

index.post('/api/cart', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const body = await parseBody(c);
  const productId = body?.productId?.toString?.() ?? '';
  const quantity = Math.max(1, Number(body?.quantity ?? 1));
  if (!productId) return json(null, false, 'productId is required', 400);
  const product = await row('select * from products where id = ? limit 1', [productId]);
  if (!product) return json(null, false, 'Product not found', 404);
  const existing = await row('select * from cart_items where userId = ? and productId = ? limit 1', [userId, productId]);
  if (existing) {
    await db.execute({ sql: 'update cart_items set quantity = quantity + ? where id = ?', args: [quantity, existing.id] as any });
  } else {
    await db.execute({ sql: 'insert into cart_items (id, userId, productId, quantity, price, addedAt) values (?, ?, ?, ?, ?, ?)', args: [crypto.randomUUID(), userId, productId, quantity, product.price, new Date().toISOString()] as any });
  }
  return json({ ok: true }, true, 'Added to cart', 201);
});

index.patch('/api/cart/:id', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const body = await parseBody(c);
  const quantity = Math.max(1, Number(body?.quantity ?? 1));
  const id = c.req.param('id');
  await db.execute({ sql: 'update cart_items set quantity = ? where id = ? and userId = ?', args: [quantity, id, userId] as any });
  return json({ ok: true }, true, 'Cart updated');
});

index.delete('/api/cart/:id', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const id = c.req.param('id');
  await db.execute({ sql: 'delete from cart_items where id = ? and userId = ?', args: [id, userId] as any });
  return json({ ok: true }, true, 'Cart item removed');
});

index.get('/api/profile', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const data = await row('select * from profiles where id = ? limit 1', [userId]);
  return data ? json(data) : json(null, false, 'Profile not found', 404);
});

index.get('/api/orders', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json([], false, 'Unauthorized', 401);
  const data = await rows('select * from orders where userId = ? order by createdAt desc', [userId]);
  return json(data);
});

index.get('/api/orders/:id', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const data = await row('select * from orders where id = ? and userId = ? limit 1', [c.req.param('id'), userId]);
  return data ? json(data) : json(null, false, 'Order not found', 404);
});

index.post('/api/orders', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const body = await parseBody(c);
  const items = Array.isArray(body?.items) ? body.items : [];
  const checkout = body?.checkout ?? {};
  if (!items.length) return json(null, false, 'Order items are required', 400);
  const required = ['fullName', 'email', 'phone', 'addressLine1', 'city', 'state', 'postalCode', 'country', 'paymentMethod'];
  if (required.some((k) => !String(checkout?.[k] ?? '').trim())) return json(null, false, 'Checkout details are incomplete', 400);
  const orderItems = [];
  let subtotal = 0;
  for (const item of items) {
    const productId = item?.productId?.toString?.() ?? '';
    const quantity = Math.max(1, Number(item?.quantity ?? 1));
    const product = await row('select * from products where id = ? limit 1', [productId]);
    if (!product) return json(null, false, 'One or more products were not found', 404);
    subtotal += Number(product.price ?? 0) * quantity;
    orderItems.push({ id: crypto.randomUUID(), productId, productName: product.name, image: product.image, quantity, price: Number(product.price ?? 0) });
  }
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;
  const id = crypto.randomUUID();
  await db.execute({ sql: 'insert into orders (id, userId, items, subtotal, shipping, total, status, paymentStatus, shippingAddress, createdAt, updatedAt) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', args: [id, userId, JSON.stringify(orderItems), subtotal, shipping, total, 'pending', 'pending', `${checkout.addressLine1}, ${checkout.city}, ${checkout.state}, ${checkout.postalCode}, ${checkout.country}`, new Date().toISOString(), new Date().toISOString()] as any });
  return json({ id, userId, items: orderItems, subtotal, shipping, total, status: 'pending', paymentStatus: 'pending', shippingAddress: `${checkout.addressLine1}, ${checkout.city}, ${checkout.state}, ${checkout.postalCode}, ${checkout.country}`, createdAt: new Date().toISOString() }, true, 'Order created', 201);
});

index.get('/api/admin/tables', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const data = await rows("select name from sqlite_master where type='table' order by name asc");
  return json(data);
});

index.get('/api/admin/table/:name', async (c) => {
  await ensureDb();
  const userId = getUserId(c);
  if (!userId) return json(null, false, 'Unauthorized', 401);
  const name = c.req.param('name');
  const data = await rows(`select * from ${name} limit 200`);
  return json(data);
});

export default index;