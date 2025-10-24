import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'File missing' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const timestamp = Date.now();
    const originalExt = path.extname(file.name) || '';
    const normalizedExt = originalExt && originalExt.length <= 5 ? originalExt : '';
    const fallbackExt = file.type && file.type.includes('mp4') ? '.mp4' : '.webm';
    const finalExt = normalizedExt || fallbackExt;
    const safeFileName = `interview_video_${timestamp}${finalExt}`;
    const filePath = path.join(uploadsDir, safeFileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${safeFileName}`;
    return NextResponse.json({
      message: 'Video saved successfully',
      fileName: safeFileName,
      fileUrl: publicUrl,
      mimeType: file.type || null,
    });
  } catch (error) {
    console.error('upload-video error:', error);
    return NextResponse.json({ error: 'Failed to save video' }, { status: 500 });
  }
}


