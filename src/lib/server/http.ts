import { DbNotConfigured, ServerMisconfigured, dbHost } from "./db";

/** Plain-language reasons for the MySQL errors a misconfigured host usually gives. */
const DB_HINTS: Record<string, string> = {
  ER_ACCESS_DENIED_ERROR: "MySQL refused the user name or password. On cPanel both carry your account prefix (e.g. cpaneluser_bestpointuser), and the user must be added to the database with ALL PRIVILEGES.",
  ER_DBACCESS_DENIED_ERROR: "This MySQL user has no access to the database. In cPanel > MySQL Databases, add the user to the database with ALL PRIVILEGES.",
  ER_BAD_DB_ERROR: "No database by that name. On cPanel the name carries your account prefix (e.g. cpaneluser_bestpoint).",
  ECONNREFUSED: "Nothing answered at DB_HOST/DB_PORT. Try DB_HOST=127.0.0.1 instead of localhost, or set DB_SOCKET (e.g. /var/lib/mysql/mysql.sock).",
  PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED: "MySQL 8 wants to send its RSA key. Set DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true in the server's environment and restart the app.",
  ENOENT: "The MySQL socket in DB_SOCKET does not exist. Clear DB_SOCKET or correct its path.",
  ENOTFOUND: "DB_HOST is not a known host name. On cPanel use localhost or 127.0.0.1.",
  ETIMEDOUT: "MySQL did not answer in time. Check DB_HOST and DB_PORT.",
};

/** Turns a failure into a JSON reply the admin panel can show. */
export function failure(e: unknown) {
  if (e instanceof DbNotConfigured) return Response.json({ error: e.message, code: "no-db" }, { status: 503 });
  console.error("[api]", e);
  if (e instanceof ServerMisconfigured) return Response.json({ error: e.message, code: "config" }, { status: 500 });
  const code = (e as { code?: unknown })?.code;
  if (typeof code === "string" && DB_HINTS[code]) {
    const where = process.env.DB_SOCKET ? `socket ${process.env.DB_SOCKET}` : `host "${dbHost()}"`;
    return Response.json({ error: `The server could not reach the database (${code}, ${where}). ${DB_HINTS[code]}`, code }, { status: 500 });
  }
  return Response.json(
    { error: "The server could not reach the database. Please try again in a moment.", ...(typeof code === "string" ? { code } : {}) },
    { status: 500 },
  );
}

export const unauthorized = () => Response.json({ error: "Please sign in again.", code: "signed-out" }, { status: 401 });

export const noStore = { "Cache-Control": "no-store" };
