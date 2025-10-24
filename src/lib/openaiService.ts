// OpenAI service for general API interactions

export interface OpenAIServiceOptions {
  apiKey: string;
  baseUrl?: string;
}

export class OpenAIService {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || 'https://api.openai.com/v1';
  }

  async generateText(prompt: string, options: {
    model?: string;
    maxTokens?: number;
    temperature?: number;
  } = {}): Promise<string> {
    try {
      const { model = 'gpt-4o-mini', maxTokens = 1000, temperature = 0.7 } = options;

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: maxTokens,
          temperature
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI text generation error:', error);
      throw error;
    }
  }

  async generateSpeech(text: string, options: {
    voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
    model?: string;
  } = {}): Promise<Blob> {
    try {
      const { voice = 'alloy', model = 'tts-1' } = options;

      const response = await fetch(`${this.baseUrl}/audio/speech`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          input: text,
          voice,
          response_format: 'mp3'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI TTS API error: ${errorData.error?.message || response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('OpenAI TTS error:', error);
      throw error;
    }
  }

  async transcribeAudio(audioBlob: Blob, options: {
    model?: string;
    language?: string;
  } = {}): Promise<string> {
    try {
      const { model = 'whisper-1', language = 'en' } = options;

      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      formData.append('model', model);
      formData.append('language', language);

      const response = await fetch(`${this.baseUrl}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI transcription error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return data.text || '';
    } catch (error) {
      console.error('OpenAI transcription error:', error);
      throw error;
    }
  }
}

// Factory function to create OpenAI service
export function createOpenAIService(apiKey: string, baseUrl?: string): OpenAIService {
  return new OpenAIService(apiKey, baseUrl);
}
