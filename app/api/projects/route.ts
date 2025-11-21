import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { projects, users } from "@/db/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { z } from "zod";

// Zod schema for project validation
const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(255),
  description: z.string().optional(),
  status: z.enum(["active", "completed", "archived"]).optional().default("active"),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  dueDate: z.string().datetime().optional(),
});

const updateProjectSchema = createProjectSchema.partial();

// GET - Fetch user's projects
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
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const sort = searchParams.get("sort") || "updated_at";
    const order = searchParams.get("order") || "desc";

    // Build the query
    let query = db.select().from(projects)
      .where(eq(projects.userId, session.user.id));

    // Apply filters
    if (status) {
      query = query.where(and(
        eq(projects.userId, session.user.id),
        eq(projects.status, status as any)
      ));
    }

    if (priority) {
      query = query.where(and(
        eq(projects.userId, session.user.id),
        eq(projects.priority, priority as any)
      ));
    }

    // Apply sorting
    const sortOrder = order === "desc" ? desc : asc;
    if (sort === "name") {
      query = query.orderBy(sortOrder(projects.name));
    } else if (sort === "due_date") {
      query = query.orderBy(sortOrder(projects.dueDate));
    } else if (sort === "created_at") {
      query = query.orderBy(sortOrder(projects.createdAt));
    } else {
      query = query.orderBy(sortOrder(projects.updatedAt));
    }

    const userProjects = await query;

    return NextResponse.json({
      success: true,
      data: userProjects,
      count: userProjects.length,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST - Create a new project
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
    const validatedData = createProjectSchema.parse(body);

    // Create the project
    const [newProject] = await db.insert(projects)
      .values({
        ...validatedData,
        userId: session.user.id,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
      })
      .returning();

    return NextResponse.json({
      success: true,
      data: newProject,
      message: "Project created successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}

// PUT - Update a project (not standard REST, but included for completeness)
export async function PUT(request: NextRequest) {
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
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const validatedData = updateProjectSchema.parse(updateData);

    // Update the project (only if it belongs to the user)
    const [updatedProject] = await db.update(projects)
      .set({
        ...validatedData,
        dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : undefined,
        updatedAt: new Date(),
      })
      .where(and(
        eq(projects.id, id),
        eq(projects.userId, session.user.id)
      ))
      .returning();

    if (!updatedProject) {
      return NextResponse.json(
        { error: "Project not found or access denied" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedProject,
      message: "Project updated successfully",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}