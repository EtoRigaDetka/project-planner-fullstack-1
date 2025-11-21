-- Migration: Initial Projects and Tasks Schema
-- Created at: 2025-11-21

-- Create projects table
CREATE TABLE IF NOT EXISTS "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"status" varchar(50) NOT NULL DEFAULT 'active',
	"priority" varchar(20) NOT NULL DEFAULT 'medium',
	"due_date" timestamp,
	"completed_at" timestamp,
	"user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"status" varchar(50) NOT NULL DEFAULT 'todo',
	"priority" varchar(20) NOT NULL DEFAULT 'medium',
	"due_date" timestamp,
	"completed_at" timestamp,
	"estimated_hours" varchar(10),
	"actual_hours" varchar(10),
	"project_id" uuid NOT NULL,
	"assignee_id" text,
	"created_by_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create indexes for projects table
CREATE INDEX IF NOT EXISTS "projects_user_id_idx" ON "projects" (user_id);
CREATE INDEX IF NOT EXISTS "projects_status_idx" ON "projects" (status);
CREATE INDEX IF NOT EXISTS "projects_due_date_idx" ON "projects" (due_date);

-- Create indexes for tasks table
CREATE INDEX IF NOT EXISTS "tasks_project_id_idx" ON "tasks" (project_id);
CREATE INDEX IF NOT EXISTS "tasks_status_idx" ON "tasks" (status);
CREATE INDEX IF NOT EXISTS "tasks_assignee_id_idx" ON "tasks" (assignee_id);
CREATE INDEX IF NOT EXISTS "tasks_due_date_idx" ON "tasks" (due_date);

-- Add foreign key constraints
DO $$
BEGIN
    -- Add foreign key constraints if they don't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'tasks_project_id_fkey'
    ) THEN
        ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_fkey"
        FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE cascade ON UPDATE no action;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'tasks_assignee_id_fkey'
    ) THEN
        ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assignee_id_fkey"
        FOREIGN KEY ("assignee_id") REFERENCES "user"("id") ON DELETE set null ON UPDATE no action;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'tasks_created_by_id_fkey'
    ) THEN
        ALTER TABLE "tasks" ADD CONSTRAINT "tasks_created_by_id_fkey"
        FOREIGN KEY ("created_by_id") REFERENCES "user"("id") ON DELETE cascade ON UPDATE no action;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name = 'projects_user_id_fkey'
    ) THEN
        ALTER TABLE "projects" ADD CONSTRAINT "projects_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE cascade ON UPDATE no action;
    END IF;
END $$;