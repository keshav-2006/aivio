import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  const jobs = await prisma.jobPost.findMany({
    where: { isActive: true },
  });

  return new Response(JSON.stringify(jobs));
}
