/**
 * AI Audio Service - Handles uploading AI audio responses to Cloudinary
 * and provides public URLs for playback
 */

interface AIAudioUploadResponse {
  success: boolean;
  message: string;
  data: {
    public_id: string;
    secure_url: string;
    url: string;
    bytes: number;
    format: string;
    duration?: number;
    resource_type: string;
    interview_id: string;
    response_id: string;
    upload_timestamp: string;
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface AudioCaptureOptions {
  sampleRate?: number;
  channels?: number;
  bitDepth?: number;
}

export class AIAudioService {
  private interviewId: string;
  private responseCounter: number = 0;
  private audioChunks: Blob[] = [];
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private isCapturing: boolean = false;

  constructor(interviewId: string) {
    this.interviewId = interviewId;
  }

  /**
   * Initialize the audio service with WebRTC stream
   */
  async initialize(): Promise<void> {
    try {
      console.log('🎵 [AI-AUDIO] Initializing AI Audio Service...');
      
      // Create audio context for processing
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      console.log('✅ [AI-AUDIO] AI Audio Service initialized successfully');
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to initialize AI Audio Service:', error);
      throw error;
    }
  }

  /**
   * Start capturing audio from a given MediaStream
   */
  async startCapturing(stream: MediaStream, responseId?: string): Promise<void> {
    try {
      const actualResponseId = responseId || `response_${++this.responseCounter}_${Date.now()}`;
      
      console.log('🎙️ [AI-AUDIO] Starting audio capture for response:', actualResponseId);
      
      // Clear previous chunks
      this.audioChunks = [];
      
      // Create MediaRecorder for the stream
      const options: MediaRecorderOptions = {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000 // 128 kbps
      };
      
      // Fallback for different browsers
      if (!MediaRecorder.isTypeSupported(options.mimeType!)) {
        options.mimeType = 'audio/webm';
      }
      if (!MediaRecorder.isTypeSupported(options.mimeType!)) {
        options.mimeType = 'audio/wav';
      }
      
      this.mediaRecorder = new MediaRecorder(stream, options);
      
      // Set up event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          console.log('🎵 [AI-AUDIO] Audio chunk received:', event.data.size, 'bytes');
          this.audioChunks.push(event.data);
        }
      };
      
      this.mediaRecorder.onstop = async () => {
        console.log('⏹️ [AI-AUDIO] Audio capture stopped, uploading to Cloudinary...');
        await this.uploadCapturedAudio(actualResponseId);
      };
      
      this.mediaRecorder.onerror = (event) => {
        console.error('❌ [AI-AUDIO] MediaRecorder error:', event);
      };
      
      // Start recording
      this.mediaRecorder.start(100); // Collect data every 100ms
      this.isCapturing = true;
      
      console.log('✅ [AI-AUDIO] Audio capture started successfully');
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to start audio capture:', error);
      throw error;
    }
  }

  /**
   * Stop capturing audio and trigger upload
   */
  async stopCapturing(): Promise<string | null> {
    try {
      if (!this.mediaRecorder || !this.isCapturing) {
        console.log('⚠️ [AI-AUDIO] No active audio capture to stop');
        return null;
      }
      
      console.log('⏹️ [AI-AUDIO] Stopping audio capture...');
      
      return new Promise((resolve, reject) => {
        if (!this.mediaRecorder) {
          reject(new Error('No media recorder available'));
          return;
        }
        
        // Set up one-time handler for the upload result
        const originalOnStop = this.mediaRecorder.onstop;
        this.mediaRecorder.onstop = async (event) => {
          try {
            if (originalOnStop && this.mediaRecorder) {
              await originalOnStop.call(this.mediaRecorder, event);
            }
            
            // Wait for upload to complete and return URL
            // Note: This is a simplified approach. In practice, you might want to
            // implement a more sophisticated promise-based upload system
            setTimeout(() => {
              resolve('upload_in_progress'); // Placeholder
            }, 100);
            
          } catch (error) {
            reject(error);
          }
        };
        
        this.mediaRecorder.stop();
        this.isCapturing = false;
      });
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to stop audio capture:', error);
      throw error;
    }
  }

  /**
   * Upload captured audio to Cloudinary
   */
  private async uploadCapturedAudio(responseId: string): Promise<string | null> {
    try {
      if (this.audioChunks.length === 0) {
        console.log('⚠️ [AI-AUDIO] No audio chunks to upload');
        return null;
      }
      
      console.log('📤 [AI-AUDIO] Creating audio blob from', this.audioChunks.length, 'chunks');
      
      // Create blob from chunks
      const audioBlob = new Blob(this.audioChunks, { 
        type: this.mediaRecorder?.mimeType || 'audio/webm' 
      });
      
      console.log('📤 [AI-AUDIO] Audio blob created:', {
        size: audioBlob.size,
        type: audioBlob.type,
        responseId
      });
      
      // Create form data for upload
      const formData = new FormData();
      formData.append('audio', audioBlob, `ai_response_${responseId}.webm`);
      formData.append('interview_id', this.interviewId);
      formData.append('response_id', responseId);
      
      console.log('📤 [AI-AUDIO] Uploading audio to Cloudinary...');
      
      // Upload to backend
      const response = await fetch('/api/upload-ai-audio', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }
      
      const result: AIAudioUploadResponse = await response.json();
      
      if (result.success) {
        console.log('✅ [AI-AUDIO] Audio uploaded successfully:', {
          url: result.data.secure_url,
          duration: result.data.duration,
          size: result.data.bytes,
          responseId
        });
        
        // Play audio from Cloudinary URL
        await this.playAudioFromUrl(result.data.secure_url, responseId);
        
        return result.data.secure_url;
      } else {
        throw new Error(`Upload failed: ${result.message}`);
      }
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to upload audio:', error);
      
      // Fallback: Create a local blob URL and play
      if (this.audioChunks.length > 0) {
        const audioBlob = new Blob(this.audioChunks, { 
          type: this.mediaRecorder?.mimeType || 'audio/webm' 
        });
        const blobUrl = URL.createObjectURL(audioBlob);
        console.log('🔄 [AI-AUDIO] Fallback: Playing from blob URL:', blobUrl);
        await this.playAudioFromUrl(blobUrl, responseId);
        return blobUrl;
      }
      
      return null;
    }
  }

