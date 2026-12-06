import { createClient } from '@libsql/client';

export const db = createClient({
  url: 'file:local.db',
});

// Self-healing execute & .query() compatibility wrapper for @libsql/client
if (!(db as any).__brixPatched) {
  (db as any).__brixPatched = true;
  const origExecute = typeof (db as any).execute === 'function' ? (db as any).execute.bind(db) : null;
  if (origExecute) {
    (db as any).execute = async function (sqlOrOptions: any, ...rest: any[]) {
      try {
        return await origExecute(sqlOrOptions, ...rest);
      } catch (err: any) {
        const msg = String(err?.message || err || '');
        const colMatch = msg.match(/no such column:\s*(?:["`\[]?([A-Za-z0-9_]+)["`\]]?\.)?["`\[]?([A-Za-z0-9_]+)["`\]]?/i);
        if (colMatch) {
          const missingCol = colMatch[2];
          const sqlText = typeof sqlOrOptions === 'string' ? sqlOrOptions : String(sqlOrOptions?.sql || '');
          const tableMatch = sqlText.match(/\b(?:FROM|INTO|UPDATE|JOIN)\s+["`\[]?([A-Za-z0-9_]+)["`\]]?/i);
          const candidates = [colMatch[1], tableMatch ? tableMatch[1] : null].filter(Boolean) as string[];
          for (const targetTable of candidates) {
            if (/^[A-Za-z0-9_]+$/.test(targetTable) && /^[A-Za-z0-9_]+$/.test(missingCol)) {
              try {
                const info = await origExecute(`PRAGMA table_info("${targetTable}")`);
                if (Array.isArray(info?.rows) && info.rows.length > 0) {
                  const exists = info.rows.some((r: any) => String(r[1] ?? r.name ?? '').toLowerCase() === missingCol.toLowerCase());
                  if (!exists) {
                    const colType = /price|total|count|qty|quantity|stock|featured|verified|amount/i.test(missingCol) ? 'INTEGER DEFAULT 0' : 'TEXT';
                    await origExecute(`ALTER TABLE "${targetTable}" ADD COLUMN "${missingCol}" ${colType}`);
                    console.warn(`[server/db] Self-healed missing column "${missingCol}" on table "${targetTable}"`);
                    return await origExecute(sqlOrOptions, ...rest);
                  }
                }
              } catch { /* ignore and try next candidate */ }
            }
          }
        }
        throw err;
      }
    };
  }

  if (typeof (db as any).query !== 'function') {
    (db as any).query = function (sqlOrOptions: any, ...args: any[]) {
      const executePromise = (async () => {
        let stmt = sqlOrOptions;
        if (typeof sqlOrOptions === 'string') {
          const flattenedArgs = args.length === 1 && Array.isArray(args[0]) ? args[0] : (args.length > 0 ? args : []);
          stmt = { sql: sqlOrOptions, args: flattenedArgs };
        }
        const res = await (db as any).execute(stmt);
        const rows = Array.isArray(res?.rows) ? [...res.rows] : [];
        (rows as any).rows = rows;
        (rows as any).columns = res?.columns || [];
        (rows as any).rowsAffected = res?.rowsAffected ?? 0;
        (rows as any).lastInsertRowid = res?.lastInsertRowid;
        return rows;
      })();

      (executePromise as any).all = () => executePromise;
      (executePromise as any).get = () => executePromise.then((rows: any) => rows[0] || null);
      (executePromise as any).run = () => executePromise.then((rows: any) => ({
        rowsAffected: (rows as any).rowsAffected,
        lastInsertRowid: (rows as any).lastInsertRowid,
      }));

      return executePromise;
    };
  }
}

export async function initDb() {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'All',
        price INTEGER NOT NULL,
        description TEXT,
        image TEXT,
        alt TEXT,
        featured INTEGER NOT NULL DEFAULT 0,
        inStock INTEGER NOT NULL DEFAULT 1,
        sizes TEXT,
        colors TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        items TEXT NOT NULL,
        total INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'completed',
        customerName TEXT,
        customerEmail TEXT,
        createdAt TEXT NOT NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS user (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT UNIQUE,
        emailVerified INTEGER DEFAULT 0,
        createdAt TEXT,
        updatedAt TEXT
      )
    `);

    // Seed starter products if table is empty
    const countRes = await db.execute('SELECT COUNT(*) as count FROM products');
    const count = Number(countRes.rows[0]?.count || 0);

    if (count === 0) {
      const starterProducts = [
        {
          id: 'prod-1',
          name: 'Minimalist Studio Desk',
          category: 'Furniture',
          price: 499,
          description: 'Precision-engineered solid oak desk with built-in cable management.',
          image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
          alt: 'Minimalist Studio Desk',
          featured: 1,
          inStock: 1,
        },
        {
          id: 'prod-2',
          name: 'Ergonomic Task Chair',
          category: 'Seating',
          price: 349,
          description: 'Breathable mesh chair with dynamic lumbar support and adjustable arms.',
          image: 'https://images.unsplash.com/photo-1580481077195-c3c267b2d56a?auto=format&fit=crop&w=800&q=80',
          alt: 'Ergonomic Task Chair',
          featured: 1,
          inStock: 1,
        },
        {
          id: 'prod-3',
          name: 'Nordic Ceramic Mug Set',
          category: 'Accessories',
          price: 45,
          description: 'Handcrafted stoneware matte glaze mugs for daily coffee rituals.',
          image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
          alt: 'Nordic Ceramic Mug Set',
          featured: 0,
          inStock: 1,
        },
        {
          id: 'prod-4',
          name: 'Brass Desk Lamp',
          category: 'Lighting',
          price: 120,
          description: 'Warm ambient LED light with machined solid brass counterweight base.',
          image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
          alt: 'Brass Desk Lamp',
          featured: 1,
          inStock: 1,
        },
      ];

      for (const p of starterProducts) {
        await db.execute({
          sql: `INSERT OR REPLACE INTO products (id, name, category, price, description, image, alt, featured, inStock)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [p.id, p.name, p.category, p.price, p.description, p.image, p.alt, p.featured, p.inStock],
        });
      }
    }
  } catch (err) {
    console.error('[db] Database initialization error:', err);
  }
}

export async function inspectTables() {
  try {
    const res = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
    const tables = [];
    for (const row of res.rows) {
      const tableName = String(row.name);
      const countRes = await db.execute(`SELECT COUNT(*) as count FROM "${tableName}"`);
      const count = Number(countRes.rows[0]?.count || 0);
      const isAuth = ['user', 'session', 'account', 'verification'].includes(tableName);
      tables.push({ name: tableName, count, isAuth });
    }
    return tables;
  } catch (e) {
    console.error('[db] inspectTables failed:', e);
    return [];
  }
}

export async function getTableData(name: string) {
  try {
    const tableRes = await db.execute(`SELECT * FROM "${name}" LIMIT 100`);
    return {
      columns: tableRes.columns,
      rows: tableRes.rows,
    };
  } catch (e) {
    console.error(`[db] getTableData(${name}) failed:`, e);
    return { columns: [], rows: [] };
  }
}

export default db;
