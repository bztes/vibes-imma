import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import * as schema from './schema';
import { seed } from './seed';
import { building } from '$app/env';
import { DATA_DIR } from '$app/env/private';

// SQLite won't create missing parent directories (e.g. ./data)
export const dataDir = path.resolve(DATA_DIR);
if (!building) mkdirSync(dataDir, { recursive: true });

const client = new Database(building ? ':memory:' : path.join(dataDir, 'local.db'));
client.pragma('foreign_keys = ON');

export const db = drizzle(client, { schema });

// Bring the schema up to date and fill an empty database with the default catalogue
if (!building) {
	migrate(db, { migrationsFolder: 'drizzle' });
	seed(db);
}
