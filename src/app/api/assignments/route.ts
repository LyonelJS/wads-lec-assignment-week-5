import { NextRequest, NextResponse } from "next/server";
import { getAll, create } from "@/lib/db";

// GET /api/assignments - List all assignments
export async function GET() {
  const assignments = getAll();
  return NextResponse.json(assignments, { status: 200 });
}

// POST /api/assignments - Create new assignment
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, subject, description, dueDate, status } = body;

    // Validation
    if (!title || !subject || !description || !dueDate || !status) {
      return NextResponse.json(
        { error: "Missing required fields: title, subject, description, dueDate, status" },
        { status: 400 }
      );
    }

    const validStatuses = ["pending", "in-progress", "completed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      );
    }

    const newAssignment = create({ title, subject, description, dueDate, status });
    return NextResponse.json(newAssignment, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}