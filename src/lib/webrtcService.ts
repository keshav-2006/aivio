// WebRTC service for real-time communication with OpenAI Realtime API

// Import all prompts from prompts.ts
import { welcomeMessagePrompt, concludingMessagePrompt, webrtcAnalysisPrompt } from './prompts';

export interface WebRTCMessage {
  type: 'audio' | 'text' | 'system' | 'error' | 'conversation_item' | 'response_audio' | 'response_text' | 'realtime_audio' | 'analysis_response_done' | 'analysis_text_delta' | 'conversation_item_input_audio_transcription_completed' | 'response_output_audio_transcript_done' | 'welcome_response_done' | 'concluding_response_done' | 'output_audio_buffer_started' | 'response_content_part_added';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  timestamp: string;
}

export interface AudioMessage extends WebRTCMessage {
  type: 'audio';
  data: {
    audio: ArrayBuffer;
    format: string;
  };
}

export interface TextMessage extends WebRTCMessage {
  type: 'text';
  data: {
    text: string;
    speaker: 'user' | 'assistant';
  };
}

export interface SystemMessage extends WebRTCMessage {
  type: 'system';
  data: {
    status: 'connected' | 'disconnected' | 'error';
    message: string;
  };
}

export interface ConversationItemMessage extends WebRTCMessage {
  type: 'conversation_item';
  data: {
    type: 'message';
    role: 'user' | 'assistant';
    content: {
      type: 'input_text' | 'output_text';
      text: string;
    };
  };
}

export interface AnalysisResponseDoneMessage extends WebRTCMessage {
  type: 'analysis_response_done';
  data: {
    response: {
      metadata: {
        response_purpose: string;
        analysis_type: string;
      };
    };
    response_id: string;
    analysisText: string;
  };
}

export interface AnalysisTextDeltaMessage extends WebRTCMessage {
  type: 'analysis_text_delta';
  data: {
    delta: {
      type: 'text';
      text: string;
    };
    response_id: string;
  };
}

export class WebRTCService {
  private pc: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private localStream: MediaStream | null = null;
  private remoteAudioElement: HTMLAudioElement | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnecting = false;
  private hasConnected = false;
  private messageHandlers: Map<string, (message: WebRTCMessage) => void> = new Map();
  private sessionId: string;
  private ephemeralKey: string | null = null;
  private domain: string | null = null;
  private firstQuestion: string | null = null;
  private tokenRequestInProgress: boolean = false;
  private cloudinaryUrls: string[] = []; // Store all Cloudinary URLs

  constructor() {
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    // Load existing Cloudinary URLs from localStorage
    this.loadCloudinaryUrlsFromStorage();
  }

