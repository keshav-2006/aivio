/**
 * ZegoCloud Service Fallback
 * Provides a mock implementation when ZegoCloud RTC is not available
 */

import { DigitalHuman, Timbre, StreamTask, ZegoResponse } from './zegoService';

export class ZegoCloudServiceFallback {
  private appId: number;
  private serverSecret: string;
  private baseUrl = 'https://aigc-digitalhuman-api.zegotech.cn';

  constructor(appId: number, serverSecret: string) {
    this.appId = appId;
    this.serverSecret = serverSecret;
  }

  /**
   * Generate signature for ZegoCloud API requests
   */
  private generateSignature(appId: number, signatureNonce: string, serverSecret: string, timestamp: number): string {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const crypto = require('crypto');
    const hash = crypto.createHash('md5');
    const str = appId + signatureNonce + serverSecret + timestamp;
    hash.update(str);
    return hash.digest('hex');
  }

  /**
   * Generate common request parameters
   */
  private getCommonParams(): { AppId: number; Signature: string; SignatureNonce: string; SignatureVersion: string; Timestamp: number } {
    const signatureNonce = this.generateRandomString(16);
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = this.generateSignature(this.appId, signatureNonce, this.serverSecret, timestamp);

    return {
      AppId: this.appId,
      Signature: signature,
      SignatureNonce: signatureNonce,
      SignatureVersion: '2.0',
      Timestamp: timestamp
    };
  }

  /**
   * Generate random string for signature nonce
   */
  private generateRandomString(length: number): string {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Make API request to ZegoCloud
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async makeRequest<T>(action: string, params: Record<string, any> = {}): Promise<ZegoResponse<T>> {
    const commonParams = this.getCommonParams();
    const allParams = { ...commonParams, Action: action, ...params };

    const queryString = new URLSearchParams(
      Object.entries(allParams).reduce((acc, [key, value]) => {
        acc[key] = String(value);
        return acc;
      }, {} as Record<string, string>)
    ).toString();

    const url = `${this.baseUrl}?${queryString}`;

    console.log('🌐 [ZEGO-FALLBACK] Making API request:', {
      action,
      url: url.substring(0, 100) + '...',
      timestamp: new Date().toISOString()
    });

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: ZegoResponse<T> = await response.json();
      
      console.log('✅ [ZEGO-FALLBACK] API response received:', {
        action,
        code: data.Code,
        message: data.Message,
        hasData: !!data.Data
      });

      return data;
    } catch (error) {
      console.error('❌ [ZEGO-FALLBACK] API request failed:', {
        action,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Query Digital Human List
   */
  async getDigitalHumanList(): Promise<DigitalHuman[]> {
    console.log('🤖 [ZEGO-FALLBACK] Fetching digital human list...');
    
    const response = await this.makeRequest<{ digital_humans: DigitalHuman[] }>('GetDigitalHumanList');
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human list: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Digital human list retrieved:', {
      count: response.Data.digital_humans?.length || 0
    });

    return response.Data.digital_humans || [];
  }

  /**
   * Query Digital Human Details
   */
  async getDigitalHumanInfo(digitalHumanId: string): Promise<DigitalHuman> {
    console.log('🤖 [ZEGO-FALLBACK] Fetching digital human info:', { digitalHumanId });
    
    const response = await this.makeRequest<{ digital_human: DigitalHuman }>('GetDigitalHumanInfo', {
      DigitalHumanId: digitalHumanId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get digital human info: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Digital human info retrieved:', {
      digitalHumanId,
      name: response.Data.digital_human?.digital_human_name
    });

    return response.Data.digital_human;
  }

  /**
   * Query Timbre List
   */
  async getTimbreList(): Promise<Timbre[]> {
    console.log('🎵 [ZEGO-FALLBACK] Fetching timbre list...');
    
    const response = await this.makeRequest<{ timbres: Timbre[] }>('GetTimbreList');
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get timbre list: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Timbre list retrieved:', {
      count: response.Data.timbres?.length || 0
    });

    return response.Data.timbres || [];
  }

