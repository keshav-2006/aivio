"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Users, Settings } from "lucide-react";
import ZegoCloudService from '@/lib/zegoService';

interface ZegoVideoCallProps {
  appId?: number;
  serverSecret?: string;
}

interface SystemRequirements {
  webRTC: boolean;
  customCapture: boolean;
  camera: boolean;
  microphone: boolean;
  videoCodec: {
    H264: boolean;
    H265: boolean;
    VP8: boolean;
    VP9: boolean;
  };
  screenSharing: boolean;
  errInfo: Record<string, any>;
}

const ZegoVideoCall: React.FC<ZegoVideoCallProps> = ({ 
  appId = parseInt(process.env.NEXT_PUBLIC_ZEGO_APP_ID || '0'),
  serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET || ''
}) => {
  // Refs for video elements - MATCHES DOCUMENTATION UI
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  
  // ZegoCloud service
  const [zegoService, setZegoService] = useState<ZegoCloudService | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // UI State
  const [roomId, setRoomId] = useState('test_room_' + Date.now());
  const [userId, setUserId] = useState('user_' + Date.now());
  const [userName, setUserName] = useState('Test User');
  const [isConnected, setIsConnected] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState<any[]>([]);
  const [activeStreams, setActiveStreams] = useState<any[]>([]);
  
  // Media state 
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [videoQuality, setVideoQuality] = useState<1 | 2 | 3 | 4>(2); // Default to quality 2
  
  // System info
  const [systemRequirements, setSystemRequirements] = useState<SystemRequirements | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('disconnected');
  const [publishQuality, setPublishQuality] = useState<any>(null);
  const [playQuality, setPlayQuality] = useState<any>(null);

    // Setup Event Listeners - FROM DOCUMENTATION
  const setupEventListeners = useCallback((service: ZegoCloudService) => {
    console.log('🎧 [ZEGO-UI] Setting up event listeners...');

    // Room state events - FROM DOCUMENTATION
    service.on('roomReady', (data: any) => {
      console.log('✅ [ZEGO-UI] Room ready:', data);
      setIsConnected(true);
      setConnectionStatus('connected');
    });

    service.on('roomError', (data: any) => {
      console.error('❌ [ZEGO-UI] Room error:', data);
      setConnectionStatus('error');
    });

    service.on('roomLogout', (data: any) => {
      console.log('📤 [ZEGO-UI] Logged out of room:', data);
      setIsConnected(false);
      setConnectionStatus('disconnected');
      setConnectedUsers([]);
      setActiveStreams([]);
    });

    // User events - FROM DOCUMENTATION
    service.on('userJoined', (data: any) => {
      console.log('👥 [ZEGO-UI] Users joined:', data.userList);
      setConnectedUsers(prev => [...prev, ...data.userList]);
    });

    service.on('userLeft', (data: any) => {
      console.log('👋 [ZEGO-UI] Users left:', data.userList);
      setConnectedUsers(prev => 
        prev.filter(user => !data.userList.some((leftUser: any) => leftUser.userID === user.userID))
      );
    });

    // Stream events - FROM DOCUMENTATION (KEY MISSING FUNCTIONALITY)
    service.on('streamAdded', (data: any) => {
      console.log('🎬 [ZEGO-UI] New stream added:', data);
      setActiveStreams(prev => [...prev, data]);
      
      // Auto-play remote stream - FROM DOCUMENTATION
      if (remoteVideoRef.current) {
        data.remoteView.play('remote-video');
      }
    });

    service.on('streamRemoved', (data: any) => {
      console.log('📤 [ZEGO-UI] Stream removed:', data);
      setActiveStreams(prev => 
        prev.filter(stream => stream.streamID !== data.streamID)
      );
    });

    // Publishing events - FROM DOCUMENTATION
    service.on('publishSuccess', (data: any) => {
      console.log('📤 [ZEGO-UI] Publish successful:', data);
      setIsPublishing(true);
    });

    service.on('publishError', (data: any) => {
      console.error('❌ [ZEGO-UI] Publish error:', data);
      setIsPublishing(false);
    });

    // Quality events - FROM DOCUMENTATION
    service.on('publishQuality', (data: any) => {
      setPublishQuality(data.stats);
    });

    service.on('playQuality', (data: any) => {
      setPlayQuality(data.stats);
    });

  }, []);

  // Initialize ZegoCloud Service - FROM DOCUMENTATION
  useEffect(() => {
    const initializeZego = async () => {
      if (!appId || !serverSecret) {
        console.error('❌ [ZEGO-UI] Missing AppID or ServerSecret');
        return;
      }

      try {
        console.log('🚀 [ZEGO-UI] Initializing ZegoCloud service...');
        
        // Create ZegoCloud service instance - FROM DOCUMENTATION
        const service = new ZegoCloudService(appId, serverSecret);
        
        // Initialize the engine - FROM DOCUMENTATION  
        await service.initializeZegoEngine();
        setZegoService(service);
        setIsInitialized(true);
        
        // Set up event listeners - FROM DOCUMENTATION
        setupEventListeners(service);
        
        // Check system requirements - FROM DOCUMENTATION
        await checkSystemCompatibility(service);
        
        console.log('✅ [ZEGO-UI] ZegoCloud service initialized successfully');
        
      } catch (error) {
        console.error('❌ [ZEGO-UI] Failed to initialize ZegoCloud:', error);
      }
    };

    initializeZego();
  }, [appId, serverSecret, setupEventListeners]);



  // Check System Requirements - FROM DOCUMENTATION
  const checkSystemCompatibility = async (service: ZegoCloudService) => {
    try {
      console.log('🔍 [ZEGO-UI] Checking system requirements...');
      const requirements = await service.checkSystemRequirements();
      setSystemRequirements(requirements);
      
      if (!requirements.webRTC) {
        console.error('❌ [ZEGO-UI] WebRTC not supported in this browser');
      }
      
      console.log('✅ [ZEGO-UI] System requirements:', requirements);
    } catch (error) {
      console.error('❌ [ZEGO-UI] Failed to check system requirements:', error);
    }
  };

  // Join Room - FROM DOCUMENTATION
  const joinRoom = async () => {
    if (!zegoService || !roomId || !userId) return;

    try {
      console.log('🚪 [ZEGO-UI] Joining room...', { roomId, userId, userName });
      setConnectionStatus('connecting');
      
      // Join room - FROM DOCUMENTATION
      const success = await zegoService.joinRoom(roomId, userId, userName);
      
      if (success) {
        console.log('✅ [ZEGO-UI] Successfully joined room');
        setIsConnected(true);
        setConnectionStatus('connected');
      } else {
        throw new Error('Failed to join room');
      }
      
    } catch (error) {
      console.error('❌ [ZEGO-UI] Failed to join room:', error);
      setConnectionStatus('error');
    }
  };

  // Leave Room - FROM DOCUMENTATION
  const leaveRoom = async () => {
    if (!zegoService || !roomId) return;

    try {
      console.log('🚪 [ZEGO-UI] Leaving room...');
      
      // Stop publishing first
      if (isPublishing) {
        await stopPublishing();
      }
      
      // Leave room
      await zegoService.leaveRoom(roomId);
      
      setIsConnected(false);
      setConnectionStatus('disconnected');
      setConnectedUsers([]);
      setActiveStreams([]);
      
    } catch (error) {
      console.error('❌ [ZEGO-UI] Failed to leave room:', error);
    }
  };

  // Start Publishing - FROM DOCUMENTATION
  const startPublishing = async () => {
    if (!zegoService || !isConnected) return;

    try {
      console.log('🎥 [ZEGO-UI] Starting to publish stream...');
      
      // Create local stream using selected quality preset - FROM DOCUMENTATION
      const qualityConfig = zegoService.getVideoQualityPreset(videoQuality);
      
      // Modify for current audio/video settings
      const streamConfig = {
        ...qualityConfig,
        camera: {
          ...qualityConfig.camera,
          audio: isAudioEnabled,
          video: isVideoEnabled ? qualityConfig.camera.video : false
        }
      };
      
      const stream = await zegoService.createZegoStream(streamConfig);
      
      setLocalStream(stream);
      
      // Preview local stream - FROM DOCUMENTATION
      if (localVideoRef.current && stream) {
        (stream as any).playVideo(localVideoRef.current, { enableAutoplayDialog: true });
      }
      
      // Start publishing - FROM DOCUMENTATION
      const streamId = `stream_${userId}_${Date.now()}`;
      await zegoService.startPublishingStream(streamId, stream);
      
      setIsPublishing(true);
      console.log('✅ [ZEGO-UI] Started publishing stream:', streamId);
      
    } catch (error) {
      console.error('❌ [ZEGO-UI] Failed to start publishing:', error);
    }
  };

  // Stop Publishing - FROM DOCUMENTATION
  const stopPublishing = async () => {
    if (!zegoService || !localStream) return;

    try {
      console.log('🛑 [ZEGO-UI] Stopping stream publishing...');
      
      // Stop publishing stream
      const streamId = `stream_${userId}_${Date.now()}`;
      await zegoService.stopPublishingStream(streamId);
      
      // Destroy local stream - FROM DOCUMENTATION
      zegoService.destroyStream(localStream);
      
      // Clear local video preview
      if (localVideoRef.current) {
        const videoElement = localVideoRef.current.querySelector('video');
        if (videoElement) {
          videoElement.srcObject = null;
        }
      }
      
      setLocalStream(null);
      setIsPublishing(false);
      
    } catch (error) {
      console.error('❌ [ZEGO-UI] Failed to stop publishing:', error);
    }
  };

  // Toggle Video - FROM DOCUMENTATION
  const toggleVideo = () => {
    if (!localStream) return;
    
    const videoTracks = localStream.getVideoTracks();
    videoTracks.forEach(track => {
      track.enabled = !track.enabled;
    });
    setIsVideoEnabled(!isVideoEnabled);
  };

  // Toggle Audio - FROM DOCUMENTATION
  const toggleAudio = () => {
    if (!localStream) return;
    
    const audioTracks = localStream.getAudioTracks();
    audioTracks.forEach(track => {
      track.enabled = !track.enabled;
    });
    setIsAudioEnabled(!isAudioEnabled);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">
            🎥 Zego RTC Video Call
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Connection Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Connection Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="roomId">Room ID</Label>
              <Input
                id="roomId"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="Enter room ID"
                disabled={isConnected}
              />
            </div>
            <div>
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter user ID"
                disabled={isConnected}
              />
            </div>
            <div>
              <Label htmlFor="userName">User Name</Label>
              <Input
                id="userName"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter user name"
                disabled={isConnected}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant={isConnected ? "default" : "secondary"}>
              Status: {connectionStatus}
            </Badge>
            <Badge variant={isInitialized ? "default" : "outline"}>
              Engine: {isInitialized ? "Ready" : "Initializing..."}
            </Badge>
          </div>

          <div className="flex gap-2">
            {!isConnected ? (
              <Button onClick={joinRoom} disabled={!isInitialized} className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Join Room
              </Button>
            ) : (
              <Button onClick={leaveRoom} variant="destructive" className="flex items-center gap-2">
                <PhoneOff className="w-4 h-4" />
                Leave Room
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Video Controls */}
      {isConnected && (
        <Card>
          <CardHeader>
            <CardTitle>Media Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <Label htmlFor="videoQuality">Video Quality</Label>
              <Select value={videoQuality.toString()} onValueChange={(value) => setVideoQuality(parseInt(value) as 1 | 2 | 3 | 4)} disabled={isPublishing}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select video quality" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Quality 1 - 320×240, 15fps, 300kbps</SelectItem>
                  <SelectItem value="2">Quality 2 - 640×480, 15fps, 800kbps (Recommended)</SelectItem>
                  <SelectItem value="3">Quality 3 - 1280×720, 20fps, 1500kbps</SelectItem>
                  <SelectItem value="4">Quality 4 - Custom (640×480, 15fps)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 mb-4">
              {!isPublishing ? (
                <Button onClick={startPublishing} className="flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Start Publishing
                </Button>
              ) : (
                <Button onClick={stopPublishing} variant="destructive" className="flex items-center gap-2">
                  <VideoOff className="w-4 h-4" />
                  Stop Publishing
                </Button>
              )}
              
              {isPublishing && (
                <>
                  <Button 
                    onClick={toggleVideo} 
                    variant={isVideoEnabled ? "default" : "secondary"}
                    className="flex items-center gap-2"
                  >
                    {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    {isVideoEnabled ? "Video On" : "Video Off"}
                  </Button>
                  
                  <Button 
                    onClick={toggleAudio} 
                    variant={isAudioEnabled ? "default" : "secondary"}
                    className="flex items-center gap-2"
                  >
                    {isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    {isAudioEnabled ? "Audio On" : "Audio Off"}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Displays - MATCHES DOCUMENTATION UI EXACTLY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Local Video - FROM DOCUMENTATION */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Local video</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              id="local-video"
              ref={localVideoRef}
              className="w-full h-64 bg-gray-100 border border-gray-300 rounded flex items-center justify-center"
            >
              {!isPublishing && (
                <div className="text-gray-500 text-center">
                  <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Local video preview</p>
                  <p className="text-sm">Start publishing to see your video</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Remote Video - FROM DOCUMENTATION */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Remote video</CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              id="remote-video"
              ref={remoteVideoRef}
              className="w-full h-64 bg-gray-100 border border-gray-300 rounded flex items-center justify-center"
            >
              {activeStreams.length === 0 && (
                <div className="text-gray-500 text-center">
                  <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Remote video</p>
                  <p className="text-sm">Waiting for remote streams...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Connected Users */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Connected Users ({connectedUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {connectedUsers.length === 0 ? (
              <p className="text-gray-500 text-sm">No other users in room</p>
            ) : (
              <div className="space-y-2">
                {connectedUsers.map((user, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">{user.userID}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Streams */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              Active Streams ({activeStreams.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeStreams.length === 0 ? (
              <p className="text-gray-500 text-sm">No active streams</p>
            ) : (
              <div className="space-y-2">
                {activeStreams.map((stream, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">{stream.streamID}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Requirements - FROM DOCUMENTATION */}
        <Card>
          <CardHeader>
            <CardTitle>System Support</CardTitle>
          </CardHeader>
          <CardContent>
            {systemRequirements ? (
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>WebRTC:</span>
                  <Badge variant={systemRequirements.webRTC ? "default" : "destructive"}>
                    {systemRequirements.webRTC ? "✓" : "✗"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Camera:</span>
                  <Badge variant={systemRequirements.camera ? "default" : "destructive"}>
                    {systemRequirements.camera ? "✓" : "✗"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Microphone:</span>
                  <Badge variant={systemRequirements.microphone ? "default" : "destructive"}>
                    {systemRequirements.microphone ? "✓" : "✗"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>H.264:</span>
                  <Badge variant={systemRequirements.videoCodec.H264 ? "default" : "destructive"}>
                    {systemRequirements.videoCodec.H264 ? "✓" : "✗"}
                  </Badge>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Checking compatibility...</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quality Information - FROM DOCUMENTATION */}
      {(publishQuality || playQuality) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publishQuality && (
            <Card>
              <CardHeader>
                <CardTitle>Publish Quality</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Resolution:</span>
                  <span>{publishQuality.videoSendWidth}×{publishQuality.videoSendHeight}</span>
                </div>
                <div className="flex justify-between">
                  <span>FPS:</span>
                  <span>{publishQuality.videoSendFPS}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bitrate:</span>
                  <span>{publishQuality.videoSendKBPS} kbps</span>
                </div>
                <div className="flex justify-between">
                  <span>RTT:</span>
                  <span>{publishQuality.rtt} ms</span>
                </div>
              </CardContent>
            </Card>
          )}

          {playQuality && (
            <Card>
              <CardHeader>
                <CardTitle>Play Quality</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Resolution:</span>
                  <span>{playQuality.videoRecvWidth}×{playQuality.videoRecvHeight}</span>
                </div>
                <div className="flex justify-between">
                  <span>FPS:</span>
                  <span>{playQuality.videoRecvFPS}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bitrate:</span>
                  <span>{playQuality.videoRecvKBPS} kbps</span>
                </div>
                <div className="flex justify-between">
                  <span>RTT:</span>
                  <span>{playQuality.rtt} ms</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default ZegoVideoCall;
