export interface CloudinaryUploadOptions {
  folder?: string;
  public_id?: string;
  resource_type?: 'video' | 'image' | 'raw' | 'auto';
  quality?: string | number;
  format?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transformation?: any[];
}

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  url: string;
  format: string;
  resource_type: string;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
}

export class CloudinaryService {
  private cloudName: string;
  private uploadPreset: string;

  constructor(cloudName: string, uploadPreset: string) {
    this.cloudName = cloudName;
    this.uploadPreset = uploadPreset;
  }

  async uploadVideo(
    file: File | Blob, 
    options: CloudinaryUploadOptions = {}
  ): Promise<CloudinaryUploadResult> {
    try {
      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', this.uploadPreset);
      formData.append('cloud_name', this.cloudName);

      // Add options
      if (options.folder) {
        formData.append('folder', options.folder);
      }
      if (options.public_id) {
        formData.append('public_id', options.public_id);
      }
      if (options.resource_type) {
        formData.append('resource_type', options.resource_type);
      }
      if (options.quality) {
        formData.append('quality', options.quality.toString());
      }
      if (options.format) {
        formData.append('format', options.format);
      }

      // Upload to Cloudinary
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${this.cloudName}/video/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Cloudinary upload failed: ${errorData.error?.message || 'Unknown error'}`);
      }

      const result = await response.json();
      
      console.log('Cloudinary upload successful:', {
        public_id: result.public_id,
        secure_url: result.secure_url,
        bytes: result.bytes,
        duration: result.duration,
        format: result.format
      });

      return {
        public_id: result.public_id,
        secure_url: result.secure_url,
        url: result.url,
        format: result.format,
        resource_type: result.resource_type,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
        duration: result.duration
      };

    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw new Error(`Failed to upload video to Cloudinary: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async uploadFile(
    file: File | Blob, 
    options: CloudinaryUploadOptions = {}
  ): Promise<CloudinaryUploadResult> {
    try {
      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', this.uploadPreset);
      formData.append('cloud_name', this.cloudName);

      // Add options
      if (options.folder) {
        formData.append('folder', options.folder);
      }
      if (options.public_id) {
        formData.append('public_id', options.public_id);
      }
      if (options.resource_type) {
        formData.append('resource_type', options.resource_type);
      }
      if (options.quality) {
        formData.append('quality', options.quality.toString());
      }
      if (options.format) {
        formData.append('format', options.format);
      }

      // Determine resource type based on file type
      const resourceType = options.resource_type || this.getResourceType(file);

      // Upload to Cloudinary
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Cloudinary upload failed: ${errorData.error?.message || 'Unknown error'}`);
      }

      const result = await response.json();
      
      console.log('Cloudinary upload successful:', {
        public_id: result.public_id,
        secure_url: result.secure_url,
        bytes: result.bytes,
        format: result.format
      });

      return {
        public_id: result.public_id,
        secure_url: result.secure_url,
        url: result.url,
        format: result.format,
        resource_type: result.resource_type,
        bytes: result.bytes,
        width: result.width,
        height: result.height,
        duration: result.duration
      };

    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw new Error(`Failed to upload file to Cloudinary: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private getResourceType(file: File | Blob): string {
    if (file.type.startsWith('video/')) {
      return 'video';
    } else if (file.type.startsWith('image/')) {
      return 'image';
    } else {
      return 'raw';
    }
  }

  // Generate a unique public ID for interview videos
  generateInterviewVideoId(interviewId: string, timestamp: number): string {
    return `interview-videos/${interviewId}/${timestamp}`;
  }

  // Get video URL with transformations
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getVideoUrl(publicId: string, transformations: any[] = []): string {
    const baseUrl = `https://res.cloudinary.com/${this.cloudName}/video/upload`;
    
    if (transformations.length > 0) {
      const transformationString = transformations.map(t => 
        Object.entries(t).map(([key, value]) => `${key}_${value}`).join(',')
      ).join('/');
      return `${baseUrl}/${transformationString}/${publicId}`;
    }
    
    return `${baseUrl}/${publicId}`;
  }
}

// Utility function to create a Cloudinary service
export function createCloudinaryService(): CloudinaryService {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary configuration missing. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET environment variables.');
  }

  return new CloudinaryService(cloudName, uploadPreset);
}