  /**
   * Create Digital Human Video Stream Task
   */
  async createDigitalHumanStreamTask(digitalHumanId: string, timbreId?: string): Promise<StreamTask> {
    console.log('🎬 [ZEGO-FALLBACK] Creating digital human stream task:', { digitalHumanId, timbreId });
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const params: Record<string, any> = {
      DigitalHumanId: digitalHumanId
    };

    if (timbreId) {
      params.TimbreId = timbreId;
    }

    const response = await this.makeRequest<{ stream_task: StreamTask }>('CreateDigitalHumanStreamTask', params);
    
    if (response.Code !== 0) {
      throw new Error(`Failed to create stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Digital human stream task created:', {
      taskId: response.Data.stream_task?.task_id,
      streamUrl: response.Data.stream_task?.stream_url
    });

    return response.Data.stream_task;
  }

  /**
   * Get Digital Human Video Stream Task Status
   */
  async getDigitalHumanStreamTaskStatus(taskId: string): Promise<StreamTask> {
    console.log('📊 [ZEGO-FALLBACK] Getting stream task status:', { taskId });
    
    const response = await this.makeRequest<{
      RoomId: string;
      StreamId: string;
      Status: number;
      CreateTime: number;
      FailReason?: string;
    }>('GetDigitalHumanStreamTaskStatus', {
      TaskId: taskId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to get stream task status: ${response.Message}`);
    }

    // Map status numbers to descriptive text
    const statusMap: { [key: number]: string } = {
      1: 'initializing',
      2: 'initialization_failed',
      3: 'publishing',
      4: 'stopping',
      5: 'stopped'
    };

    const statusText = statusMap[response.Data.Status] || 'unknown';

    const streamTask: StreamTask = {
      task_id: taskId,
      status: response.Data.Status,
      status_text: statusText,
      room_id: response.Data.RoomId,
      stream_id: response.Data.StreamId,
      create_time: response.Data.CreateTime,
      fail_reason: response.Data.FailReason
    };

    console.log('✅ [ZEGO-FALLBACK] Stream task status retrieved:', {
      taskId,
      status: response.Data.Status,
      statusText,
      roomId: response.Data.RoomId,
      streamId: response.Data.StreamId,
      createTime: response.Data.CreateTime,
      failReason: response.Data.FailReason
    });

    return streamTask;
  }

  /**
   * Drive Digital Human By RTC Audio Stream
   */
  async driveDigitalHumanByRTCStream(taskId: string, roomId: string, streamId: string): Promise<{ drive_id: string }> {
    console.log('🎤 [ZEGO-FALLBACK] Driving digital human by RTC stream:', { taskId, roomId, streamId });
    
    const response = await this.makeRequest<{ DriveId: string }>('DriveByRTCStream', {
      TaskId: taskId,
      RTCConfig: {
        RoomId: roomId,
        StreamId: streamId
      }
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to drive digital human: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Digital human driven by RTC stream:', {
      taskId,
      roomId,
      streamId,
      driveId: response.Data.DriveId
    });

    return {
      drive_id: response.Data.DriveId
    };
  }

  /**
   * Stop Digital Human Stream Task
   */
  async stopDigitalHumanStreamTask(taskId: string): Promise<{ success: boolean; message: string }> {
    console.log('🛑 [ZEGO-FALLBACK] Stopping digital human stream task:', { taskId });
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await this.makeRequest<Record<string, any>>('StopDigitalHumanStreamTask', {
      TaskId: taskId
    });
    
    if (response.Code !== 0) {
      throw new Error(`Failed to stop stream task: ${response.Message}`);
    }

    console.log('✅ [ZEGO-FALLBACK] Digital human stream task stopped:', {
      taskId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      requestId: (response as any).RequestId
    });

    return {
      success: true,
      message: 'Stream task stopped successfully'
    };
  }

