import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

const dbUrl = (globalThis as { process?: { env?: Record<string, string> } }).process?.env?.DATABASE_URL

export default defineConfig({
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: dbUrl || 'postgres://postgres:12345@localhost:5432/workflow_db'
  }
})
