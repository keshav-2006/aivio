import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';

export async function POST(request: Request) {
  try {
    const { session_id, question_id } = await request.json();
    if (!session_id || !question_id) {
      return NextResponse.json({ error: 'session_id and question_id are required' }, { status: 400 });
    }

    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'hhttps://interviewserver.skillara.asia';
    const authHeader = request.headers.get('authorization') || request.headers.get('Authorization') || '';

    const ttsUrl = `${BASE_URL}/api/get-tts/${encodeURIComponent(session_id)}/${encodeURIComponent(question_id)}`;
    const ttsRes = await fetch(ttsUrl, {
      method: 'GET',
      headers: authHeader ? { Authorization: authHeader } : undefined,
      // Node fetch streams by default
    });

    if (!ttsRes.ok || !ttsRes.body) {
      return NextResponse.json({ error: 'Failed to fetch TTS audio' }, { status: 502 });
    }

    // Prepare uploads directory and target file path
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const timestamp = Date.now();
    const targetFileName = `tts_q${question_id}_${timestamp}.mp3`;
    const targetPath = path.join(uploadsDir, targetFileName);

    // Stream response body directly to disk without loading into memory
    const nodeReadable = Readable.fromWeb(ttsRes.body as any);
    await fs.promises.writeFile(targetPath, Buffer.from(await streamToBuffer(nodeReadable)));

    const publicUrl = `/uploads/${targetFileName}`;
    return NextResponse.json({ status: 'success', fileUrl: publicUrl, fileName: targetFileName });
  } catch (error) {
    console.error('save-tts error:', error);
    return NextResponse.json({ error: 'Failed to save TTS audio' }, { status: 500 });
  }
}

async function streamToBuffer(stream: Readable): Promise<Uint8Array> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}


