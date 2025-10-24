import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const currentQuestion = formData.get('currentQuestion') as string | null;

    if (!file || !currentQuestion) {
      return NextResponse.json({ error: 'File or currentQuestion missing' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const timestamp = Date.now();
    const ext = path.extname(file.name) || '.webm';
    const safeFileName = `interview_response_q${currentQuestion}_${timestamp}${ext}`;
    const filePath = path.join(uploadsDir, safeFileName);

    fs.writeFileSync(filePath, buffer);

    // Return a public URL
    const publicUrl = `/uploads/${safeFileName}`;

    return NextResponse.json({
      message: 'File saved successfully',
      fileName: safeFileName,
      fileUrl: publicUrl, //  for browser fetch
      currentQuestion,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to save file' }, { status: 500 });
  }
}
