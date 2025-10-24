import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Configure Cloudinary from server-side env vars
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  try {
    console.log('Video upload API: Request received');
    
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('Cloudinary server credentials are missing.');
      return NextResponse.json({ error: 'Cloudinary configuration missing on server' }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const interviewId = (formData.get('interview_id') as string) || '';
    const folder = (formData.get('folder') as string) || 'interview-videos';
    const publicId = (formData.get('public_id') as string) || '';

    console.log('Video upload API: Form data received:', {
      hasFile: !!file,
      fileSize: file?.size || 0,
      fileType: file?.type || 'unknown',
      interviewId,
      folder,
      publicId
    });

    if (!file) {
      console.error('Video upload API: No file provided');
      return NextResponse.json({ error: 'File missing' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const timestamp = Date.now();
    const computedPublicId = publicId || (interviewId ? `${folder}/${interviewId}/${timestamp}` : `${folder}/${timestamp}`);

    console.log('Video upload API: Starting Cloudinary upload:', {
      bufferSize: buffer.length,
      computedPublicId,
      folder
    });

    const uploadResult = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder,
          public_id: computedPublicId,
          overwrite: true,
        },
        (error, result) => {
          if (error) {
            console.error('Video upload API: Cloudinary upload error:', error);
            return reject(error);
          }
          console.log('Video upload API: Cloudinary upload successful:', {
            public_id: result?.public_id,
            secure_url: result?.secure_url,
            bytes: result?.bytes
          });
          resolve(result);
        }
      );

      uploadStream.end(buffer);
    });

    // Log details to the server console
    console.log('Video uploaded to Cloudinary:', {
      public_id: uploadResult.public_id,
      secure_url: uploadResult.secure_url,
      url: uploadResult.url,
      bytes: uploadResult.bytes,
      duration: uploadResult.duration,
      format: uploadResult.format,
      width: uploadResult.width,
      height: uploadResult.height,
      resource_type: uploadResult.resource_type,
    });

    return NextResponse.json({
      success: true,
      message: 'Video uploaded successfully',
      public_id: uploadResult.public_id,
      secure_url: uploadResult.secure_url,
      url: uploadResult.url,
      bytes: uploadResult.bytes,
      duration: uploadResult.duration,
      format: uploadResult.format,
      width: uploadResult.width,
      height: uploadResult.height,
      resource_type: uploadResult.resource_type,
    });

  } catch (error: any) {
    console.error('video-upload error:', error?.message || error);
    return NextResponse.json({ error: 'Failed to upload video' }, { status: 500 });
  }
}


