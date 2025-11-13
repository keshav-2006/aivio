'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  Square,
  Settings,
  User,
  Bot,
  Camera,
  CameraOff
} from 'lucide-react';
import ZegoCloudService, { DigitalHuman, Timbre, StreamTask } from '@/lib/zegoService';
import ZegoSessionManager, { ZegoSession } from '@/lib/zegoSessionManager';
import ZegoSignatureVerification from './ZegoSignatureVerification';
import { WebRTCService, createWebRTCService, getWebRTCService, resetWebRTCService } from '@/lib/webrtcService';
import { setupZegoCleanupHandlers } from '@/lib/zegoCleanup';

interface DualArchitectureInterviewProps {
  domain?: string;
  role?: string;
  interviewId?: string;
  onComplete?: (data: any) => void;
}

interface TranscriptEntry {
  id: string;
  speaker: "user" | "ai";
  text: string;
  timestamp: Date;
  source: "webrtc" | "zego";
}

const DualArchitectureInterview: React.FC<DualArchitectureInterviewProps> = ({
  domain = 'Computer Networks',
  role,
  interviewId = `interview_${Date.now()}`,
  onComplete
}) => {
  // State management
  const [isInitialized, setIsInitialized] = useState(false);
  const [isWebRTCConnected, setIsWebRTCConnected] = useState(false);
  const [isZegoConnected, setIsZegoConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [iAivioVolumeEnabled, setIAivioVolumeEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(30 * 60); // 30 minutes
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ZegoCloud specific state
  const [digitalHumans, setDigitalHumans] = useState<DigitalHuman[]>([]);
  const [selectedDigitalHuman, setSelectedDigitalHuman] = useState<DigitalHuman | null>(null);
  const [timbres, setTimbres] = useState<Timbre[]>([]);
  const [selectedTimbre, setSelectedTimbre] = useState<Timbre | null>(null);
  const [zegoSession, setZegoSession] = useState<ZegoSession | null>(null);
  const [sessionManager, setSessionManager] = useState<ZegoSessionManager | null>(null);

  // WebRTC service state
  const [webrtcService, setWebrtcService] = useState<WebRTCService | null>(null);

  // Initialize session manager only on client side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        setSessionManager(ZegoSessionManager.getInstance());
      } catch (error) {
        console.error('Failed to initialize ZegoSessionManager:', error);
        setError('Failed to initialize Zego session manager');
      }
    }
  }, []);

  // Refs
  const webrtcVideoRef = useRef<HTMLVideoElement>(null);
  const zegoVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const webrtcConnectionRef = useRef<RTCPeerConnection | null>(null);
  const zegoEngineRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Create interview session (called once when interview starts)
  const createInterviewSession = useCallback(async () => {
    if (!selectedDigitalHuman) {
      throw new Error('No digital human selected');
    }

    try {
      console.log('🏠 [DUAL] Creating interview session...');
      
      if (!sessionManager) {
        throw new Error('Session manager not initialized');
      }
      
      const session = await sessionManager.createInterviewSession(
        interviewId,
        selectedDigitalHuman,
        selectedTimbre || undefined
      );
      
      setZegoSession(session);
      console.log('✅ [DUAL] Interview session created successfully');
      
      return session;
    } catch (error) {
      console.error('❌ [DUAL] Failed to create interview session:', error);
      throw error;
    }
  }, [interviewId, selectedDigitalHuman, selectedTimbre, sessionManager]);

  // Load digital humans and timbres
  const loadZegoAssets = useCallback(async () => {
    try {
      console.log('🤖 [DUAL] Loading ZegoCloud assets...');

      // Load digital humans with enhanced parameters
      if (!sessionManager) {
        throw new Error('Session manager not initialized');
      }
      
      const digitalHumansResult = await sessionManager.getDigitalHumans({
        inferenceMode: 1,    // Normal inference
        fetchMode: 1,        // Full fetch (public + private)
        offset: 0,           // Start from beginning
        limit: 20            // Fetch 20 records
      });
      setDigitalHumans(digitalHumansResult.digital_humans);

      // Load public timbres first
      const timbresResult = await sessionManager.getTimbres({
        // No digitalHumanId = fetch public timbres
        offset: 0,           // Start from beginning
        limit: 20            // Fetch 20 records
      });
      setTimbres(timbresResult.timbres);

      // Auto-select first digital human and timbre
      if (digitalHumansResult.digital_humans.length > 0) {
        setSelectedDigitalHuman(digitalHumansResult.digital_humans[0]);
      }
      if (timbresResult.timbres.length > 0) {
        setSelectedTimbre(timbresResult.timbres[0]);
      }

      console.log('✅ [DUAL] ZegoCloud assets loaded:', {
        digitalHumansCount: digitalHumansResult.digital_humans.length,
        timbresCount: timbresResult.timbres.length,
        pagination: {
          digitalHumans: digitalHumansResult.pagination,
          timbres: timbresResult.pagination
        }
      });
    } catch (error) {
      console.error('❌ [DUAL] Failed to load ZegoCloud assets:', error);
      setError('Failed to load digital human assets. Please check your ZegoCloud configuration.');
    }
  }, [sessionManager]);


  // Initialize WebRTC connection (OpenAI)
  const initializeWebRTC = useCallback(async () => {
    try {
      console.log('🌐 [DUAL] Initializing WebRTC connection...');

      // Create or get WebRTC service
      let service = getWebRTCService();
      if (!service) {
        service = createWebRTCService();
        setWebrtcService(service);
      }

      // Set up event handlers
      service.onMessage('system', (message) => {
        console.log('🌐 [DUAL] WebRTC system message:', message);
        if (message.data.status === 'connected') {
          setIsWebRTCConnected(true);
        }
      });

      service.onMessage('response_audio', (message) => {
        console.log('🌐 [DUAL] WebRTC response audio received');
        // Handle audio response if needed
      });

      service.onMessage('response_text', (message) => {
        console.log('🌐 [DUAL] WebRTC response text:', message.data.text);
        // Add to transcripts
        setTranscripts(prev => [...prev, {
          id: `webrtc_${Date.now()}`,
          speaker: 'ai',
          text: message.data.text,
          timestamp: new Date(),
          source: 'webrtc'
        }]);
      });

      service.onMessage('conversation_item', (message) => {
        console.log('🌐 [DUAL] WebRTC conversation item:', message);
        // Handle conversation items if needed
      });

      // Connect to WebRTC service
      await service.connect(domain);

      // Get user media for local video
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isVideoEnabled,
        audio: true
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Set up remote video handling
      service.onMessage('realtime_audio', (message) => {
        // Handle realtime audio if needed
      });

      console.log('✅ [DUAL] WebRTC connection initialized successfully');

    } catch (error) {
      console.error('❌ [DUAL] Failed to initialize WebRTC:', error);
      throw error;
    }
  }, [domain, isVideoEnabled]);

  // Initialize Zego RTC connection using existing session
  const initializeZegoRTC = useCallback(async () => {
    if (!zegoSession) {
      throw new Error('No Zego session available');
    }

    try {
      console.log('🤖 [DUAL] Initializing Zego RTC connection with existing session...');

      // Start publishing user audio (uses existing session)
      if (!sessionManager) {
        throw new Error('Session manager not initialized');
      }
      
      const publishSuccess = await sessionManager.startUserAudio(interviewId);
      if (!publishSuccess) {
        throw new Error('Failed to start publishing audio');
      }

      // Start playing digital human video (uses existing session)
      if (zegoVideoRef.current) {
        const playSuccess = await sessionManager.startDigitalHumanVideo(interviewId, zegoVideoRef.current);
        if (!playSuccess) {
          throw new Error('Failed to start playing video');
        }
      }

      setIsZegoConnected(true);
      console.log('✅ [DUAL] Zego RTC connection initialized successfully with existing session');

    } catch (error) {
      console.error('❌ [DUAL] Failed to initialize Zego RTC:', error);
      throw error;
    }
  }, [zegoSession, sessionManager, interviewId]);

  // Handle AI response through digital human (uses existing session)
  const handleAIResponse = useCallback(async (aiResponseText: string) => {
    if (!zegoSession) {
      console.warn('⚠️ [DUAL] No Zego session available for AI response');
      return;
    }

    try {
      console.log('🤖 [DUAL] Processing AI response through digital human:', {
        responseLength: aiResponseText.length
      });

      // Drive digital human with AI response (uses existing session)
      if (!sessionManager) {
        throw new Error('Session manager not initialized');
      }
      
      const success = await sessionManager.driveDigitalHuman(interviewId, aiResponseText);
      
      if (success) {
        console.log('✅ [DUAL] AI response sent to digital human successfully');
      } else {
        console.error('❌ [DUAL] Failed to send AI response to digital human');
      }

    } catch (error) {
      console.error('❌ [DUAL] Error handling AI response:', error);
    }
  }, [zegoSession, sessionManager, interviewId]);

  // Initialize both connections
  const initialize = useCallback(async () => {
    try {
      setError(null);
      setIsInitialized(false);

      console.log('🚀 [DUAL] Initializing dual architecture interview...');

      // Load ZegoCloud assets first
      await loadZegoAssets();

      // Wait for digital human selection
      if (!selectedDigitalHuman) {
        throw new Error('Please select a digital human first');
      }

      // Create interview session (room created once)
      await createInterviewSession();

      // Initialize both WebRTC and Zego RTC connections
      await Promise.all([
        initializeWebRTC(),
        initializeZegoRTC()
      ]);

      setIsInitialized(true);
      console.log('✅ [DUAL] Dual architecture interview initialized successfully');

    } catch (error) {
      console.error('❌ [DUAL] Initialization failed:', error);
      setError(error instanceof Error ? error.message : 'Initialization failed');
    }
  }, [loadZegoAssets, selectedDigitalHuman, createInterviewSession, initializeWebRTC, initializeZegoRTC]);

  // Start/stop recording
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      console.log('⏹️ [DUAL] Recording stopped');
    } else {
      setIsRecording(true);
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsRecording(false);
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            return duration;
          }
          return prev + 1;
        });
      }, 1000);
      console.log('▶️ [DUAL] Recording started');
    }
  }, [isRecording, duration]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
    console.log(`🔇 [DUAL] Audio ${!isMuted ? 'muted' : 'unmuted'}`);
  }, [isMuted]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    setIsVideoEnabled(!isVideoEnabled);
    console.log(`📹 [DUAL] Video ${!isVideoEnabled ? 'enabled' : 'disabled'}`);
  }, [isVideoEnabled]);

  // Toggle AI volume
  const toggleAiVolume = useCallback(() => {
    setIAivioVolumeEnabled(!iAivioVolumeEnabled);
    console.log(`🔊 [DUAL] AI volume ${!iAivioVolumeEnabled ? 'enabled' : 'disabled'}`);
  }, [iAivioVolumeEnabled]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      // Cleanup WebRTC service
      if (webrtcService) {
        webrtcService.disconnect();
        resetWebRTCService();
      }
      
      // End Zego session (cleanup room and resources)
      if (zegoSession && sessionManager) {
        sessionManager.endInterviewSession(interviewId);
      }
    };
  }, [webrtcService, zegoSession, sessionManager, interviewId]);

  // Setup cleanup handlers for browser tab close/unload
  useEffect(() => {
    console.log('🔧 [ZEGO-CLEANUP] Setting up cleanup handlers for browser tab close...');
    const cleanup = setupZegoCleanupHandlers();
    
    return () => {
      console.log('🧹 [ZEGO-CLEANUP] Removing cleanup handlers...');
      cleanup();
    };
  }, []); // Run once on mount

  // Auto-initialize on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert className="max-w-md">
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>Initializing dual architecture interview...</p>
              <p className="text-sm text-gray-500 mt-2">
                Setting up WebRTC (OpenAI) + Zego RTC (Digital Human)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Dual Architecture Interview</h1>
              <p className="text-gray-600">
                WebRTC (OpenAI) + Zego RTC (Digital Human) - {domain}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant={isWebRTCConnected ? "default" : "secondary"}>
                WebRTC: {isWebRTCConnected ? "Connected" : "Disconnected"}
              </Badge>
              <Badge variant={isZegoConnected ? "default" : "secondary"}>
                Zego: {isZegoConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Timer and Progress */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-2xl font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
              <div className="flex-1 mx-4">
                <Progress value={(currentTime / duration) * 100} className="h-2" />
              </div>
              <div className="text-sm text-gray-500">
                {Math.round((currentTime / duration) * 100)}% Complete
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Video Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Local Video (User) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                You (WebRTC)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-48 object-cover"
                />
                {!isVideoEnabled && (
                  <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                    <CameraOff className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Digital Human Video (Zego) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bot className="w-5 h-5 mr-2" />
                Digital Human (Zego)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={zegoVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-48 object-cover"
                />
                {selectedDigitalHuman && (
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                    {selectedDigitalHuman.digital_human_name}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* WebRTC Video (OpenAI) */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bot className="w-5 h-5 mr-2" />
                AI Response (WebRTC)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={webrtcVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-48 object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                  OpenAI GPT-4o
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-center space-x-4">
              <Button
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "default"}
                size="lg"
                className="flex items-center space-x-2"
              >
                {isRecording ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                <span>{isRecording ? 'Stop' : 'Start'} Interview</span>
              </Button>

              <Button
                onClick={toggleMute}
                variant={isMuted ? "destructive" : "outline"}
                size="lg"
                className="flex items-center space-x-2"
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>{isMuted ? 'Unmute' : 'Mute'}</span>
              </Button>

              <Button
                onClick={toggleVideo}
                variant={!isVideoEnabled ? "destructive" : "outline"}
                size="lg"
                className="flex items-center space-x-2"
              >
                {!isVideoEnabled ? <CameraOff className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                <span>{!isVideoEnabled ? 'Enable' : 'Disable'} Video</span>
              </Button>

              <Button
                onClick={toggleAiVolume}
                variant={!iAivioVolumeEnabled ? "destructive" : "outline"}
                size="lg"
                className="flex items-center space-x-2"
              >
                {!iAivioVolumeEnabled ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                <span>AI Volume</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Signature Verification */}
        <ZegoSignatureVerification />

        {/* Digital Human Selection */}
        {digitalHumans.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Digital Human Selection</span>
                <span className="text-sm text-gray-500">
                  {digitalHumans.length} available
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Dropdown Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Digital Human:
                </label>
                <select
                  value={selectedDigitalHuman?.digital_human_id || ''}
                  onChange={(e) => {
                    const human = digitalHumans.find(h => h.digital_human_id === e.target.value);
                    setSelectedDigitalHuman(human || null);
                  }}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a digital human...</option>
                  {digitalHumans.map((human) => (
                    <option key={human.digital_human_id} value={human.digital_human_id}>
                      {human.digital_human_name} - {human.digital_human_gender} • {human.digital_human_age} • {human.digital_human_style}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected Digital Human Details */}
              {selectedDigitalHuman && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    Selected: {selectedDigitalHuman.digital_human_name}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Gender:</span>
                      <p className="text-gray-600">{selectedDigitalHuman.digital_human_gender}</p>
                    </div>
                    <div>
                      <span className="font-medium">Age:</span>
                      <p className="text-gray-600">{selectedDigitalHuman.digital_human_age}</p>
                    </div>
                    <div>
                      <span className="font-medium">Style:</span>
                      <p className="text-gray-600">{selectedDigitalHuman.digital_human_style}</p>
                    </div>
                    <div>
                      <span className="font-medium">Language:</span>
                      <p className="text-gray-600">{selectedDigitalHuman.digital_human_language}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Grid View (Alternative) */}
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                  View all digital humans in grid format
                </summary>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  {digitalHumans.map((human) => (
                    <div
                      key={human.digital_human_id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedDigitalHuman?.digital_human_id === human.digital_human_id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedDigitalHuman(human)}
                    >
                      <h3 className="font-medium">{human.digital_human_name}</h3>
                      <p className="text-sm text-gray-500">
                        {human.digital_human_gender} • {human.digital_human_age}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {human.digital_human_style} • {human.digital_human_language}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            </CardContent>
          </Card>
        )}

        {/* Transcripts */}
        {transcripts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Interview Transcript</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {transcripts.map((transcript) => (
                  <div
                    key={transcript.id}
                    className={`p-3 rounded-lg ${
                      transcript.speaker === 'user'
                        ? 'bg-blue-50 border-l-4 border-blue-500'
                        : 'bg-green-50 border-l-4 border-green-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {transcript.speaker === 'user' ? 'You' : 'AI'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {transcript.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-1">{transcript.text}</p>
                    <Badge variant="outline" className="mt-2 text-xs">
                      {transcript.source}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DualArchitectureInterview;
