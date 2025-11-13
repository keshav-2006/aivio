"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, Mic, MicOff, Settings, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ZegoIntegratedService, { ZegoIntegrationSession } from "@/lib/zegoIntegratedService";
import { DigitalHuman } from "@/lib/zegoService";
import { setupZegoCleanupHandlers } from "@/lib/zegoCleanup";

interface ZegoDigitalHumanProps {
  sessionId: string;
  audioElement: HTMLAudioElement | null;
  onError?: (error: string) => void;
  onStatusChange?: (status: string) => void;
}

const ZegoDigitalHuman: React.FC<ZegoDigitalHumanProps> = ({
  sessionId,
  audioElement,
  onError,
  onStatusChange
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isLipSyncActive, setIsLipSyncActive] = useState(false);
  const [digitalHuman, setDigitalHuman] = useState<DigitalHuman | null>(null);
  const [session, setSession] = useState<ZegoIntegrationSession | null>(null);
  const [audioAnalysis, setAudioAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const zegoServiceRef = useRef<ZegoIntegratedService | null>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize ZegoCloud service
  useEffect(() => {
    const initializeZego = async () => {
      if (!audioElement || isInitialized) return;

      try {
        setIsLoading(true);
        setError(null);
        onStatusChange?.('initializing');

        // Get ZegoCloud configuration
        const appId = process.env.NEXT_PUBLIC_ZEGO_APP_ID;
        const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET;

        if (!appId || !serverSecret) {
          throw new Error('ZegoCloud configuration missing. Please set NEXT_PUBLIC_ZEGO_APP_ID and NEXT_PUBLIC_ZEGO_SERVER_SECRET environment variables.');
        }

        // Initialize ZegoCloud service
        zegoServiceRef.current = ZegoIntegratedService.getInstance({
          appId: parseInt(appId),
          serverSecret,
          lipSyncConfig: {
            energyThreshold: 0.1,
            smoothingFactor: 0.8
          }
        });

        // Get a default digital human
        const digitalHumans = await zegoServiceRef.current.getDigitalHumans();
        if (digitalHumans.length === 0) {
          throw new Error('No digital humans available');
        }

        const selectedDigitalHuman = digitalHumans[0]; // Use first available
        setDigitalHuman(selectedDigitalHuman);

        // Create integrated session
        const newSession = await zegoServiceRef.current.createIntegratedSession(
          sessionId,
          selectedDigitalHuman,
          audioElement
        );

        setSession(newSession);
        setIsInitialized(true);
        onStatusChange?.('ready');

        console.log('✅ [ZEGO-DH] Digital human initialized successfully');

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize digital human';
        console.error('❌ [ZEGO-DH] Initialization error:', errorMessage);
        setError(errorMessage);
        onError?.(errorMessage);
        onStatusChange?.('error');
      } finally {
        setIsLoading(false);
      }
    };

    initializeZego();

    // Cleanup on unmount
    return () => {
      if (session) {
        zegoServiceRef.current?.endSession(sessionId);
      }
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
    };
  }, [audioElement, sessionId, isInitialized, onError, onStatusChange,session]);

  // Setup cleanup handlers for browser tab close/unload
  useEffect(() => {
    console.log('🔧 [ZEGO-DH-CLEANUP] Setting up cleanup handlers for browser tab close...');
    const cleanup = setupZegoCleanupHandlers();
    
    return () => {
      console.log('🧹 [ZEGO-DH-CLEANUP] Removing cleanup handlers...');
      cleanup();
    };
  }, []); // Run once on mount

  // Start video playback
  const startVideo = useCallback(async () => {
    if (!session || !videoRef.current) return;

    try {
      setIsLoading(true);
      onStatusChange?.('starting_video');

      const success = await zegoServiceRef.current?.startDigitalHumanVideo(
        sessionId,
        videoRef.current
      );

      if (success) {
        setIsVideoPlaying(true);
        onStatusChange?.('video_playing');
        console.log('✅ [ZEGO-DH] Video playback started');
      } else {
        throw new Error('Failed to start video playback');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start video';
      console.error('❌ [ZEGO-DH] Video start error:', errorMessage);
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [session, sessionId, onError, onStatusChange]);

  // Start lip-sync analysis
  const startLipSync = useCallback(() => {
    if (!session) return;

    setIsLipSyncActive(true);
    onStatusChange?.('lip_sync_active');

    // Start audio analysis monitoring
    analysisIntervalRef.current = setInterval(() => {
      const analysis = zegoServiceRef.current?.getCurrentAudioAnalysis(sessionId);
      if (analysis) {
        setAudioAnalysis(analysis);
      }
    }, 100);

    console.log('✅ [ZEGO-DH] Lip-sync analysis started');
  }, [session, sessionId, onStatusChange]);

  // Stop lip-sync analysis
  const stopLipSync = useCallback(() => {
    setIsLipSyncActive(false);
    onStatusChange?.('video_playing');

    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }

    setAudioAnalysis(null);
    console.log('✅ [ZEGO-DH] Lip-sync analysis stopped');
  }, [onStatusChange]);

  // Handle video element events
  const handleVideoLoad = useCallback(() => {
    console.log('📺 [ZEGO-DH] Video element loaded');
  }, []);

  const handleVideoError = useCallback((e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    console.error('❌ [ZEGO-DH] Video error:', e);
    setError('Video playback error');
    onError?.('Video playback error');
  }, [onError]);

  // Update lip-sync configuration
  const updateLipSyncConfig = useCallback((config: any) => {
    if (zegoServiceRef.current) {
      zegoServiceRef.current.updateLipSyncConfig(sessionId, config);
      toast.success('Lip-sync configuration updated');
    }
  }, [sessionId]);

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Initializing Digital Human...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Setting up avatar and audio sync...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-destructive">Digital Human Error</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-destructive mb-4">{error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" />
          Digital Human Avatar
          {digitalHuman && (
            <Badge variant="secondary">
              {digitalHuman.digital_human_name}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Video Display */}
        <div className="relative bg-black rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            className="w-full h-64 object-cover"
            onLoadedData={handleVideoLoad}
            onError={handleVideoError}
            playsInline
            muted
          />
          {!isVideoPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Button
                onClick={startVideo}
                disabled={!isInitialized || isLoading}
                className="flex items-center gap-2"
              >
                <Video className="h-4 w-4" />
                Start Avatar
              </Button>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <Button
            onClick={isLipSyncActive ? stopLipSync : startLipSync}
            disabled={!isVideoPlaying}
            variant={isLipSyncActive ? "destructive" : "default"}
            className="flex items-center gap-2"
          >
            {isLipSyncActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isLipSyncActive ? 'Stop Lip-Sync' : 'Start Lip-Sync'}
          </Button>

          <Button
            onClick={() => updateLipSyncConfig({ energyThreshold: 0.05 })}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            Sensitive
          </Button>

          <Button
            onClick={() => updateLipSyncConfig({ energyThreshold: 0.2 })}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            Less Sensitive
          </Button>
        </div>

        {/* Audio Analysis Display */}
        {audioAnalysis && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant={audioAnalysis.isSpeaking ? "default" : "secondary"}>
                {audioAnalysis.isSpeaking ? 'Speaking' : 'Silent'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Energy: {(audioAnalysis.energy * 100).toFixed(1)}%
              </span>
            </div>
            
            {/* Energy Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-100 ${
                  audioAnalysis.isSpeaking ? 'bg-green-500' : 'bg-gray-400'
                }`}
                style={{ width: `${Math.min(audioAnalysis.energy * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Status */}
        <div className="text-sm text-muted-foreground">
          Status: {isInitialized ? 'Ready' : 'Initializing'} • 
          Video: {isVideoPlaying ? 'Playing' : 'Stopped'} • 
          Lip-Sync: {isLipSyncActive ? 'Active' : 'Inactive'}
        </div>
      </CardContent>
    </Card>
  );
};

export default ZegoDigitalHuman;