  /**
   * Play audio from a given URL (Cloudinary or fallback)
   */
  private async playAudioFromUrl(url: string, responseId: string): Promise<void> {
    try {
      console.log('🔊 [AI-AUDIO] Playing audio from URL:', url);
      
      // Create audio element
      const audio = new Audio(url);
      
      // Set up event handlers
      audio.onloadstart = () => {
        console.log('🎵 [AI-AUDIO] Audio loading started:', responseId);
      };
      
      audio.oncanplay = () => {
        console.log('🎵 [AI-AUDIO] Audio can start playing:', responseId);
      };
      
      audio.onplay = () => {
        console.log('▶️ [AI-AUDIO] Audio playback started:', responseId);
      };
      
      audio.onended = () => {
        console.log('⏹️ [AI-AUDIO] Audio playback finished:', responseId);
        // Clean up blob URL if it was created locally
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      };
      
      audio.onerror = (error) => {
        console.error('❌ [AI-AUDIO] Audio playback error:', error);
      };
      
      // Start playback
      await audio.play();
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to play audio from URL:', error);
    }
  }

  /**
   * Process WebRTC audio response and upload to Cloudinary
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async processWebRTCAudio(audioData: any, responseId?: string): Promise<string | null> {
    try {
      const actualResponseId = responseId || `webrtc_${++this.responseCounter}_${Date.now()}`;
      
      console.log('🎵 [AI-AUDIO] Processing WebRTC audio response:', actualResponseId);
      
      // Note: WebRTC audio is typically streamed, not provided as downloadable chunks
      // This is a conceptual implementation - the actual implementation would depend
      // on how the WebRTC service provides audio data
      
      if (audioData instanceof ArrayBuffer) {
        // Convert ArrayBuffer to Blob
        const audioBlob = new Blob([audioData], { type: 'audio/webm' });
        return await this.uploadBlobToCloudinary(audioBlob, actualResponseId);
      } else if (audioData instanceof Blob) {
        return await this.uploadBlobToCloudinary(audioData, actualResponseId);
      } else {
        console.warn('⚠️ [AI-AUDIO] Unsupported audio data format:', typeof audioData);
        return null;
      }
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to process WebRTC audio:', error);
      return null;
    }
  }

  /**
   * Upload a blob to Cloudinary
   */
  private async uploadBlobToCloudinary(audioBlob: Blob, responseId: string): Promise<string | null> {
    try {
      console.log('📤 [AI-AUDIO] Uploading blob to Cloudinary:', {
        size: audioBlob.size,
        type: audioBlob.type,
        responseId
      });
      
      const formData = new FormData();
      formData.append('audio', audioBlob, `ai_response_${responseId}.webm`);
      formData.append('interview_id', this.interviewId);
      formData.append('response_id', responseId);
      
      const response = await fetch('/api/upload-ai-audio', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }
      
      const result: AIAudioUploadResponse = await response.json();
      
      if (result.success) {
        console.log('✅ [AI-AUDIO] Blob uploaded successfully:', result.data.secure_url);
        
        // Play audio from Cloudinary URL
        await this.playAudioFromUrl(result.data.secure_url, responseId);
        
        return result.data.secure_url;
      } else {
        throw new Error(`Upload failed: ${result.message}`);
      }
      
    } catch (error) {
      console.error('❌ [AI-AUDIO] Failed to upload blob:', error);
      return null;
    }
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    try {
      console.log('🧹 [AI-AUDIO] Cleaning up AI Audio Service...');
      
      if (this.mediaRecorder && this.isCapturing) {
        this.mediaRecorder.stop();
      }
      
      if (this.audioContext && this.audioContext.state !== 'closed') {
        this.audioContext.close();
      }
      
      // Clear chunks
      this.audioChunks = [];
      this.isCapturing = false;
      
      console.log('✅ [AI-AUDIO] AI Audio Service cleanup completed');
    } catch (error) {
      console.error('❌ [AI-AUDIO] Error during cleanup:', error);
    }
  }

  /**
   * Get current status
   */
  getStatus(): {
    isCapturing: boolean;
    chunksCount: number;
    interviewId: string;
    responseCounter: number;
  } {
    return {
      isCapturing: this.isCapturing,
      chunksCount: this.audioChunks.length,
      interviewId: this.interviewId,
      responseCounter: this.responseCounter
    };
  }
}

// Factory function to create AI Audio Service
export function createAIAudioService(interviewId: string): AIAudioService {
  return new AIAudioService(interviewId);
}

// Utility function to check if AI audio service is supported
export function iAivioAudioServiceSupported(): boolean {
  try {
    return !!(
      window.MediaRecorder && 
      window.AudioContext && 
      navigator.mediaDevices && 
      navigator.mediaDevices.getUserMedia
    );
  } catch {
    return false;
  }
}
