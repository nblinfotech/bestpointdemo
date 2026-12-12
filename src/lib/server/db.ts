import mysql, { type Pool } from "mysql2/promise";

/**
 * MySQL connection for the hosted site (GoDaddy cPanel MySQL).
 *
 * Settings come from environment variables (see .env.example). The tables
 * are created on first use, so a new, empty database needs no manual SQL.
 */

export class DbNotConfigured extends Error {
  constructor() {
    super("The database is not set up. Add DB_NAME, DB_USER and DB_PASSWORD to the server's environment.");
  }
}

/** A setting on the server is wrong; the message says which, so the admin can fix it. */
export class ServerMisconfigured extends Error {}

export const dbConfigured = () => Boolean(process.env.DB_NAME && process.env.DB_USER);

const g = globalThis as unknown as { bpPool?: Pool; bpSchema?: Promise<void> };

const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1"]);

/** DB_HOST as the app reads it: trimmed, since pasted values often carry spaces or quotes. */
export const dbHost = () => (process.env.DB_HOST ?? "").trim().replace(/^["']|["']$/g, "").toLowerCase() || "localhost";

function pool(): Pool {
  if (!dbConfigured()) throw new DbNotConfigured();
  const host = dbHost();
  g.bpPool ??= mysql.createPool({
    // On the hosting server a Unix socket is the most reliable link (and needs no TLS).
    ...(process.env.DB_SOCKET ? { socketPath: process.env.DB_SOCKET } : { host, port: Number(process.env.DB_PORT || 3306) }),
    // MySQL 8 logs in with caching_sha2_password, which over plain TCP needs the
    // server's RSA key. Fetching it is safe when MySQL is on this same machine.
    // DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true turns this on for any host.
    allowPublicKeyRetrieval: LOOPBACK.has(host) || process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL?.trim().toLowerCase() === "true",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: "utf8mb4",
    connectionLimit: 5,
    waitForConnections: true,
    enableKeepAlive: true,
  });
  return g.bpPool;
}

const SCHEMA = [
  // Small named records: the site content (one JSON document) and the admin login.
  `CREATE TABLE IF NOT EXISTS bp_kv (
    k VARCHAR(64) NOT NULL PRIMARY KEY,
    v LONGTEXT NOT NULL,
    rev INT UNSIGNED NOT NULL DEFAULT 1,
    updated_at BIGINT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  // Uploaded photos, named by a hash of their bytes so the same photo is stored once.
  `CREATE TABLE IF NOT EXISTS bp_media (
    id CHAR(64) NOT NULL PRIMARY KEY,
    mime VARCHAR(40) NOT NULL,
    data MEDIUMBLOB NOT NULL,
    created_at BIGINT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

/** The pool, with the tables in place. */
export async function db(): Promise<Pool> {
  const p = pool();
  g.bpSchema ??= (async () => {
    for (const sql of SCHEMA) await p.query(sql);
  })().catch((e) => {
    g.bpSchema = undefined; // try again on the next request
    throw e;
  });
  await g.bpSchema;
  return p;
}
