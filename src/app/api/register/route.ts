import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { role, identifier, password, resume, instituteCode, companyName } = body;

    if (!role || !identifier || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: {
        identifier,
      },
    });

    if (existing) {
      return NextResponse.json({ error: 'User already exists' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        role,
        identifier,
        password: hashedPassword,
        resume: resume || null,
        instituteCode: instituteCode || null,
        companyName: companyName || null,
        createdAt: new Date(),
      },
    });

    return NextResponse.json({ message: 'Registration successful', userId: user.id, role }, { status: 201 });

  } catch (error: any) {
    console.error('Registration Error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
