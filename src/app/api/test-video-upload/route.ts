import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    console.log('Test video upload API: Request received');
    
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    
    console.log('Test video upload API: Form data received:', {
      hasFile: !!file,
      fileSize: file?.size || 0,
      fileType: file?.type || 'unknown'
    });

    if (!file) {
      console.error('Test video upload API: No file provided');
      return NextResponse.json({ error: 'File missing' }, { status: 400 });
    }

    // Just return success without actually uploading
    return NextResponse.json({
      success: true,
      message: 'Test upload successful',
      fileSize: file.size,
      fileType: file.type,
      fileName: file.name
    });

  } catch (error: any) {
    console.error('Test video upload API error:', error?.message || error);
    return NextResponse.json({ error: 'Test upload failed' }, { status: 500 });
  }
}