  /**
   * Initialize Zego RTC Engine (Fallback - Mock)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async initializeZegoEngine(): Promise<any> {
    console.log('🚀 [ZEGO-FALLBACK] Initializing Zego RTC Engine (Fallback Mode)...');
    
    // Return a mock engine object
    const mockEngine = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type, @typescript-eslint/no-unused-vars
      on: (event: string, _callback: (...args: any[]) => void) => {
        console.log(`🎭 [ZEGO-FALLBACK] Mock event listener registered: ${event}`);
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      loginRoom: async (roomId: string, token: string, user: any) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock loginRoom called:', { roomId, user });
        return true;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      createStream: async (config: any) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock createStream called:', config);
        return new MediaStream();
      },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      startPublishingStream: (_streamId: string, _stream: MediaStream) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock startPublishingStream called:', { streamId: _streamId });
        return true;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      startPlayingStream: async (streamId: string, config: any) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock startPlayingStream called:', { streamId, config });
        return new MediaStream();
      },
      stopPublishingStream: (streamId: string) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock stopPublishingStream called:', { streamId });
        return true;
      },
      stopPlayingStream: (streamId: string) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock stopPlayingStream called:', { streamId });
        return true;
      },
      logoutRoom: (roomId: string) => {
        console.log('🎭 [ZEGO-FALLBACK] Mock logoutRoom called:', { roomId });
        return true;
      },
      destroyEngine: () => {
        console.log('🎭 [ZEGO-FALLBACK] Mock destroyEngine called');
      }
    };

    console.log('✅ [ZEGO-FALLBACK] Mock Zego RTC Engine initialized successfully');
    return mockEngine;
  }

  /**
   * Join room for RTC communication (Fallback - Mock)
   */
  async joinRoom(roomId: string, userId: string, userName: string): Promise<boolean> {
    console.log('🚪 [ZEGO-FALLBACK] Mock joining room:', { roomId, userId, userName });
    return true;
  }

  /**
   * Start publishing audio stream (Fallback - Mock)
   */
  async startPublishingAudio(streamId: string): Promise<boolean> {
    console.log('🎤 [ZEGO-FALLBACK] Mock starting audio publishing:', { streamId });
    return true;
  }

  /**
   * Start playing video stream (Fallback - Mock)
   */
  async startPlayingVideo(streamId: string, videoElement: HTMLVideoElement): Promise<boolean> {
    console.log('📺 [ZEGO-FALLBACK] Mock starting video playing:', { streamId });
    
    // Create a mock video stream for testing
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Draw a simple test pattern
        ctx.fillStyle = '#4F46E5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('ZegoCloud Digital Human', canvas.width / 2, canvas.height / 2);
        ctx.fillText('(Fallback Mode)', canvas.width / 2, canvas.height / 2 + 30);
      }
      
      const stream = canvas.captureStream(30);
      videoElement.srcObject = stream;
      
      console.log('✅ [ZEGO-FALLBACK] Mock video stream created');
      return true;
    } catch (error) {
      console.error('❌ [ZEGO-FALLBACK] Failed to create mock video stream:', error);
      return false;
    }
  }

  /**
   * Stop publishing stream (Fallback - Mock)
   */
  async stopPublishingStream(streamId: string): Promise<boolean> {
    console.log('🛑 [ZEGO-FALLBACK] Mock stopping stream publishing:', { streamId });
    return true;
  }

  /**
   * Stop playing stream (Fallback - Mock)
   */
  async stopPlayingStream(streamId: string): Promise<boolean> {
    console.log('🛑 [ZEGO-FALLBACK] Mock stopping stream playing:', { streamId });
    return true;
  }

  /**
   * Leave room (Fallback - Mock)
   */
  async leaveRoom(roomId: string): Promise<boolean> {
    console.log('🚪 [ZEGO-FALLBACK] Mock leaving room:', { roomId });
    return true;
  }

  /**
   * Destroy Zego Engine (Fallback - Mock)
   */
  destroy(): void {
    console.log('🗑️ [ZEGO-FALLBACK] Mock destroying Zego Engine...');
    console.log('✅ [ZEGO-FALLBACK] Mock Zego Engine destroyed');
  }
}

export default ZegoCloudServiceFallback;
