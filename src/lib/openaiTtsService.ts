// OpenAI TTS service for text-to-speech functionality

export interface OpenAITTSServiceOptions {
  onSpeakingStart?: () => void;
  onSpeakingEnd?: () => void;
}

export class OpenAITTSService {
  private apiKey: string;
  private baseUrl: string;
  private onSpeakingStart: () => void;
  private onSpeakingEnd: () => void;
  private currentAudio: HTMLAudioElement | null = null;

  constructor(
    onSpeakingStart: () => void,
    onSpeakingEnd: () => void
  ) {
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
    this.baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    this.onSpeakingStart = onSpeakingStart;
    this.onSpeakingEnd = onSpeakingEnd;
  }

  async speak(text: string, options: {
    voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
    volume?: number;
  } = {}): Promise<void> {
    try {
      const { voice = 'alloy', volume = 1.0 } = options;

      // Stop any currently playing audio
      this.stop();

      // Call the TTS API
      const response = await fetch(`${this.baseUrl}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice
        })
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.status}`);
      }

      // Get the audio blob
      const audioBlob = await response.blob();
      
      // Create audio element and play
      this.currentAudio = new Audio();
      this.currentAudio.src = URL.createObjectURL(audioBlob);
      this.currentAudio.volume = volume;

      // Set up event handlers
      this.currentAudio.onplay = () => {
        this.onSpeakingStart();
      };

      this.currentAudio.onended = () => {
        this.onSpeakingEnd();
        this.cleanup();
      };

      this.currentAudio.onerror = (error) => {
        console.error('TTS audio playback error:', error);
        this.onSpeakingEnd();
        this.cleanup();
      };

      // Play the audio
      await this.currentAudio.play();

    } catch (error) {
      console.error('TTS error:', error);
      this.onSpeakingEnd();
      throw error;
    }
  }

  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.cleanup();
    }
  }

  private cleanup(): void {
    if (this.currentAudio) {
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
  }

  cleanup(): void {
    this.stop();
  }
}

// Factory function to create OpenAI TTS service
export function createOpenAITTSService(
  onSpeakingStart: () => void,
  onSpeakingEnd: () => void
): OpenAITTSService {
  return new OpenAITTSService(onSpeakingStart, onSpeakingEnd);
}

// Check if OpenAI TTS is supported
export function isOpenAITTSSupported(): boolean {
  return !!(process.env.NEXT_PUBLIC_OPENAI_API_KEY && typeof Audio !== 'undefined');
}
