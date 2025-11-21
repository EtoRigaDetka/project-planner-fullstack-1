import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { tasks, projects, users } from "@/db/schema";
import { eq, and, desc, asc, inArray } from "drizzle-orm";
import { z } from "zod";

// Zod schema for task validation
const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(255),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  dueDate: z.string().datetime().optional(),
  estimatedHours: z.string().optional(),
  projectId: z.string().uuid("Invalid project ID"),
  assigneeId: z.string().optional(),
});

const updateTaskSchema = createTaskSchema.partial().omit({ projectId: true });

// GET - Fetch tasks (with optional filtering)
export async function GET(request: NextRequest) {
  try {
    // Get the session to authenticate the user
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - Please log in" },
        { status: 401 }
      );
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assigneeId = searchParams.get("assigneeId");
    const sort = searchParams.get("sort") || "created_at";
    const order = searchParams.get("order") || "desc";

    // Build the base query - only get tasks from projects the user owns
    let query = db.select({
      id: tasks.id,
      title: tasks.title,
      description: tasks.description,
      status: tasks.status,
      priority: tasks.priority,
      dueDate: tasks.dueDate,
      completedAt: tasks.completedAt,
      estimatedHours: tasks.estimatedHours,
      actualHours: tasks.actualHours,
      projectId: tasks.projectId,
      assigneeId: tasks.assigneeId,
      createdById: tasks.createdById,
      createdAt: tasks.createdAt,
      updatedAt: tasks.updatedAt,
      projectName: projects.name,
      projectStatus: projects.status,
    })
      .from(tasks)
      .innerJoin(projects, eq(tasks.projectId, projects.id))
      .where(eq(projects.userId, session.user.id));

    // Apply filters
    const conditions = [];

    if (projectId) {
      conditions.push(eq(tasks.projectId, projectId));
    }

    if (status) {
      if (status.includes(',')) {
        const statuses = status.split(',');
        conditions.push(inArray(tasks.status, statuses as any[]));
      } else {
        conditions.push(eq(tasks.status, status as any));
      }
    }

    if (priority) {
      conditions.push(eq(tasks.priority, priority as any));
    }

    if (assigneeId) {
      conditions.push(eq(tasks.assigneeId, assigneeId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    const sortOrder = order === "desc" ? desc : asc;
    if (sort === "title") {
      query = query.orderBy(sortOrder(tasks.title));
    } else if (sort === "due_date") {
      query = query.orderBy(sortOrder(tasks.dueDate));
    } else if (sort === "priority") {
      const priorityOrder = { low: 1, medium: 2, high: 3, urgent: 4 };
      query = query.orderBy(sortOrder(tasks.priority));
    } else if (sort === "status") {
      const statusOrder = { todo: 1, 'in_progress': 2, review: 3, completed: 4, cancelled: 5 };
      query = query.orderBy(sortOrder(tasks.status));
    } else {
      query = query.orderBy(sortOrder(tasks.createdAt));
    }

    const userTasks = await query;

    return NextResponse.json({
      success: true,
      data: userTasks,
      count: userTasks.length,
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

// POST - Create a new task
export async function POST(request: NextRequest) {
  try {
    // Get the session to authenticate the user
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - Please log in" },
        { status: 401 }
      );
    }

    // Parse and validate the request body
    const body = await request.json();
    const validatedData = createTaskSchema.parse(body);

    // Verify that the project belongs to the user
    const [project] = await db.select()
      .from(projects)
      .where(and(
        eq(projects.id, validatedData.projectId),
        eq(projects.userId, session.user.id)
      ));

    if (!project) {
      return NextResponse.json(
        { error: "Project not found or access denied" },
        { status: 404 }
      );
    }

    // If assigneeId is provided, verify it's the current user (for now, only allow assigning to self)
    if (validatedData.assigneeId && validatedData.assigneeId !== session.user.id) {
      return NextResponse.json(
        { error: "Can only assign tasks to yourself" },
        { status: 400 }
      );
    }

    // Create the task
    const [newTask] = await db.insert(tasks)
      .values({
        ...validatedData,
        assigneeId: validatedData.assigneeId || session.user.id, // Default to current user
        createdById: session.user.id,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
      })
      .returning();

    return NextResponse.json({
      success: true,
      data: newTask,
      message: "Task created successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating task:", error);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}