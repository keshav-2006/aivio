import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  try {
    // Step 1: Fetch the current job
    const currentJob = await prisma.jobPost.findUnique({
      where: { id: params.id },
      select: { isActive: true },
    });

    if (!currentJob) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Step 2: Update with toggled value
    const updatedJob = await prisma.jobPost.update({
      where: { id: params.id },
      data: { isActive: !currentJob.isActive },
    });

    return NextResponse.json(updatedJob);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Toggle failed" }, { status: 500 });
  }
}