  async connect(domain?: string, forceRefresh = false): Promise<void> {
    if (this.isConnecting || this.hasConnected || (this.pc && this.pc.connectionState === 'connected')) {
      console.log('WebRTC connection already in progress or connected, skipping...');
      return;
    }

    this.isConnecting = true;

    try {
      // Get ephemeral token with domain and force refresh for context updates
      await this.getEphemeralToken(domain, forceRefresh);

      // Create peer connection
      this.pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      // Audio element disabled for silent mode - audio will be played via Drive by Audio
      // if (!this.remoteAudioElement) {
      //   this.remoteAudioElement = document.createElement('audio');
      //   this.remoteAudioElement.autoplay = true;
      //   this.remoteAudioElement.style.display = 'none';
      //   document.body.appendChild(this.remoteAudioElement);
      // }

      // Handle remote audio track - DISABLED for silent mode (Cloudinary + Drive by Audio)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      this.pc.ontrack = (_event) => {
        console.log('📢 [WEBRTC] Received remote audio track (NOT PLAYING - silent mode enabled)');
        // Don't play the audio - let Cloudinary + Drive by Audio handle it
        // if (this.remoteAudioElement) {
        //   this.remoteAudioElement.srcObject = event.streams[0];
        // }
        
        // Still emit the event but without playing
        this.emit('system', {
          status: 'connected',
          message: 'Audio connection established (silent mode)'
        });
      };

      // Set up data channel for events
      this.dataChannel = this.pc.createDataChannel('oai-events');
      this.setupDataChannel();

      // Get local media stream
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
          channelCount: 1,
        }
      });

      // Add local audio track
      this.localStream.getTracks().forEach(track => {
        this.pc!.addTrack(track, this.localStream!);
      });

      // Create offer and start session
      await this.startSession();

    } catch (error) {
      this.isConnecting = false;
      throw error;
    }
  }

  private async getEphemeralToken(domain?: string, forceRefresh = false): Promise<void> {
    // Prevent duplicate token requests
    if (this.tokenRequestInProgress) {
      console.log('Token request already in progress, waiting...');
      // Wait for the current request to complete
      while (this.tokenRequestInProgress) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return;
    }

    // For real-time speech-to-speech, always get a fresh token to include conversation context
    const interviewId = localStorage.getItem('interview_id');
    const shouldRefresh = forceRefresh || (interviewId && this.ephemeralKey);
    
    if (this.ephemeralKey && !shouldRefresh) {
      console.log('Ephemeral token already exists, reusing...');
      return;
    }

    this.tokenRequestInProgress = true;

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      
      // Get interview_id from localStorage if available
      const interviewId = localStorage.getItem('interview_id');
      let url = domain ? `${backendUrl}/api/token?domain=${domain}` : `${backendUrl}/api/token`;
      
      if (interviewId) {
        url += `&interview_id=${interviewId}`;
      }
      
      console.log('Requesting ephemeral token from:', url);
      const response = await fetch(url);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get ephemeral token');
      }

      this.ephemeralKey = data.value;
      this.domain = data.domain;
      
      // For both domain and profile interviews, use the personalized first question
      const storedFirstQuestion = localStorage.getItem('first_question');
      if (storedFirstQuestion) {
        this.firstQuestion = storedFirstQuestion;
        console.log('Using personalized first question from session:', this.firstQuestion);
      } else {
        this.firstQuestion = data.firstQuestion;
        console.log('Using default first question from token:', this.firstQuestion);
      }
      
      console.log('Got ephemeral token for domain:', data.domain);
    } catch (error) {
      console.error('Error getting ephemeral token:', error);
      throw error;
    } finally {
      this.tokenRequestInProgress = false;
    }
  }

  private async startSession(): Promise<void> {
    if (!this.pc || !this.ephemeralKey) {
      throw new Error('Peer connection or ephemeral key not available');
    }

    try {
      // Create offer
      const offer = await this.pc.createOffer();
      await this.pc.setLocalDescription(offer);

      // Send offer to OpenAI
      const baseUrl = "https://api.openai.com/v1/realtime/calls";
      const model = "gpt-4o-mini-realtime-preview-2024-12-17"; // Use GPT-4o mini Realtime
      
      const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${this.ephemeralKey}`,
          "Content-Type": "application/sdp",
        },
      });

      if (!sdpResponse.ok) {
        const errorData = await sdpResponse.text();
        throw new Error(`Failed to create session: ${errorData}`);
      }

      // Set remote description
      const answer: RTCSessionDescriptionInit = {
        type: "answer" as RTCSdpType,
        sdp: await sdpResponse.text(),
      };
      await this.pc.setRemoteDescription(answer);

      console.log('WebRTC session established');
      this.isConnecting = false;
      this.hasConnected = true;
      this.reconnectAttempts = 0;

      this.emit('system', {
        status: 'connected',
        message: 'Connected to AI interviewer'
      });

    } catch (error) {
      this.isConnecting = false;
      this.hasConnected = false;
      console.error('WebRTC connection failed:', error);
      throw error;
    }
  }

  private setupDataChannel(): void {
    if (!this.dataChannel) return;

    this.dataChannel.onopen = () => {
      console.log('Data channel opened');
      this.emit('system', {
        status: 'connected',
        message: 'Data channel established'
      });
    };

    this.dataChannel.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleRealtimeMessage(message);
      } catch (error) {
        console.error('Error parsing data channel message:', error);
      }
    };

    this.dataChannel.onclose = () => {
      console.log('Data channel closed');
      this.emit('system', {
        status: 'disconnected',
        message: 'Data channel closed'
      });
    };

    this.dataChannel.onerror = (error) => {
      console.error('Data channel error:', error);
      this.emit('error', {
        error: {
          message: 'Data channel error',
          code: 'DATACHANNEL_ERROR',
          details: error
        }
      });
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handleRealtimeMessage(message: any): void {
    console.log('📨 [BROWSER & TERMINAL] WebRTC message received:', {
      type: message.type,
      timestamp: new Date().toISOString(),
      hasResponse: !!message.response,
      hasError: !!message.error
    });
    
    // Log specific transcription-related messages
    if (message.type && message.type.includes('transcription')) {
      console.log('🎤 [BROWSER & TERMINAL] Transcription message:', message);
    }
    
    console.log('📨 [BROWSER & TERMINAL] Full WebRTC message:', message);

    try {
      switch (message.type) {
        case 'session.created':
          console.log('Session created:', message.session);
          this.emit('system', {
            status: 'connected',
            message: 'Session created successfully'
          });
          break;

        case 'session.updated':
          console.log('Session updated:', message.session);
          break;

        case 'conversation.item.created':
          if (message.item && message.item.type === 'message') {
            const role = message.item.role;
            const content = message.item.content;
            
            if (content && Array.isArray(content) && content.length > 0) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const textContent = content.find((c: any) => c.type === 'text');
              if (textContent && textContent.text) {
                this.emit('conversation_item', {
                  type: 'message',
                  role: role,
                  content: {
                    type: role === 'user' ? 'input_text' : 'output_text',
                    text: textContent.text
                  }
                });
              }
            }
          }
          break;

        case 'response.text.delta':
          if (message.delta) {
            this.emit('response_text', {
              text: message.delta,
              speaker: 'assistant'
            });
          }
          break;

        case 'response.audio.delta':
          // Handle real-time audio streaming
          if (message.delta) {
            this.emit('response_audio', {
              audio: message.delta,
              speaker: 'assistant'
            });
          }
          break;

        case 'response.output_item.done':
          console.log('Response output item done:', message.item);
          break;

        case 'response.done':
          console.log('Response done:', message.response);
          
          // NOTE: TTS conversion now happens in response.output_audio_transcript.done
          // to get the transcript faster without waiting for the full response.done
          
          // Check if this is an analysis response
          if (message.response && message.response.metadata && 
              message.response.metadata.response_purpose === 'interview_analysis') {
            // Extract the text content from the response
            let analysisText = '';
            if (message.response.output && message.response.output.length > 0) {
              const outputItem = message.response.output[0];
              if (outputItem.content && outputItem.content.length > 0) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const textContent = outputItem.content.find((c: any) => c.type === 'output_text');
                if (textContent && textContent.text) {
                  analysisText = textContent.text;
                }
              }
            }
            
            // Ensure we have valid JSON format
            if (analysisText) {
              const trimmedText = analysisText.trim();
              // If it doesn't start with {, try to find JSON in the response
              if (!trimmedText.startsWith('{')) {
                console.warn('⚠️ Analysis text does not start with {, attempting to extract JSON...');
                const jsonMatch = trimmedText.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                  analysisText = jsonMatch[0];
                  console.log('✅ Extracted JSON from response');
                } else {
                  console.error('❌ No valid JSON found in analysis response');
                }
              }
            }
            
            console.log('📊 [BROWSER & TERMINAL] Analysis response received:', {
              hasAnalysisText: !!analysisText,
              textLength: analysisText?.length || 0,
              textPreview: analysisText?.substring(0, 100) + '...',
              textEnd: analysisText?.substring(analysisText.length - 50) || '...',
              responsePurpose: message.response.metadata.response_purpose
            });
            
            this.emit('analysis_response_done', {
              response: message.response,
              response_id: message.response_id,
              analysisText: analysisText
            });
          }
          // Check if this is a welcome message response
          else if (message.response && message.response.metadata && 
                   message.response.metadata.response_purpose === 'welcome_message') {
            console.log('🎉 [BROWSER & TERMINAL] Welcome message response received:', message.response);
            this.emit('welcome_response_done', {
              response: message.response,
              response_id: message.response_id
            });
          }
          // Check if this is a concluding message response
          else if (message.response && message.response.metadata && 
                   message.response.metadata.response_purpose === 'concluding_message') {
            console.log('🎯 [BROWSER & TERMINAL] Concluding message response received:', message.response);
            this.emit('concluding_response_done', {
              response: message.response,
              response_id: message.response_id
            });
          }
          break;

        case 'response.output_item.delta':
          // Handle text deltas for analysis
          if (message.delta && message.delta.type === 'text') {
            this.emit('analysis_text_delta', {
              delta: message.delta,
              response_id: message.response_id
            });
          }
          break;

        case 'conversation.item.input_audio_transcription.completed':
          // Handle user audio transcription completion
          console.log('📝 [BROWSER & TERMINAL] User audio transcription completed:', message);
          if (message.transcript) {
            this.emit('conversation_item_input_audio_transcription_completed', {
              transcript: message.transcript,
              timestamp: new Date().toISOString(),
              event_id: message.event_id,
              item_id: message.item_id,
              content_index: message.content_index,
              usage: message.usage
            });
          }
          break;

        case 'response.output_audio_transcript.done':
          // Handle AI audio transcription completion
          console.log('📝 [BROWSER & TERMINAL] AI audio transcription completed:', {
            transcript: message.transcript?.substring(0, 100) + '...',
            response_id: message.response_id,
            transcriptLength: message.transcript?.length
          });
          
          // Emit the event for other listeners
          if (message.transcript) {
            this.emit('response_output_audio_transcript_done', {
              transcript: message.transcript,
              timestamp: new Date().toISOString(),
              event_id: message.event_id,
              response_id: message.response_id,
              item_id: message.item_id
            });
            
            // Convert transcript to audio using OpenAI TTS and upload to Cloudinary
            console.log('🎵 [WEBRTC] Converting transcript from response.output_audio_transcript.done to audio:', {
              responseId: message.response_id,
              transcript: message.transcript.substring(0, 100) + '...',
              transcriptLength: message.transcript.length
            });
            
            this.convertTranscriptToAudio(message.transcript, message.response_id)
              .then((cloudinaryUrl) => {
                if (cloudinaryUrl) {
                  console.log('✅ [WEBRTC] Transcript converted to audio and uploaded to Cloudinary:', {
                    url: cloudinaryUrl,
                    responseId: message.response_id,
                    totalStoredUrls: this.cloudinaryUrls.length
                  });
                }
              })
              .catch((error) => {
                console.error('❌ [WEBRTC] Failed to convert transcript to audio:', error);
              });
          }
          break;

        case 'output_audio_buffer.started':
          // Handle audio buffer streaming start
          console.log('🎵 [BROWSER & TERMINAL] Audio buffer streaming started:', message);
          this.emit('output_audio_buffer_started', {
            event_id: message.event_id,
            response_id: message.response_id,
            timestamp: new Date().toISOString()
          });
          break;

        case 'response.content_part.added':
          // Handle content part addition during response generation
          console.log('📄 [BROWSER & TERMINAL] Response content part added:', message);
          this.emit('response_content_part_added', {
            event_id: message.event_id,
            response_id: message.response_id,
            item_id: message.item_id,
            output_index: message.output_index,
            content_index: message.content_index,
            part: message.part,
            timestamp: new Date().toISOString()
          });
          break;

        case 'response.error':
          console.error('❌ [BROWSER & TERMINAL] WebRTC Response error received:', message.error);
          console.error('❌ [BROWSER & TERMINAL] This could cause immediate analysis failure');
          this.emit('error', {
            error: {
              message: message.error?.message || 'Response error occurred',
              code: message.error?.code || 'RESPONSE_ERROR',
              details: message.error
            }
          });
          break;

        case 'response.response_objects':
          console.error('❌ [BROWSER & TERMINAL] WebRTC response_objects error received:', message);
          console.error('❌ [BROWSER & TERMINAL] This indicates a connection or protocol error');
          this.emit('error', {
            error: {
              message: 'WebRTC response_objects connection error',
              code: 'RESPONSE_OBJECTS_ERROR',
              details: message
            }
          });
          break;

        case 'response.invalid_request_error':
          console.error('❌ [BROWSER & TERMINAL] WebRTC invalid request error received:', message);
          console.error('❌ [BROWSER & TERMINAL] This indicates an invalid parameter or request format');
          this.emit('error', {
            error: {
              message: message.message || 'WebRTC invalid request error',
              code: 'INVALID_REQUEST_ERROR',
              details: message
            }
          });
          break;

        case 'error':
          console.error('❌ [BROWSER & TERMINAL] WebRTC general error received:', message.error);
          console.error('❌ [BROWSER & TERMINAL] This could cause analysis connection failure');
          this.emit('error', {
            error: {
              message: message.error?.message || 'WebRTC error occurred',
              code: message.error?.code || 'WEBRTC_ERROR',
              details: message.error
            }
          });
          break;

        default:
          console.log('🔍 [BROWSER & TERMINAL] Unhandled WebRTC message type:', message.type, message);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      this.emit('error', {
        error: {
          message: 'Failed to process message',
          code: 'MESSAGE_PROCESSING_ERROR',
          details: error
        }
      });
    }
  }

  private handleMessage(message: WebRTCMessage): void {
    const handler = this.messageHandlers.get(message.type);
    if (handler) {
      handler(message);
    }
  }

  sendText(text: string, speaker: 'user' | 'assistant' = 'user'): void {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      console.error('Data channel not open');
      return;
    }

    const message = {
      type: 'conversation.item.create',
      item: {
        type: 'message',
        role: speaker,
        content: [
          {
            type: 'input_text',
            text: text
          }
        ]
      }
    };

    this.dataChannel.send(JSON.stringify(message));
  }

  startResponse(): void {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      console.error('Data channel not open');
      return;
    }

    const message = {
      type: 'response.create',
      response: {
        modalities: ['text', 'audio']
      }
    };

    this.dataChannel.send(JSON.stringify(message));
  }

  // Enable real-time speech-to-speech mode
  enableRealtimeMode(): void {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      console.error('Data channel not open');
      return;
    }

    // Enable real-time audio input with transcription
    const message = {
      type: 'conversation.item.input_audio_buffer.create',
      item: {
        type: 'input_audio_buffer',
        transcription: {
          model: 'whisper-1'
        }
      }
    };

    try {
      this.dataChannel.send(JSON.stringify(message));
      console.log('Real-time speech-to-speech mode enabled with transcription');
    } catch (error) {
      console.error('Error enabling realtime mode:', error);
    }
  }

  // Send audio data for real-time processing
  sendAudioData(audioData: ArrayBuffer): void {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      console.error('Data channel not open');
      return;
    }

    // Convert to base64 for transmission
    const base64Audio = this.arrayBufferToBase64(audioData);
    
    const message = {
      type: 'conversation.item.input_audio_buffer.append',
      item: {
        type: 'input_audio_buffer',
        audio: base64Audio
      }
    };

    this.dataChannel.send(JSON.stringify(message));
  }

  // Commit audio buffer to trigger processing
  commitAudioBuffer(): void {
    if (!this.dataChannel || this.dataChannel.readyState !== 'open') {
      console.error('Data channel not open');
      return;
    }

    const message = {
      type: 'conversation.item.input_audio_buffer.commit',
      item: {
        type: 'input_audio_buffer'
      }
    };

    this.dataChannel.send(JSON.stringify(message));
  }

  // Create welcome message response
  createWelcomeResponse(): void {
    console.log('🎉 [BROWSER & TERMINAL] WebRTC createWelcomeResponse() called');
    console.log('🔍 [BROWSER & TERMINAL] Data channel state check:', {
      hasDataChannel: !!this.dataChannel,
      dataChannelReadyState: this.dataChannel?.readyState || 'undefined',
      isDataChannelOpen: this.dataChannel?.readyState === 'open'
    });
    
    if (!this.dataChannel) {
      const error = new Error('WebRTC data channel does not exist');
      console.error('❌ [BROWSER & TERMINAL] WebRTC Welcome Error:', error.message);
      throw error;
    }
    
    if (this.dataChannel.readyState !== 'open') {
      const error = new Error(`WebRTC data channel is not open. State: ${this.dataChannel.readyState}`);
      console.error('❌ [BROWSER & TERMINAL] WebRTC Welcome Error:', error.message);
      throw error;
    }
    
    console.log('✅ [BROWSER & TERMINAL] Data channel is open, proceeding with welcome message...');

    const message = {
      type: 'response.create',
      response: {
        instructions: `${welcomeMessagePrompt}

SILENCE HANDLING: During the interview, if the candidate is silent for more than 10-15 seconds after asking a question, gently remind them to respond using phrases like:
- "Please take your time to answer the question."
- "I'm listening, please go ahead with your response."
- "Feel free to share your thoughts on this."
- "Would you like to elaborate on that?"
- "Please continue with your answer."

INTERVIEW FLOW CONTROL: Do NOT restart or loop back to the beginning if the candidate says phrases like "start from first", "start over", "begin again", "restart", or similar requests. Instead, politely redirect them to continue from where you are in the interview.`,
        conversation: 'none', // Out-of-band response
        output_modalities: ['audio'], // Use audio only output
        metadata: {
          response_purpose: 'welcome_message',
          message_type: 'interview_introduction'
        }
      }
    };

    try {
      const messageString = JSON.stringify(message);
      console.log('📡 [BROWSER & TERMINAL] Sending welcome message to OpenAI via WebRTC data channel...');
      console.log('📡 [BROWSER & TERMINAL] Message size:', messageString.length, 'characters');
      
      this.dataChannel.send(messageString);
      console.log('✅ [BROWSER & TERMINAL] Welcome message successfully sent via WebRTC data channel');
      console.log('⏱️ [BROWSER & TERMINAL] WebRTC welcome send timestamp:', new Date().toISOString());
      
    } catch (error) {
      console.error('❌ [BROWSER & TERMINAL] Failed to send welcome message via WebRTC:', error);
      throw new Error(`Failed to send welcome message: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Create concluding message response
  createConcludingResponse(): void {
    console.log('🎯 [BROWSER & TERMINAL] WebRTC createConcludingResponse() called');
    console.log('🔍 [BROWSER & TERMINAL] Data channel state check:', {
      hasDataChannel: !!this.dataChannel,
      dataChannelReadyState: this.dataChannel?.readyState || 'undefined',
      isDataChannelOpen: this.dataChannel?.readyState === 'open'
    });
    
    if (!this.dataChannel) {
      const error = new Error('WebRTC data channel does not exist');
      console.error('❌ [BROWSER & TERMINAL] WebRTC Concluding Error:', error.message);
      throw error;
    }
    
    if (this.dataChannel.readyState !== 'open') {
      const error = new Error(`WebRTC data channel is not open. State: ${this.dataChannel.readyState}`);
      console.error('❌ [BROWSER & TERMINAL] WebRTC Concluding Error:', error.message);
      throw error;
    }
    
    console.log('✅ [BROWSER & TERMINAL] Data channel is open, proceeding with concluding message...');

    const message = {
      type: 'response.create',
      response: {
        instructions: `${concludingMessagePrompt}

SILENCE HANDLING: During the interview, if the candidate is silent for more than 10-15 seconds after asking a question, gently remind them to respond using phrases like:
- "Please take your time to answer the question."
- "I'm listening, please go ahead with your response."
- "Feel free to share your thoughts on this."
- "Would you like to elaborate on that?"
- "Please continue with your answer."

INTERVIEW FLOW CONTROL: Do NOT restart or loop back to the beginning if the candidate says phrases like "start from first", "start over", "begin again", "restart", or similar requests. Instead, politely redirect them to continue from where you are in the interview.`,
        conversation: 'none', // Out-of-band response
        output_modalities: ['audio'], // Use audio only output
        metadata: {
          response_purpose: 'concluding_message',
          message_type: 'interview_conclusion'
        }
      }
    };

    try {
      const messageString = JSON.stringify(message);
      console.log('📡 [BROWSER & TERMINAL] Sending concluding message to OpenAI via WebRTC data channel...');
      console.log('📡 [BROWSER & TERMINAL] Message size:', messageString.length, 'characters');
      
      this.dataChannel.send(messageString);
      console.log('✅ [BROWSER & TERMINAL] Concluding message successfully sent via WebRTC data channel');
      console.log('⏱️ [BROWSER & TERMINAL] WebRTC concluding send timestamp:', new Date().toISOString());
      
    } catch (error) {
      console.error('❌ [BROWSER & TERMINAL] Failed to send concluding message via WebRTC:', error);
      throw new Error(`Failed to send concluding message: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Create analysis response with out-of-band conversation
  createAnalysisResponse(): void {
    console.log('🔥 [BROWSER & TERMINAL] WebRTC createAnalysisResponse() called');
    console.log('🔍 [BROWSER & TERMINAL] Data channel state check:', {
      hasDataChannel: !!this.dataChannel,
      dataChannelReadyState: this.dataChannel?.readyState || 'undefined',
      isDataChannelOpen: this.dataChannel?.readyState === 'open'
    });
    
    if (!this.dataChannel) {
      const error = new Error('WebRTC data channel does not exist');
      console.error('❌ [BROWSER & TERMINAL] WebRTC Analysis Error:', error.message);
      throw error;
    }
    
    if (this.dataChannel.readyState !== 'open') {
      const error = new Error(`WebRTC data channel is not open. State: ${this.dataChannel.readyState}`);
      console.error('❌ [BROWSER & TERMINAL] WebRTC Analysis Error:', error.message);
      throw error;
    }
    
    console.log('✅ [BROWSER & TERMINAL] Data channel is open, proceeding with analysis request...');

    // Get role and type from localStorage to contextualize technical analysis
    const interviewRole = localStorage.getItem('role') || 'General Position';
    const interviewType = localStorage.getItem('type') || 'domain';
    
    console.log('📋 [BROWSER & TERMINAL] Interview Context for Analysis:', {
      role: interviewRole,
      type: interviewType,
      isProfileBased: interviewType === 'profile',
      isDomainBased: interviewType === 'domain'
    });

    // Create contextualized prompt with role/domain information
    const contextualizedPrompt = `${webrtcAnalysisPrompt}

INTERVIEW CONTEXT FOR TECHNICAL ANALYSIS:
- Interview Type: ${interviewType === 'profile' ? 'Profile-Based Interview' : 'Domain-Based Interview'}
- Applied Role/Domain: ${interviewRole}
- Technical Analysis Focus: Evaluate the candidate's responses specifically for the ${interviewRole} position/domain
- Consider: How well do the candidate's technical responses align with ${interviewRole} requirements and industry expectations

SILENCE HANDLING INSTRUCTIONS:
During the interview, if the candidate is silent for more than 10-15 seconds after asking a question, gently remind them to respond using phrases like:
- "Please take your time to answer the question."
- "I'm listening, please go ahead with your response."
- "Feel free to share your thoughts on this."
- "Would you like to elaborate on that?"
- "Please continue with your answer."
- "I'm here to listen to your perspective."
- "Take your time to think about this."
- "Please share your understanding of this concept."

INTERVIEW FLOW CONTROL: Do NOT restart or loop back to the beginning if the candidate says phrases like "start from first", "start over", "begin again", "restart", or similar requests. Instead, politely redirect them to continue from where you are in the interview. Use phrases like:
- "Let's continue from where we are in our conversation."
- "We're already well into the interview, so let's proceed with the current topic."
- "I'd prefer to continue with our current discussion rather than restarting."
- "Let's keep moving forward with the interview process."

IMPORTANT: When analyzing technical_analysis, technical_skills, and technical_analysis_section:
1. Focus on ${interviewRole}-specific knowledge and expertise
2. Evaluate practical application relevant to ${interviewRole} role
3. Assess understanding of industry standards specific to ${interviewRole}
4. Use "${interviewRole}" as the applied_role in technical_skills block
5. Make all technical feedback relevant to ${interviewRole} position requirements`;

    const message = {
      type: 'response.create',
      response: {
        instructions: contextualizedPrompt,
        conversation: 'none', // Out-of-band response
        output_modalities: ['text'], // Use text output for JSON response
        metadata: {
          response_purpose: 'interview_analysis',
          analysis_type: 'comprehensive_evaluation',
          interview_role: interviewRole,
          interview_type: interviewType
        }
      }
    };

    try {
      const messageString = JSON.stringify(message);
      console.log('📡 [BROWSER & TERMINAL] Sending analysis request to OpenAI via WebRTC data channel...');
      console.log('📡 [BROWSER & TERMINAL] Message size:', messageString.length, 'characters');
      console.log('📡 [BROWSER & TERMINAL] Message preview:', messageString.substring(0, 150) + '...');
      
      this.dataChannel.send(messageString);
      console.log('✅ [BROWSER & TERMINAL] Analysis request successfully sent via WebRTC data channel');
      console.log('⏱️ [BROWSER & TERMINAL] WebRTC send timestamp:', new Date().toISOString());
      
    } catch (error) {
      console.error('❌ [BROWSER & TERMINAL] Failed to send analysis request via WebRTC:', error);
      throw new Error(`Failed to send analysis request: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Load Cloudinary URLs from localStorage
   */
  private loadCloudinaryUrlsFromStorage(): void {
    try {
      const storedUrls = localStorage.getItem('cloudinary_urls');
      if (storedUrls) {
        this.cloudinaryUrls = JSON.parse(storedUrls);
        console.log('📂 [WEBRTC] Loaded Cloudinary URLs from localStorage:', {
          count: this.cloudinaryUrls.length,
          urls: this.cloudinaryUrls
        });
      } else {
        this.cloudinaryUrls = [];
        console.log('📂 [WEBRTC] No existing Cloudinary URLs in localStorage');
      }
    } catch (error) {
      console.error('❌ [WEBRTC] Failed to load Cloudinary URLs from localStorage:', error);
      this.cloudinaryUrls = [];
    }
  }

  /**
   * Save Cloudinary URLs to localStorage
   */
  private saveCloudinaryUrlsToStorage(): void {
    try {
      localStorage.setItem('cloudinary_urls', JSON.stringify(this.cloudinaryUrls));
      console.log('💾 [WEBRTC] Saved Cloudinary URLs to localStorage:', {
        count: this.cloudinaryUrls.length,
        latestUrl: this.cloudinaryUrls[this.cloudinaryUrls.length - 1]
      });
    } catch (error) {
      console.error('❌ [WEBRTC] Failed to save Cloudinary URLs to localStorage:', error);
    }
  }

  /**
   * Add a new Cloudinary URL to the array and localStorage
   */
  private addCloudinaryUrl(url: string, responseId: string): void {
    this.cloudinaryUrls.push(url);
    this.saveCloudinaryUrlsToStorage();
    
    console.log('📎 [WEBRTC] Added new Cloudinary URL:', {
      url,
      responseId,
      totalCount: this.cloudinaryUrls.length,
      allUrls: this.cloudinaryUrls
    });
  }

  /**
   * Get all stored Cloudinary URLs
   */
  public getCloudinaryUrls(): string[] {
    return [...this.cloudinaryUrls]; // Return a copy
  }

  /**
   * Clear all stored Cloudinary URLs
   */
  public clearCloudinaryUrls(): void {
    this.cloudinaryUrls = [];
    localStorage.removeItem('cloudinary_urls');
    console.log('🗑️ [WEBRTC] Cleared all Cloudinary URLs');
  }

  /**
   * Convert transcript text to audio using OpenAI TTS and upload to Cloudinary
   */
  private async convertTranscriptToAudio(transcript: string, responseId: string): Promise<string | null> {
    try {
      console.log('🎵 [WEBRTC] Converting transcript to audio with OpenAI TTS:', {
        transcript: transcript.substring(0, 100) + '...',
        responseId,
        transcriptLength: transcript.length
      });

      // Emit TTS progress start (10% - TTS API request starting)
      this.emit('tts_progress', {
        response_id: responseId,
        progress: 10,
        stage: 'tts',
        message: 'Starting TTS conversion...'
      });

      // Call OpenAI TTS API
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: transcript,
          voice: 'alloy' // Use the same voice as the WebRTC response
        })
      });

      console.log('📨 [WEBRTC] OpenAI TTS response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        contentType: response.headers.get('content-type')
      });

      // Emit TTS progress (33% - TTS generation complete)
      this.emit('tts_progress', {
        response_id: responseId,
        progress: 33,
        stage: 'tts',
        message: 'TTS generation complete'
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [WEBRTC] OpenAI TTS API error:', {
          status: response.status,
          statusText: response.statusText,
          errorText
        });
        throw new Error(`TTS API failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      // Get the audio data as blob
      const audioBlob = await response.blob();
      console.log('🔊 [WEBRTC] TTS audio blob received:', {
        size: audioBlob.size,
        type: audioBlob.type
      });

      // Emit upload progress start (45% - Starting Cloudinary upload)
      this.emit('upload_progress', {
        response_id: responseId,
        progress: 45,
        stage: 'upload',
        message: 'Uploading to Cloudinary...'
      });

      // Upload to Cloudinary via backend
      const formData = new FormData();
      formData.append('audio', audioBlob, `tts_response_${responseId}.mp3`);
      formData.append('interview_id', localStorage.getItem('interview_id') || 'unknown');
      formData.append('response_id', responseId);
      formData.append('transcript', transcript);

      console.log('🌐 [WEBRTC] Uploading TTS audio to Cloudinary...');

      const uploadResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/upload-ai-audio`, {
        method: 'POST',
        body: formData
      });

      console.log('📨 [WEBRTC] Cloudinary upload response received:', {
        status: uploadResponse.status,
        statusText: uploadResponse.statusText,
        ok: uploadResponse.ok
      });

      // Emit upload progress complete (66% - Upload complete)
      this.emit('upload_progress', {
        response_id: responseId,
        progress: 66,
        stage: 'upload',
        message: 'Upload to Cloudinary complete'
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('❌ [WEBRTC] Cloudinary upload error:', {
          status: uploadResponse.status,
          statusText: uploadResponse.statusText,
          errorText
        });
        throw new Error(`Cloudinary upload failed: ${uploadResponse.status} ${uploadResponse.statusText} - ${errorText}`);
      }

      const result = await uploadResponse.json();
      console.log('📊 [WEBRTC] Cloudinary upload result:', result);

      if (result.success) {
        const cloudinaryUrl = result.data.secure_url;
        
        console.log('✅ [WEBRTC] TTS audio uploaded to Cloudinary successfully:', {
          cloudinaryUrl,
          publicId: result.data.public_id,
          fileSize: result.data.bytes,
          duration: result.data.duration,
          responseId,
          transcript: transcript.substring(0, 50) + '...'
        });
        
        // Add URL to array and localStorage
        this.addCloudinaryUrl(cloudinaryUrl, responseId);
        
        // Emit TTS completion with Cloudinary URL
        this.emit('tts_complete', {
          response_id: responseId,
          cloudinary_url: cloudinaryUrl,
          timestamp: new Date().toISOString()
        });
        
        // Emit upload complete with URL (ready for drive by audio)
        this.emit('upload_progress', {
          response_id: responseId,
          progress: 66,
          stage: 'upload',
          message: 'Ready for drive by audio',
          cloudinary_url: cloudinaryUrl
        });
        
        return cloudinaryUrl;
      } else {
        console.error('❌ [WEBRTC] Cloudinary upload returned failure:', result.message);
        throw new Error(`Cloudinary upload failed: ${result.message}`);
      }

    } catch (error) {
      console.error('❌ [WEBRTC] Failed to convert transcript to audio:', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        responseId,
        transcript: transcript.substring(0, 100) + '...'
      });
      return null;
    }
  }

  onMessage(type: string, handler: (message: WebRTCMessage) => void): void {
    // Prevent duplicate handlers
    if (this.messageHandlers.has(type)) {
      console.log(`Handler for ${type} already exists, replacing...`);
    }
    this.messageHandlers.set(type, handler);
  }

  offMessage(type: string): void {
    this.messageHandlers.delete(type);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private emit(type: string, data: any): void {
    const message: WebRTCMessage = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      type: type as any,
      data,
      timestamp: new Date().toISOString()
    };
    this.handleMessage(message);
  }

  disconnect(): void {
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }
    
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
    
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
    
    // Audio element cleanup disabled for silent mode
    // if (this.remoteAudioElement) {
    //   this.remoteAudioElement.remove();
    //   this.remoteAudioElement = null;
    // }
    
    this.messageHandlers.clear();
    this.reconnectAttempts = 0;
    this.isConnecting = false;
    this.hasConnected = false;
    this.tokenRequestInProgress = false;
    this.ephemeralKey = null;
    this.domain = null;
    this.firstQuestion = null;
  }

  getConnectionState(): string {
    return this.pc ? this.pc.connectionState : 'disconnected';
  }

  isConnected(): boolean {
    return this.pc ? this.pc.connectionState === 'connected' : false;
  }

  getAudioElement(): HTMLAudioElement | null {
    return this.remoteAudioElement;
  }

  getFirstQuestion(): string | null {
    return this.firstQuestion;
  }

  getDomain(): string | null {
    return this.domain;
  }

  // Note: Connection refresh is NOT needed for context memory
  // The GPT-4o mini Realtime model maintains context automatically within the WebRTC session
  // Only disconnect/reconnect if there's a connection error, not for normal conversation flow
}

