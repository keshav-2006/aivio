import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(_: Request, { params }: { params: { jobId: string } }) {
  try {
    const applications = await prisma.application.findMany({
      where: { jobPostId: params.jobId },
      include: {
        user: {
          select: {
            id: true,
            role: true,
            identifier: true,
            resume: true,
          },
        },
      },
    });

    // Extract and return just the user info
    const applicants = applications.map((app:any) => app.user);
    return NextResponse.json(applicants);
  } catch (error) {
    console.error("[GET /api/candidates/:jobId] Error:", error);
    return NextResponse.json({ error: "Applicants not found" }, { status: 500 });
  }
}
