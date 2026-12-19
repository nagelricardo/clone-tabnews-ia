export function databaseConfig() {
  const connectionString = process.env.DATABASE_URL
  if (connectionString) {
    return { connectionString, ssl: true, connectionTimeoutMillis: 5000 }
  }

  return {
    host: process.env.POSTGRES_HOST ?? '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    connectionTimeoutMillis: 5000,
  }
}
