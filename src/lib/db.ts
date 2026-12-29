import "server-only";
import sql from "mssql";

// Kept on globalThis so dev reloads reuse the pool instead of opening new ones.
const store = globalThis as { dbPool?: Promise<sql.ConnectionPool> };

export async function getDb() {
  const { DB_SERVER, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_SERVER || !DB_NAME || !DB_USER || !DB_PASSWORD) {
    throw new Error("Database settings are missing in .env.local");
  }

  store.dbPool ??= new sql.ConnectionPool({
    server: DB_SERVER,
    port: Number(DB_PORT ?? 1433),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    connectionTimeout: 30_000, // the remote server can be slow to answer
    options: { encrypt: true },
  })
    .connect()
    .catch((error) => {
      store.dbPool = undefined; // let the next request try again
      throw error;
    });

  return store.dbPool;
}
