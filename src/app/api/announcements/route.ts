import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(req: NextRequest) {
  try {
    const tpoId = req.nextUrl.searchParams.get("tpoId")
    const where = tpoId ? { tpoId } : {}

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy: { noticeDate: "desc" },
    })

    return NextResponse.json(announcements)
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, content, noticeDate, tpoId } = body

    // ✅ Validate input
    if (!title || !content || !noticeDate || !tpoId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        noticeDate: new Date(noticeDate),
        tpoId,
      },
    })

    return NextResponse.json(announcement)
  } catch (err) {
    console.error("Error creating announcement:", err)
    return NextResponse.json(
      { error: "Failed to create announcement" },
      { status: 500 }
    )
  }
}
