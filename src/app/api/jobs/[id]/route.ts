import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const deleted = await prisma.jobPost.delete({ where: { id: params.id } });
    return NextResponse.json(deleted);
  } catch {
    return NextResponse.json({ error: "Deletion failed" }, { status: 500 });
  }
}
