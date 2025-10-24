import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const { userId, jobPostId } = await req.json();

  try {
    const existing = await prisma.application.findFirst({
      where: { userId, jobPostId },
    });

    if (existing) {
      return NextResponse.json({ error: "Already applied" }, { status: 400 });
    }

    const application = await prisma.application.create({
      data: {
        userId,
        jobPostId,
      },
    });

    return NextResponse.json({ message: "Applied successfully", application });
  } catch (error) {
    console.error("[POST /api/apply] Error:", error);
    return NextResponse.json({ error: "Apply failed" }, { status: 500 });
  }
}
