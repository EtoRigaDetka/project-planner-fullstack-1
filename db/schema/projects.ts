import { pgTable, text, timestamp, boolean, uuid, varchar, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";

/**
 * Projects table - stores user projects
 */
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    status: varchar("status", { length: 50, enum: ["active", "completed", "archived"] })
      .notNull()
      .default("active"),
    priority: varchar("priority", { length: 20, enum: ["low", "medium", "high", "urgent"] })
      .notNull()
      .default("medium"),
    dueDate: timestamp("due_date", { withTime: true }),
    completedAt: timestamp("completed_at", { withTime: true }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTime: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTime: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userIdIdx: index("projects_user_id_idx").on(table.userId),
    statusIdx: index("projects_status_idx").on(table.status),
    dueDateIdx: index("projects_due_date_idx").on(table.dueDate),
  })
);

/**
 * Tasks table - stores tasks within projects
 */
export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    status: varchar("status", {
      length: 50,
      enum: ["todo", "in_progress", "review", "completed", "cancelled"]
    })
      .notNull()
      .default("todo"),
    priority: varchar("priority", { length: 20, enum: ["low", "medium", "high", "urgent"] })
      .notNull()
      .default("medium"),
    dueDate: timestamp("due_date", { withTime: true }),
    completedAt: timestamp("completed_at", { withTime: true }),
    estimatedHours: varchar("estimated_hours", { length: 10 }), // e.g., "2h", "1d"
    actualHours: varchar("actual_hours", { length: 10 }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    assigneeId: text("assignee_id").references(() => user.id, { onDelete: "set null" }),
    createdById: text("created_by_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTime: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTime: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    projectIdIdx: index("tasks_project_id_idx").on(table.projectId),
    statusIdx: index("tasks_status_idx").on(table.status),
    assigneeIdIdx: index("tasks_assignee_id_idx").on(table.assigneeId),
    dueDateIdx: index("tasks_due_date_idx").on(table.dueDate),
  })
);

/**
 * Define relationships between tables
 */
export const projectsRelations = relations(projects, ({ many, one }) => ({
  tasks: many(tasks),
  user: one(user, {
    fields: [projects.userId],
    references: [user.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  assignee: one(user, {
    fields: [tasks.assigneeId],
    references: [user.id],
  }),
  createdBy: one(user, {
    fields: [tasks.createdById],
    references: [user.id],
  }),
}));

/**
 * TypeScript types for the schemas
 */
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;