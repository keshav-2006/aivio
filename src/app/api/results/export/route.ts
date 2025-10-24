import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  const applicants = await prisma.user.findMany({
    where: { role: { in: ["Student", "Candidate"] } },
    select: { identifier: true, resume: true },
  });

  const csv = ["Identifier,Resume"]
    .concat(applicants.map(a => `${a.identifier},${a.resume || ""}`))
    .join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=applicants.csv",
    },
  });
}
