import { pgTable, serial, text, boolean, timestamp, integer } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('Client'), // Client | Operator | Agent | Admin
  isActive: boolean('is_active').notNull().default(true),
  customerId: integer('customer_id'),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique()
})

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique()
})

export const requests = pgTable('requests', {
  id: serial('id').primaryKey(),
  number: text('number').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull().default('Новая'),
  priority: text('priority').notNull().default('Обычный'),
  customerId: integer('customer_id').references(() => customers.id),
  categoryId: integer('category_id').references(() => categories.id),
  authorId: integer('author_id').references(() => users.id),
  assigneeId: integer('assignee_id').references(() => users.id),
  statusReason: text('status_reason'),
  dueDate: text('due_date').notNull().default('Завтра, 18:00'),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id')
    .notNull()
    .references(() => requests.id, { onDelete: 'cascade' }),
  authorId: integer('author_id')
    .notNull()
    .references(() => users.id),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})

export const timeline = pgTable('timeline', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id')
    .notNull()
    .references(() => requests.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
})
