import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      title,
      companyName,
      location,
      description,
      skillsRequired,
      applicationDeadline,
      applyLinkOrEmail,
      salaryBreakup,
      perks,
      appointmentType,
      qualification,
      domain,
      postedById,
    } = body;

    // Validation (simple)
    if (
      !title || !companyName || !location || !description || !skillsRequired ||
      !applicationDeadline || !applyLinkOrEmail || !salaryBreakup ||
      !appointmentType || !qualification || !domain || !postedById
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const job = await prisma.jobPost.create({
      data: {
        title,
        companyName,
        location,
        description,
        skillsRequired: Array.isArray(skillsRequired)
          ? skillsRequired
          : skillsRequired.split(",").map((s: string) => s.trim()),
        applicationDeadline: new Date(applicationDeadline),
        applyLinkOrEmail,
        salaryBreakup,
        perks: perks || null,
        appointmentType,
        qualification,
        domain,
        postedById,
      },
    });

    return NextResponse.json(job);
  } catch (error) {
    console.error("[POST /api/jobs] Error creating job:", error);
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const jobs = await prisma.jobPost.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error("[GET /api/jobs] Error fetching jobs:", error);
    return NextResponse.json({ error: "Error fetching jobs" }, { status: 500 });
  }
}