// Utility function to get analysis results from localStorage
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAnalysisResults(interviewId: string): any | null {
  try {
    const analysisKey = `interview_analysis_${interviewId}`;
    const storedAnalysis = localStorage.getItem(analysisKey);
    return storedAnalysis ? JSON.parse(storedAnalysis) : null;
  } catch (error) {
    console.error('Error retrieving analysis results:', error);
    return null;
  }
}

// Utility function to save analysis results to localStorage
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function saveAnalysisResults(interviewId: string, analysisData: any): void {
  try {
    const analysisKey = `interview_analysis_${interviewId}`;
    localStorage.setItem(analysisKey, JSON.stringify({
      ...analysisData,
      timestamp: new Date().toISOString(),
      interviewId
    }));
  } catch (error) {
    console.error('Error saving analysis results:', error);
  }
}

// Singleton pattern to prevent multiple instances
let webrtcServiceInstance: WebRTCService | null = null;

// Factory function to create WebRTC service
export function createWebRTCService(): WebRTCService {
  if (!webrtcServiceInstance) {
    webrtcServiceInstance = new WebRTCService();
  }
  return webrtcServiceInstance;
}

// Function to get existing instance or create new one
export function getWebRTCService(): WebRTCService | null {
  return webrtcServiceInstance;
}

// Function to reset the singleton (for testing or cleanup)
export function resetWebRTCService(): void {
  if (webrtcServiceInstance) {
    webrtcServiceInstance.disconnect();
    webrtcServiceInstance = null;
  }
}
