export interface VideoRecordingOptions {
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
  mimeType?: string;
}

export interface VideoRecordingCallbacks {
  onStart?: () => void;
  onStop?: () => void;
  onDataAvailable?: (chunk: Blob) => void;
  onError?: (error: Error) => void;
  onProgress?: (duration: number) => void;
}

export class VideoRecordingService {
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording = false;
  private startTime: number = 0;
  private progressInterval: NodeJS.Timeout | null = null;
  private callbacks: VideoRecordingCallbacks = {};

  constructor(callbacks: VideoRecordingCallbacks = {}) {
    this.callbacks = callbacks;
  }

  async initialize(stream: MediaStream, options: VideoRecordingOptions = {}): Promise<void> {
    try {
      console.log('VideoRecordingService: Initializing with stream:', {
        videoTracks: stream.getVideoTracks().length,
        audioTracks: stream.getAudioTracks().length,
        streamActive: stream.active
      });

      this.mediaStream = stream;
      
      // Set default options
      const defaultOptions = {
        videoBitsPerSecond: 2500000, // 2.5 Mbps for good quality
        audioBitsPerSecond: 128000,  // 128 kbps for audio
        mimeType: this.getSupportedMimeType()
      };

      const recordingOptions = { ...defaultOptions, ...options };
      console.log('VideoRecordingService: Recording options:', recordingOptions);

      // Create MediaRecorder with the stream
      this.mediaRecorder = new MediaRecorder(stream, recordingOptions);
      console.log('VideoRecordingService: MediaRecorder created with MIME type:', this.mediaRecorder.mimeType);

      // Set up event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        console.log('VideoRecordingService: Data available:', {
          dataSize: event.data?.size || 0,
          chunksCount: this.recordedChunks.length + 1
        });
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
          this.callbacks.onDataAvailable?.(event.data);
        }
      };

      this.mediaRecorder.onstart = () => {
        console.log('VideoRecordingService: Recording started');
        this.isRecording = true;
        this.startTime = Date.now();
        this.startProgressTracking();
        this.callbacks.onStart?.();
      };

      this.mediaRecorder.onstop = () => {
        console.log('VideoRecordingService: Recording stopped', {
          chunksCount: this.recordedChunks.length,
          totalSize: this.recordedChunks.reduce((sum, chunk) => sum + chunk.size, 0)
        });
        this.isRecording = false;
        this.stopProgressTracking();
        this.callbacks.onStop?.();
      };

      this.mediaRecorder.onerror = (event) => {
        console.error('VideoRecordingService: MediaRecorder error:', event);
        const error = new Error(`MediaRecorder error: ${event}`);
        this.callbacks.onError?.(error);
      };

      console.log('VideoRecordingService: Initialization complete');
    } catch (error) {
      console.error('VideoRecordingService: Initialization failed:', error);
      throw new Error(`Failed to initialize video recording: ${error}`);
    }
  }

  startRecording(): void {
    if (!this.mediaRecorder) {
      throw new Error('Video recording not initialized');
    }

    if (this.isRecording) {
      console.warn('VideoRecordingService: Recording already in progress');
      return;
    }

    console.log('VideoRecordingService: Starting recording...');
    // Clear previous chunks
    this.recordedChunks = [];
    
    // Start recording with 1-second intervals for data chunks
    this.mediaRecorder.start(1000);
    console.log('VideoRecordingService: MediaRecorder.start() called');
  }

  stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || !this.isRecording) {
        console.warn('VideoRecordingService: No active recording to stop');
        resolve(null);
        return;
      }

      console.log('VideoRecordingService: Stopping recording...', {
        chunksCount: this.recordedChunks.length,
        totalSize: this.recordedChunks.reduce((sum, chunk) => sum + chunk.size, 0)
      });

      // Set up one-time event listener for stop event
      const handleStop = () => {
        console.log('VideoRecordingService: Stop event fired');
        this.mediaRecorder?.removeEventListener('stop', handleStop);
        
        // Create final blob from all chunks
        if (this.recordedChunks.length > 0) {
          const finalBlob = new Blob(this.recordedChunks, { 
            type: this.mediaRecorder?.mimeType || 'video/webm' 
          });
          console.log('VideoRecordingService: Final blob created:', {
            size: finalBlob.size,
            type: finalBlob.type,
            sizeInMB: Math.round(finalBlob.size / 1024 / 1024 * 100) / 100
          });
          resolve(finalBlob);
        } else {
          console.warn('VideoRecordingService: No chunks recorded');
          resolve(null);
        }
      };

      this.mediaRecorder.addEventListener('stop', handleStop);
      this.mediaRecorder.stop();
    });
  }

  pauseRecording(): void {
    if (this.mediaRecorder && this.isRecording && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
    }
  }

  resumeRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
    }
  }

  getRecordingState(): 'inactive' | 'recording' | 'paused' {
    return this.mediaRecorder?.state || 'inactive';
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  getRecordingDuration(): number {
    if (!this.isRecording) return 0;
    return Date.now() - this.startTime;
  }

  getRecordedChunks(): Blob[] {
    return [...this.recordedChunks];
  }

  private startProgressTracking(): void {
    this.progressInterval = setInterval(() => {
      if (this.isRecording) {
        const duration = this.getRecordingDuration();
        this.callbacks.onProgress?.(duration);
      }
    }, 1000);
  }

  private stopProgressTracking(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  private getSupportedMimeType(): string {
    const types = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4;codecs=h264,aac',
      'video/mp4'
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }

    return 'video/webm'; // Fallback
  }

  cleanup(): void {
    if (this.isRecording) {
      this.stopRecording();
    }
    this.stopProgressTracking();
    
    if (this.mediaRecorder) {
      this.mediaRecorder = null;
    }
    
    this.recordedChunks = [];
    this.isRecording = false;
    this.startTime = 0;
  }
}

// Utility function to create a video recording service
export function createVideoRecordingService(callbacks: VideoRecordingCallbacks = {}): VideoRecordingService {
  return new VideoRecordingService(callbacks);
}
