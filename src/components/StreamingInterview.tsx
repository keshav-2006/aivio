"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Clock, PhoneOff, Volume2, VolumeX, Send, MessageSquare, MicIcon, ArrowLeft, Bot, Users, Waves } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { AudioRecorder, AudioPlayer, checkAudioSupport } from "@/lib/audioUtils";
import { WebRTCService, createWebRTCService, getWebRTCService, resetWebRTCService } from "@/lib/webrtcService";
import { OpenAIService, createOpenAIService } from "@/lib/openaiService";
import { OpenAITTSService, createOpenAITTSService, isOpenAITTSSupported } from "@/lib/openaiTtsService";
import ZegoDigitalHuman from "@/components/ZegoDigitalHuman";
// Video recording service import removed as per user request

interface StreamingInterviewProps {
  textOnly?: boolean;
}

interface TranscriptEntry {
  id: string;
  speaker: "user" | "ai";
  text: string;
  timestamp: Date;
}

// Function to repair truncated JSON responses
function repairTruncatedJSON(jsonText: string): string {
  let repaired = jsonText.trim();
  
  // If it doesn't start with {, it's not JSON
  if (!repaired.startsWith('{')) {
    throw new Error('Not a valid JSON object');
  }
  
  // Check if it ends with a timestamp field that got cut off
  if (repaired.includes('"timestamp":"2025-') && !repaired.endsWith('}')) {
    console.log('🔧 Detected timestamp truncation, attempting repair...');
    
    // Find the last complete field before timestamp
    const timestampIndex = repaired.lastIndexOf('"timestamp":"');
    if (timestampIndex > 0) {
      // Find the last complete field before timestamp
      const beforeTimestamp = repaired.substring(0, timestampIndex);
      const lastComma = beforeTimestamp.lastIndexOf(',');
      if (lastComma > 0) {
        repaired = beforeTimestamp.substring(0, lastComma) + '}';
        console.log('✅ Repaired timestamp truncation');
      }
    }
  }
  
  // Count opening and closing braces to find where it was truncated
  let openBraces = 0;
  let openBrackets = 0;
  let inString = false;
  let escaped = false;
  let lastValidPosition = -1;
  
  for (let i = 0; i < repaired.length; i++) {
    const char = repaired[i];
    
    if (escaped) {
      escaped = false;
      continue;
    }
    
    if (char === '\\') {
      escaped = true;
      continue;
    }
    
    if (char === '"') {
      inString = !inString;
      continue;
    }
    
    if (inString) {
      continue;
    }
    
    if (char === '{') {
      openBraces++;
    } else if (char === '}') {
      openBraces--;
    } else if (char === '[') {
      openBrackets++;
    } else if (char === ']') {
      openBrackets--;
    }
    
    // If we have balanced braces and brackets, this is a valid position
    if (openBraces === 0 && openBrackets === 0) {
      lastValidPosition = i;
    }
  }
  
  // If we found a valid ending position, truncate there
  if (lastValidPosition > 0) {
    repaired = repaired.substring(0, lastValidPosition + 1);
  } else {
    // Otherwise, try to close all open structures
    while (openBrackets > 0) {
      repaired += ']';
      openBrackets--;
    }
    
    while (openBraces > 0) {
      repaired += '}';
      openBraces--;
    }
  }
  
  // If the JSON ends abruptly in the middle of a string, try to close it
  if (inString) {
    // Find the last complete key-value pair and truncate there
    const lastCompletePair = repaired.lastIndexOf('",');
    if (lastCompletePair > 0) {
      repaired = repaired.substring(0, lastCompletePair + 1);
      // Close any remaining structures
      while (openBrackets > 0) {
        repaired += ']';
        openBrackets--;
      }
      while (openBraces > 0) {
        repaired += '}';
        openBraces--;
      }
    }
  }
  
  return repaired;
}

const StreamingInterview = ({ textOnly = false }: StreamingInterviewProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Determine interview type
  const getInterviewType = () => {
    const urlType = searchParams.get('type');
    const storageType = typeof window !== 'undefined' ? localStorage.getItem('interview_type') : null;
    const finalType = urlType || storageType || 'domain';
    return finalType;
  };

  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [aiTranscripts, setAiTranscripts] = useState<TranscriptEntry[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioSupport, setAudioSupport] = useState<ReturnType<typeof checkAudioSupport> | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [openaiTtsSupported, setOpenaiTtsSupported] = useState<boolean>(false);
  const [textResponse, setTextResponse] = useState("");
  const [isTextMode, setIsTextMode] = useState<boolean>(false); // Always false for speech-only mode
  const [timeLeft, setTimeLeft] = useState(5 * 60); // 5 minutes
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [interviewDomain, setInterviewDomain] = useState<string>("");
  const [welcomeMessage, setWelcomeMessage] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [interviewType, setInterviewType] = useState<string>("");
  const [welcomeTTSPlayed, setWelcomeTTSPlayed] = useState(false);
  const [mediaState, setMediaState] = useState({
    camera: true,
    microphone: true,
    aiVolume: true
  });
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [isTTSPlaying, setIsTTSPlaying] = useState(false);
  const [submittedTextResponses, setSubmittedTextResponses] = useState<string[]>([]);
  const [textInactivityWarning, setTextInactivityWarning] = useState(false);
  const [lastKeyActivity, setLastKeyActivity] = useState(Date.now());
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [interviewRole, setInterviewRole] = useState<string>("");
  const [interviewDuration, setInterviewDuration] = useState<string>("");
  const [currentInterviewId, setCurrentInterviewId] = useState<string>("");
  const [contextUpdateTimer, setContextUpdateTimer] = useState<NodeJS.Timeout | null>(null);
  
  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isFallbackRunning, setIsFallbackRunning] = useState(false);
  
  // Track user responses for analysis validation
  const [userResponseCount, setUserResponseCount] = useState(0);
  const [userSpeakingTime, setUserSpeakingTime] = useState(0);
  const [userSpeakingStartTime, setUserSpeakingStartTime] = useState<number | null>(null);

  // Video recording functionality removed as per user request

  // Photo capture state for attire analysis
  const [startPhotoTaken, setStartPhotoTaken] = useState(false);
  const [endPhotoTaken, setEndPhotoTaken] = useState(false);
  const [startPhotoUrl, setStartPhotoUrl] = useState<string | null>(null);
  const [endPhotoUrl, setEndPhotoUrl] = useState<string | null>(null);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [photoUploadProgress, setPhotoUploadProgress] = useState(0);
  const [isAnalyzingAttire, setIsAnalyzingAttire] = useState(false);
  const [attireAnalysisProgress, setAttireAnalysisProgress] = useState(0);
  const [isDisconnectingInterview, setIsDisconnectingInterview] = useState(false);
  const [isWelcomePlaying, setIsWelcomePlaying] = useState(false);
  const [isConcludingPlaying, setIsConcludingPlaying] = useState(false);
  const [showDigitalHuman, setShowDigitalHuman] = useState(false);
  const [digitalHumanError, setDigitalHumanError] = useState<string | null>(null);
  const [digitalHumanStatus, setDigitalHumanStatus] = useState<string>('idle');
  const [showWaveVisualization, setShowWaveVisualization] = useState(false);
  const [audioData, setAudioData] = useState<number[]>([]);
  const [isAnalyzingAudio, setIsAnalyzingAudio] = useState(false);
  const [rippleEffects, setRippleEffects] = useState<Array<{id: string, intensity: number, timestamp: number}>>([]);
  const [isNewAudioStream, setIsNewAudioStream] = useState(false);
  const [lastAudioActivity, setLastAudioActivity] = useState<number>(0);

  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);
  const webrtcServiceRef = useRef<WebRTCService | null>(null);
  const openaiServiceRef = useRef<OpenAIService | null>(null);
  const openaiTtsServiceRef = useRef<OpenAITTSService | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  // Video recording service removed as per user request
  const sessionIdRef = useRef<string>(Date.now().toString());
  const hasAttemptedConnectionRef = useRef<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const talkingVideoRef = useRef<HTMLVideoElement>(null);
  const nonTalkingVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const textInactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const welcomeTriggeredRef = useRef<boolean>(false);
  const concludingAudioStartResolverRef = useRef<(() => void) | null>(null);
  const speakingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize audio support check
  useEffect(() => {
    const support = checkAudioSupport();
    setAudioSupport(support);
    
    // Check OpenAI TTS support
    const openaiTtsSupported = isOpenAITTSSupported();
    setOpenaiTtsSupported(openaiTtsSupported);
    
    if (!support.mediaRecorder || !support.audioContext || !support.getUserMedia) {
      setError("Your browser doesn't support required audio features");
    }
  }, []);

  // Initialize audio components
  const initializeAudio = useCallback(async () => {
    try {
      // Initialize audio player
      audioPlayerRef.current = new AudioPlayer(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
      await audioPlayerRef.current.initialize();

      // Initialize audio recorder with level monitoring
      audioRecorderRef.current = new AudioRecorder(
        async (audioBlob) => {
          // Add user speech to transcript (simulated for now)
          addTranscript('user', "User speech recorded...");
          // Note: With WebRTC, audio is handled automatically by the peer connection
        },
        (level) => {
          setAudioLevel(level);
        }
      );

      // Initialize OpenAI service
      const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
      if (apiKey) {
        openaiServiceRef.current = createOpenAIService(apiKey);
      }

      // Initialize OpenAI TTS service for first question
      if (openaiTtsSupported) {
        openaiTtsServiceRef.current = createOpenAITTSService(
          () => setIsSpeaking(true),
          () => setIsSpeaking(false)
        );
      }

    } catch (err) {
      console.error("Error initializing audio:", err);
      setError("Failed to initialize audio components");
    }
  }, [openaiTtsSupported]);

  // Video recording initialization removed as per user request

  // Video recording functions removed as per user request

  // Capture photo for attire analysis
  const capturePhoto = useCallback(async (type: 'start' | 'end') => {
    console.log(`📸 Starting ${type} photo capture...`);
    console.log(`🔍 Stream status:`, {
      hasStream: !!streamRef.current,
      streamActive: streamRef.current?.active,
      videoTracks: streamRef.current?.getVideoTracks().length || 0,
      hasVideoElement: !!videoRef.current
    });

    if (!streamRef.current) {
      console.error('❌ No camera stream available for photo capture');
      return null;
    }

    if (!streamRef.current.active) {
      console.error('❌ Camera stream is not active');
      return null;
    }

    try {
      console.log(`📸 Capturing ${type} photo for attire analysis...`);
      
      // Create a canvas to capture the photo
      const canvas = document.createElement('canvas');
      const video = videoRef.current;
      
      if (!video) {
        console.error('❌ Video element not available');
        return null;
      }

      console.log(`🎥 Video element status:`, {
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        readyState: video.readyState,
        currentTime: video.currentTime
      });

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Draw the current video frame to canvas
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error('Canvas context not available');
        return null;
      }
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas to blob
      const photoBlob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8);
      });
      
      if (!photoBlob) {
        console.error('Failed to create photo blob');
        return null;
      }

      console.log(`✅ ${type} photo captured successfully`, {
        size: photoBlob.size,
        type: photoBlob.type,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height
      });

      // Store the photo blob temporarily (will upload later)
      if (type === 'start') {
        setStartPhotoTaken(true);
        // Store blob in a way we can access later
        const photoUrl = URL.createObjectURL(photoBlob);
        setStartPhotoUrl(photoUrl);
        // Also store the blob for later upload
        (window as any).startPhotoBlob = photoBlob;
        console.log(`📱 Start photo stored with URL: ${photoUrl}`);
      } else {
        setEndPhotoTaken(true);
        const photoUrl = URL.createObjectURL(photoBlob);
        setEndPhotoUrl(photoUrl);
        (window as any).endPhotoBlob = photoBlob;
        console.log(`📱 End photo stored with URL: ${photoUrl}`);
      }

      toast.success(`📸 ${type === 'start' ? 'Interview start' : 'Interview end'} photo captured!`);
      return photoBlob;
      
    } catch (error) {
      console.error(`❌ Error capturing ${type} photo:`, error);
      toast.error(`Failed to capture ${type} photo: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    }
  }, []);

  // Upload photos to Cloudinary
  const uploadPhotosToCloudinary = useCallback(async () => {
    console.log('📤 Starting photo upload to Cloudinary...');
    setIsUploadingPhotos(true);
    setPhotoUploadProgress(0);

    try {
      const startPhotoBlob = (window as any).startPhotoBlob;
      const endPhotoBlob = (window as any).endPhotoBlob;

      if (!startPhotoBlob || !endPhotoBlob) {
        throw new Error('Missing photo blobs for upload');
      }

      const timestamp = Date.now();
      const interviewId = currentInterviewId || sessionIdRef.current;
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

      // Upload start photo
      console.log('📤 Uploading start photo...');
      setPhotoUploadProgress(25);
      
      const startFormData = new FormData();
      startFormData.append('image', startPhotoBlob, `attire_start_${interviewId}_${timestamp}.jpg`);
      startFormData.append('interview_id', interviewId);
      startFormData.append('photo_type', 'start');

      const startUploadResponse = await fetch(`${backendUrl}/api/upload-photo`, {
        method: 'POST',
        body: startFormData,
      });

      if (!startUploadResponse.ok) {
        const errorData = await startUploadResponse.json();
        throw new Error(errorData.error || 'Start photo upload failed');
      }

      const startUploadResult = await startUploadResponse.json();
      const startPhotoCloudinaryUrl = startUploadResult.data.secure_url;
      
      console.log('✅ Start photo uploaded to Cloudinary:', startPhotoCloudinaryUrl);
      setPhotoUploadProgress(50);

      // Upload end photo
      console.log('📤 Uploading end photo...');
      
      const endFormData = new FormData();
      endFormData.append('image', endPhotoBlob, `attire_end_${interviewId}_${timestamp}.jpg`);
      endFormData.append('interview_id', interviewId);
      endFormData.append('photo_type', 'end');

      const endUploadResponse = await fetch(`${backendUrl}/api/upload-photo`, {
        method: 'POST',
        body: endFormData,
      });

      if (!endUploadResponse.ok) {
        const errorData = await endUploadResponse.json();
        throw new Error(errorData.error || 'End photo upload failed');
      }

      const endUploadResult = await endUploadResponse.json();
      const endPhotoCloudinaryUrl = endUploadResult.data.secure_url;
      
      console.log('✅ End photo uploaded to Cloudinary:', endPhotoCloudinaryUrl);
      setPhotoUploadProgress(100);

      // Store URLs in localStorage
      localStorage.setItem('attire_start_photo_url', startPhotoCloudinaryUrl);
      localStorage.setItem('attire_end_photo_url', endPhotoCloudinaryUrl);

      console.log('📊 Photo Upload Summary:', {
        startPhoto: startPhotoCloudinaryUrl,
        endPhoto: endPhotoCloudinaryUrl,
        interviewId
      });

      return {
        startPhotoUrl: startPhotoCloudinaryUrl,
        endPhotoUrl: endPhotoCloudinaryUrl
      };

    } catch (error) {
      console.error('❌ Photo upload error:', error);
      toast.error(`Failed to upload photos: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    } finally {
      setIsUploadingPhotos(false);
    }
  }, [currentInterviewId]);

  // Analyze professional presentation using OpenAI (attire, body posture, eye contact)
  const analyzeProfessionalPresentation = useCallback(async (startPhotoUrl: string, endPhotoUrl: string) => {
    console.log('🤖 Starting OpenAI professional presentation analysis...');
    setIsAnalyzingAttire(true);
    setAttireAnalysisProgress(0);

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      const interviewId = currentInterviewId || sessionIdRef.current;

      setAttireAnalysisProgress(25);

      const analysisResponse = await fetch(`${backendUrl}/api/analyze-attire-openai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start_photo_url: startPhotoUrl,
          end_photo_url: endPhotoUrl,
          interview_id: interviewId
        })
      });

      setAttireAnalysisProgress(75);

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.json();
        throw new Error(errorData.error || 'OpenAI professional analysis failed');
      }

      const analysisResult = await analysisResponse.json();
      setAttireAnalysisProgress(100);

      // Store the comprehensive analysis in localStorage
      const professionalAnalysis = {
        ...analysisResult,
        timestamp: new Date().toISOString(),
        interview_id: interviewId
      };
      
      localStorage.setItem('interview_professional_analysis', JSON.stringify(professionalAnalysis));
      
      // Also store in the legacy key for backwards compatibility
      localStorage.setItem('interview_attire_openai_analysis', JSON.stringify(professionalAnalysis));

      console.log('✅ OpenAI Professional Presentation Analysis Completed:', analysisResult);
      console.log('📊 Professional Scores:', {
        attire: analysisResult.attire_score,
        body_posture: analysisResult.body_posture_score,
        eye_contact: analysisResult.eye_contact_score,
        overall: analysisResult.overall_professional_score
      });
      console.log('💬 Analysis Feedback:', {
        attire: analysisResult.attire_feedback,
        body_posture: analysisResult.body_posture_feedback,
        eye_contact: analysisResult.eye_contact_feedback
      });

      toast.success(`🤖 Professional analysis completed! Overall Score: ${analysisResult.overall_professional_score}/10`, {
        description: `Attire: ${analysisResult.attire_score}/10, Posture: ${analysisResult.body_posture_score}/10, Eye Contact: ${analysisResult.eye_contact_score}/10`
      });

      return analysisResult;

    } catch (error) {
      console.error('❌ OpenAI professional analysis error:', error);
      toast.error(`Failed to analyze professional presentation: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    } finally {
      setIsAnalyzingAttire(false);
    }
  }, [currentInterviewId]);

  // Utility function to get comprehensive professional analysis from localStorage
  const getProfessionalAnalysis = useCallback(() => {
    try {
      // First try the new comprehensive analysis key
      const professionalAnalysis = localStorage.getItem('interview_professional_analysis');
      if (professionalAnalysis) {
        return JSON.parse(professionalAnalysis);
      }
      
      // Fallback to legacy attire analysis key
      const attireAnalysis = localStorage.getItem('interview_attire_openai_analysis');
      if (attireAnalysis) {
        return JSON.parse(attireAnalysis);
      }
      
      return null;
    } catch (error) {
      console.error('Error retrieving professional analysis from localStorage:', error);
      return null;
    }
  }, []);

  // Initialize audio analysis (simplified and more reliable)
  const initializeAudioAnalysis = useCallback(async () => {
    if (!showWaveVisualization) return;

    try {
      console.log('🔊 Initializing smart audio analysis (isSpeaking + optional audio data)...');
      
      // Close existing audio context if it exists
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
      }

      // Create audio context
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Resume audio context if it's suspended
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
        console.log('🔊 Audio context resumed by user interaction');
      }
      
      audioContextRef.current = audioContext;

      // Create analyser node (optional - for enhanced visualization)
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.3; // More stable
      analyser.minDecibels = -90;
      analyser.maxDecibels = -10;
      analyserRef.current = analyser;

      // Try to connect to any available audio source (best effort)
      let connected = false;
      
      // Method 1: Try WebRTC audio element (if available)
      if (webrtcServiceRef.current) {
        const audioElement = webrtcServiceRef.current.getAudioElement();
        if (audioElement) {
          try {
            console.log('🎤 Attempting WebRTC audio connection...');
            const source = audioContext.createMediaElementSource(audioElement);
            source.connect(analyser);
            analyser.connect(audioContext.destination);
            connected = true;
            console.log('✅ Connected to WebRTC audio element');
          } catch (error) {
            console.warn('⚠️ WebRTC audio connection failed (expected):', error instanceof Error ? error.message : String(error));
          }
        }
      }

      // Method 2: Try microphone as fallback (optional)
      if (!connected) {
        try {
          console.log('🎤 Attempting microphone connection (optional)...');
          const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false
            } 
          });
          
          const source = audioContext.createMediaStreamSource(stream);
          source.connect(analyser);
          connected = true;
          console.log('✅ Connected to microphone (may capture speaker audio)');
        } catch (micError) {
          console.warn('⚠️ Microphone access failed (expected):', micError instanceof Error ? micError.message : String(micError));
        }
      }

      if (connected) {
        console.log('✅ Audio analysis enhanced with real audio data');
      } else {
        console.log('ℹ️ Audio analysis will rely on isSpeaking state (reliable fallback)');
      }

      console.log('🎵 Smart audio analysis initialized successfully');

    } catch (error) {
      console.warn('⚠️ Audio analysis initialization failed, using isSpeaking fallback:', error);
      // Clear the analyser ref so we know to use isSpeaking only
      analyserRef.current = null;
    }
  }, [showWaveVisualization]);

  // Fallback: Initialize microphone analysis to capture system audio
  const initializeMicrophoneAnalysis = useCallback(async (audioContext: AudioContext, analyser: AnalyserNode) => {
    try {
      console.log('🎤 Attempting to capture microphone for audio analysis...');
      
      // Request microphone access (this might pick up speaker output if speakers are loud)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        } 
      });
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      console.log('✅ Microphone connected to analyser (may pick up speaker audio)');
    } catch (micError) {
      console.warn('⚠️ Could not access microphone:', micError);
      console.log('💡 Ripples will be triggered by toast notifications only');
    }
  }, []);

  // Smart ripple creation based on isSpeaking state and audio analysis
  const analyzeAudioData = useCallback(() => {
    if (!showWaveVisualization) return;

    const now = Date.now();
    let hasAudioActivity = false;
    let audioIntensity = 0.5; // Default intensity
    
    // Method 1: Primary - Use isSpeaking state (most reliable)
    if (isSpeaking) {
      hasAudioActivity = true;
      audioIntensity = 0.6 + Math.random() * 0.3; // Vary intensity for natural effect
      console.log('🎤 Audio activity detected via isSpeaking state');
    }
    
    // Method 2: Secondary - Try actual audio analysis if available
    if (analyserRef.current) {
      const analyser = analyserRef.current;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      try {
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate audio levels
        let totalEnergy = 0;
        let maxValue = 0;
        let speechEnergy = 0;
        
        for (let i = 0; i < bufferLength; i++) {
          totalEnergy += dataArray[i];
          maxValue = Math.max(maxValue, dataArray[i]);
          
          // Speech frequency range
          if (i >= 15 && i <= 170) {
            speechEnergy += dataArray[i];
          }
        }
        
        const averageEnergy = totalEnergy / bufferLength;
        const speechAverage = speechEnergy / 155;
        const normalizedPeak = maxValue / 255;
        const normalizedAverage = averageEnergy / 255;
        const normalizedSpeech = speechAverage / 255;
        
        // Store for visual feedback
        setAudioData([normalizedPeak, normalizedAverage, normalizedSpeech]);
        
        // Check if we detected actual audio (override isSpeaking if we have real data)
        const audioThreshold = 5; // Sensitive threshold
        const peakThreshold = 10;
        
        if (maxValue > peakThreshold || averageEnergy > audioThreshold || speechAverage > audioThreshold) {
          hasAudioActivity = true;
          // Use real audio data for more accurate intensity
          const peakIntensity = normalizedPeak * 0.4;
          const speechIntensity = normalizedSpeech * 0.4;
          const averageIntensity = normalizedAverage * 0.2;
          audioIntensity = Math.max(peakIntensity + speechIntensity + averageIntensity + (Math.random() * 0.2), 0.3);
          console.log('🎵 Audio activity detected via audio analysis:', { 
            peak: normalizedPeak.toFixed(3), 
            speech: normalizedSpeech.toFixed(3),
            intensity: audioIntensity.toFixed(3)
          });
        }
      } catch (error) {
        console.warn('⚠️ Audio analysis failed, falling back to isSpeaking state:', error);
        // Fallback to visual feedback showing no audio data
        setAudioData([0, 0, 0]);
      }
    } else {
      // No audio analyser - rely purely on isSpeaking state
      setAudioData([isSpeaking ? 0.5 : 0, isSpeaking ? 0.3 : 0, isSpeaking ? 0.4 : 0]);
    }
    
    // Create ripples if any method detected audio activity
    if (hasAudioActivity) {
      // Update last audio activity timestamp
      setLastAudioActivity(now);
      
      const lastRipple = rippleEffects[rippleEffects.length - 1];
      const timeSinceLastRipple = lastRipple ? now - lastRipple.timestamp : 1000;
      
      // Create ripples frequently for continuous effect
      if (timeSinceLastRipple > 200) { // Every 200ms during speech
        const rippleId = `smart-ripple-${now}`;
        
        // Ensure minimum intensity for visibility
        const finalIntensity = Math.max(audioIntensity, 0.4);
        
        setRippleEffects(prev => [...prev, {
          id: rippleId,
          intensity: finalIntensity,
          timestamp: now
        }]);
        
        // Longer duration for sustained effect
        setTimeout(() => {
          setRippleEffects(prev => prev.filter(ripple => ripple.id !== rippleId));
        }, 5000); // 5 second duration
        
        console.log('🌊 Smart ripple created:', { 
          method: analyserRef.current ? 'hybrid' : 'isSpeaking-only',
          intensity: finalIntensity.toFixed(3)
        });
      }
    } else {
      // No audio activity - clean up old ripples after silence
      const timeSinceLastAudio = now - lastAudioActivity;
      
      if (timeSinceLastAudio > 1500 && rippleEffects.length > 0) { // 1.5 seconds of silence
        console.log('🔇 No audio activity - cleaning up old ripples');
        // Remove ripples older than 2 seconds when audio stops
        setRippleEffects(prev => prev.filter(ripple => (now - ripple.timestamp) < 2000));
      }
    }
    
    // Continue animation loop
    if (showWaveVisualization) {
      animationFrameRef.current = requestAnimationFrame(analyzeAudioData);
    }
  }, [showWaveVisualization, rippleEffects, isSpeaking, lastAudioActivity]);

  // Start audio analysis
  const startAudioAnalysis = useCallback(() => {
    if (!showWaveVisualization || isAnalyzingAudio) return;
    
    setIsAnalyzingAudio(true);
    analyzeAudioData();
  }, [showWaveVisualization, isAnalyzingAudio, analyzeAudioData]);

  // Stop audio analysis
  const stopAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setIsAnalyzingAudio(false);
    setAudioData([]);
  }, []);

  // Create new ripple effect
  const createNewRippleEffect = useCallback(() => {
    if (!showWaveVisualization) return;
    
    const rippleId = `ripple-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const intensity = Math.random() * 0.5 + 0.5; // Random intensity between 0.5-1.0
    
    setRippleEffects(prev => [...prev, {
      id: rippleId,
      intensity,
      timestamp: Date.now()
    }]);
    
    // Remove ripple after animation completes (3 seconds)
    setTimeout(() => {
      setRippleEffects(prev => prev.filter(ripple => ripple.id !== rippleId));
    }, 3000);
    
    console.log('🌊 New ripple effect created:', { rippleId, intensity });
  }, [showWaveVisualization]);

  // Toggle between video and wave visualization
  const toggleVisualizationMode = useCallback(async () => {
    const newMode = !showWaveVisualization;
    setShowWaveVisualization(newMode);
    
    if (newMode) {
      // Switching to circular ripple mode
      console.log('🌊 Switching to ripple mode - initializing audio analysis...');
      
      // User interaction enables audio context
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
        console.log('🔊 Audio context resumed by user interaction');
      }
      
      await initializeAudioAnalysis();
      startAudioAnalysis();
      
      toast.success("Switched to Ripple Effect Mode", {
        description: "Ripples will sync with AI voice output"
      });
    } else {
      // Switching to video mode
      console.log('🎥 Switching to video mode - stopping audio analysis...');
      stopAudioAnalysis();
      toast.success("Switched to Video Avatar Mode", {
        description: "Talking video avatar is now active"
      });
    }
  }, [showWaveVisualization, initializeAudioAnalysis, startAudioAnalysis, stopAudioAnalysis]);

  // Fallback analysis disabled per request
  const performFallbackAnalysis = useCallback(async () => {
    console.log('⛔ [FALLBACK] Backend fallback analysis is disabled. Skipping.');
    return;
  }, []);

  // Note: Conversation history storage removed - WebRTC handles context automatically

  // Note: WebRTC connection refresh is NOT needed for context memory
  // The GPT-4o mini Realtime model maintains context automatically within the WebRTC session
  // Only refresh if there's a connection error, not for normal conversation flow

  // Add transcript entry (simplified for speech-only mode)
  const addTranscript = useCallback((speaker: "user" | "ai", text: string) => {
    const entry: TranscriptEntry = {
      id: Date.now().toString(),
      speaker,
      text,
      timestamp: new Date(),
    };
    setTranscripts(prev => [...prev, entry]);
    
    // No backend updates needed - WebRTC handles context automatically
    // The GPT-4o mini Realtime model maintains context within the single WebRTC session
  }, []);

  // Speak first question using OpenAI TTS
  const speakFirstQuestion = useCallback(async (text: string) => {
    if (!openaiTtsSupported || !openaiTtsServiceRef.current) {
      console.log('OpenAI TTS not supported or not available');
      return;
    }

    try {
      await openaiTtsServiceRef.current.speak(text, {
        voice: 'alloy', // Use OpenAI's high-quality voice
        volume: 1.0
      });
    } catch (error) {
      console.error('OpenAI TTS error:', error);
      toast.error("Failed to speak the first question. You can still read it below.");
    }
  }, [openaiTtsSupported]);

  // Send text to AI (WebRTC handles audio automatically)
  const sendTextToAI = useCallback(async (text: string) => {
    try {
      if (!webrtcServiceRef.current || !webrtcServiceRef.current.isConnected()) {
        console.error("WebRTC not connected");
        setError("Not connected to AI interviewer");
        return;
      }

      // Send text message via data channel
      webrtcServiceRef.current.sendText(text, 'user');
      
      // Start AI response
      webrtcServiceRef.current.startResponse();
    } catch (err) {
      console.error("Error sending text:", err);
      setError("Failed to send text to AI");
      toast.error("Failed to process your text. Please try again.");
    }
  }, []);

  // Get audio element from WebRTC service
  const getAudioElement = useCallback(() => {
    if (webrtcServiceRef.current) {
      const audioElement = webrtcServiceRef.current.getAudioElement();
      if (audioElement) {
        audioElementRef.current = audioElement;
        console.log('✅ [DIGITAL-HUMAN] Audio element retrieved from WebRTC service');
        return audioElement;
      }
    }
    return null;
  }, []);

  // Connect to AI
  const connectToAI = useCallback(async (retryCount = 0) => {
    try {
      // Get existing service or create new one
      webrtcServiceRef.current = getWebRTCService() || createWebRTCService();
      
      // Prevent multiple connection attempts
      if (webrtcServiceRef.current.isConnected()) {
        console.log('WebRTC already connected, skipping...');
        setConnectionStatus('connected');
        setIsConnected(true);
        // Get audio element for digital human
        getAudioElement();
        return;
      }

      if (webrtcServiceRef.current.getConnectionState() === 'connecting') {
        console.log('WebRTC connection already in progress, skipping...');
        return;
      }

      setConnectionStatus('connecting');
      
      // Set up message handlers for real-time speech-to-speech
      webrtcServiceRef.current.onMessage('conversation_item', (message) => {
        const { role, content } = message.data;
        if (content && content.text) {
          addTranscript(role === 'user' ? 'user' : 'ai', content.text);
          if (role === 'assistant') {
            setCurrentQuestion(content.text);
          }
        }
      });

      webrtcServiceRef.current.onMessage('response_text', (message) => {
        const { text, speaker } = message.data;
        addTranscript('ai', text);
        setCurrentQuestion(text);
      });

      // Handle real-time audio responses
      webrtcServiceRef.current.onMessage('response_audio', (message) => {
        const { audio, speaker } = message.data;
        console.log('Received real-time audio response');
        // Audio is automatically played through the WebRTC connection
        setIsSpeaking(true);
      });

      // Handle AI audio transcription (output audio transcription)
      webrtcServiceRef.current.onMessage('response_output_audio_transcript_done', (message) => {
        console.log('📝 [BROWSER & TERMINAL] Received AI transcription event:', message);
        const { transcript, timestamp, event_id, response_id, item_id } = message.data;
        if (transcript && transcript.trim()) {
          console.log('📝 [BROWSER & TERMINAL] AI audio transcription completed:', {
            transcript,
            event_id,
            response_id,
            item_id
          });
          const aiEntry: TranscriptEntry = {
            id: event_id || Date.now().toString(),
            speaker: 'ai',
            text: transcript,
            timestamp: new Date(timestamp || Date.now())
          };
          setAiTranscripts(prev => [...prev, aiEntry]);
          addTranscript('ai', transcript);
        } else {
          console.log('⚠️ [BROWSER & TERMINAL] AI transcription event received but no transcript text:', message);
        }
        
        // AI finished speaking when transcription is done - but add delay to ensure audio is complete
        console.log('🔇 [BROWSER & TERMINAL] Audio transcription done - waiting for audio to complete...');
        
        // Clear the speaking timeout since we got a proper end event
        if (speakingTimeoutRef.current) {
          clearTimeout(speakingTimeoutRef.current);
          speakingTimeoutRef.current = null;
        }
        
        // Add a delay to ensure audio playback is actually finished
        setTimeout(() => {
          setIsSpeaking(false);
          console.log('🎤 AI stopped speaking - setIsSpeaking(false) (after transcription + delay)');
        }, 2000); // 2 second delay to ensure audio is fully played
      });

      webrtcServiceRef.current.onMessage('system', (message) => {
        const { status, message: statusMessage } = message.data;
        if (status === 'connected') {
          setIsConnected(true);
          setConnectionStatus('connected');
          
          // Get audio element for digital human
          getAudioElement();
          
          // Enable real-time speech-to-speech mode
          console.log('🎤 [BROWSER & TERMINAL] Enabling real-time speech mode with transcription...');
          webrtcServiceRef.current?.enableRealtimeMode();
          
          // Trigger welcome message first
          if (!welcomeTriggeredRef.current) {
            console.log('🎉 [BROWSER & TERMINAL] Triggering welcome message...');
            try {
              webrtcServiceRef.current?.createWelcomeResponse();
              welcomeTriggeredRef.current = true;
              console.log('✅ [BROWSER & TERMINAL] Welcome message triggered successfully');
            } catch (error) {
              console.error('❌ [BROWSER & TERMINAL] Failed to trigger welcome message:', error);
            }
          } else {
            console.log('ℹ️ [BROWSER & TERMINAL] Welcome message already triggered, skipping');
          }
          
          // Use the domain-specific first question from the backend
          const firstQuestion = webrtcServiceRef.current?.getFirstQuestion() || 
            "Hello! I'm your AI interviewer. Let's start with your interview. Please tell me about yourself.";
          setCurrentQuestion(firstQuestion);
          
          // Do not speak the first question via TTS to avoid duplicate audio with welcome
          
          console.log('✅ [BROWSER & TERMINAL] WebRTC connection fully established and realtime mode enabled');
          toast.success("Successfully connected to AI interviewer - Real-time speech mode enabled");
        } else if (status === 'disconnected') {
          setIsConnected(false);
          setConnectionStatus('disconnected');
          setIsSpeaking(false);
          welcomeTriggeredRef.current = false;
        } else if (status === 'error') {
          setConnectionStatus('error');
        }
      });

      webrtcServiceRef.current.onMessage('error', (message) => {
        console.error('WebRTC error:', message.data);
        const errorData = message.data.error;
        const errorMessage = errorData?.message || 'Unknown error occurred';
        const errorCode = errorData?.code || 'UNKNOWN_ERROR';
        
        // Handle specific WebRTC parameter errors
        if (errorCode === 'invalid_value') {
          if (errorMessage.includes('con...ate') || errorMessage.includes('Supported values are:')) {
            console.warn('WebRTC parameter error (attempting to fix):', errorMessage);
            // This might be caused by malformed WebRTC requests
            // Try to reset the connection if this happens repeatedly
            return; // Don't show toast for parameter errors
          }
        }
        
        // Check if this is an analysis-related error
        if (errorCode === 'RESPONSE_OBJECTS_ERROR' || errorCode === 'RESPONSE_ERROR' || 
            errorCode === 'INVALID_REQUEST_ERROR' || errorMessage.includes('response_objects') || 
            errorMessage.includes('analysis') || errorMessage.includes('unknown_parameter')) {
          console.log('🔄 [BROWSER & TERMINAL] WebRTC analysis error detected, checking if fallback needed');
          
          // Trigger immediate fallback analysis if we're currently analyzing and no fallback is running
          if (isAnalyzing && !isFallbackRunning) {
            console.log('🔄 [BROWSER & TERMINAL] Analysis in progress, triggering fallback immediately...');
            performFallbackAnalysis().catch(fallbackError => {
              console.error('❌ [BROWSER & TERMINAL] Immediate fallback analysis failed:', fallbackError);
              setAnalysisError('WebRTC analysis failed and fallback also failed');
              setIsAnalyzing(false);
            });
          } else if (isFallbackRunning) {
            console.log('🔄 [BROWSER & TERMINAL] Fallback already running, skipping duplicate fallback');
          }
          
          // Don't show error toast for analysis errors as fallback will handle it
          return;
        }
        
        setError(`${errorCode}: ${errorMessage}`);
        toast.error(`Connection Error: ${errorMessage}`);
      });

      // Handle analysis text deltas (accumulate text)
      let analysisTextBuffer = '';
      
      webrtcServiceRef.current.onMessage('analysis_text_delta', (message) => {
        console.log('📝 [BROWSER & TERMINAL] GPT-4o realtime analysis text delta received:', message.data);
        const { delta } = message.data;
        if (delta && delta.text) {
          analysisTextBuffer += delta.text;
          console.log('📝 [BROWSER & TERMINAL] Analysis buffer length now:', analysisTextBuffer.length);
          console.log('📝 [BROWSER & TERMINAL] Delta text snippet:', delta.text.substring(0, 100) + '...');
          // Update progress based on text length (rough estimate)
          setAnalysisProgress(prev => Math.min(prev + 5, 90));
        }
      });

      // Handle welcome message response completion
      webrtcServiceRef.current.onMessage('welcome_response_done', (message) => {
        console.log('🎉 [BROWSER & TERMINAL] Welcome message response completed:', message.data);
        console.log('🎉 [BROWSER & TERMINAL] Welcome message completion timestamp:', new Date().toISOString());
        
        // The welcome message audio will be automatically played through WebRTC
        console.log('✅ [BROWSER & TERMINAL] Welcome message audio should be playing now');
        setIsSpeaking(true);
        setIsWelcomePlaying(true);
        
        // Reset welcome playing state after a delay
        setTimeout(() => {
          setIsWelcomePlaying(false);
        }, 10000); // 10 seconds should be enough for the welcome message
      });

      // Concluding message flow removed per request to avoid interfering with analysis

      // Handle audio buffer streaming start
      webrtcServiceRef.current.onMessage('output_audio_buffer_started', (message) => {
        console.log('🎵 [BROWSER & TERMINAL] Audio buffer streaming started:', message.data);
        console.log('🎵 [BROWSER & TERMINAL] Audio streaming start timestamp:', new Date().toISOString());
        console.log('🎵 [BROWSER & TERMINAL] Event details:', {
          eventId: message.data.event_id,
          responseId: message.data.response_id,
          timestamp: message.data.timestamp
        });
        
        // This indicates that audio is about to start streaming
        setIsSpeaking(true);
        console.log('🎤 AI started speaking - setIsSpeaking(true)');
        
        // Clear any existing speaking timeout
        if (speakingTimeoutRef.current) {
          clearTimeout(speakingTimeoutRef.current);
          speakingTimeoutRef.current = null;
        }
        
        // Set a timeout to automatically stop speaking after 10 seconds if no other events
        speakingTimeoutRef.current = setTimeout(() => {
          console.log('🔇 Speaking timeout reached - setting speaking to false');
          setIsSpeaking(false);
          speakingTimeoutRef.current = null;
        }, 10000); // 10 second timeout
        
        // Show toast notification for audio streaming start
        toast.info("🎵 Audio streaming started", {
          description: "AI is now speaking...",
          duration: 2000
        });

        // Create immediate stone-in-water ripple for audio start
        if (showWaveVisualization) {
          const now = Date.now();
          const rippleId = `audio-start-ripple-${now}`;
          
          setRippleEffects(prev => [...prev, {
            id: rippleId,
            intensity: 0.6, // Moderate ripple for audio start
            timestamp: now
          }]);
          
          // Remove after 3 seconds
          setTimeout(() => {
            setRippleEffects(prev => prev.filter(ripple => ripple.id !== rippleId));
          }, 3000);
          
          console.log('🌊 Audio start ripple created:', rippleId);
        }
        
        // Also ensure audio analysis is running for continuous ripples
        if (showWaveVisualization && !isAnalyzingAudio) {
          console.log('🎵 Starting audio analysis for continuous ripples');
          startAudioAnalysis();
        }

        // If end-interview flow is waiting for concluding audio to start, resolve it now
        if (concludingAudioStartResolverRef.current) {
          console.log('🎯 [BROWSER & TERMINAL] Resolving wait - concluding audio has started');
          concludingAudioStartResolverRef.current();
          concludingAudioStartResolverRef.current = null;
        }
      });

      // Handle response content part addition
      webrtcServiceRef.current.onMessage('response_content_part_added', (message) => {
        console.log('📄 [BROWSER & TERMINAL] Response content part added:', message.data);
        console.log('📄 [BROWSER & TERMINAL] Content part details:', {
          partType: message.data.part?.type,
          hasText: !!message.data.part?.text,
          textLength: message.data.part?.text?.length || 0,
          outputIndex: message.data.output_index,
          contentIndex: message.data.content_index,
          eventId: message.data.event_id,
          responseId: message.data.response_id,
          itemId: message.data.item_id
        });
        
        // This indicates that content is being generated for the response
        if (message.data.part?.type === 'text' && message.data.part?.text) {
          console.log('📄 [BROWSER & TERMINAL] Text content part added:', message.data.part.text.substring(0, 100) + '...');
        } else if (message.data.part?.type === 'audio') {
          console.log('🎵 [BROWSER & TERMINAL] Audio content part added - audio streaming should begin soon');
        }
      });

      // Handle analysis response completion
      webrtcServiceRef.current.onMessage('analysis_response_done', (message) => {
        console.log('🎉 [BROWSER & TERMINAL] GPT-4o realtime analysis response completed:', message.data);
        console.log('🎉 [BROWSER & TERMINAL] Analysis completion timestamp:', new Date().toISOString());
        
        // Use the extracted text from the response
        const analysisText = message.data.analysisText || analysisTextBuffer;
        console.log('📊 [BROWSER & TERMINAL] Final analysis text received from GPT-4o realtime:', analysisText?.substring(0, 200) + '...');
        console.log('📊 [BROWSER & TERMINAL] Analysis text source:', message.data.analysisText ? 'message.data.analysisText' : 'analysisTextBuffer');
        console.log('📊 [BROWSER & TERMINAL] Buffer length:', analysisTextBuffer.length);
        console.log('📊 [BROWSER & TERMINAL] Full analysis text length:', analysisText?.length || 0);
        
        try {
          // Enhanced parsing with better error handling
          console.log('🔍 Attempting to parse analysis text:', analysisText);
          console.log('🔍 Analysis text length:', analysisText?.length || 0);
          console.log('🔍 Analysis text type:', typeof analysisText);
          
          if (!analysisText || analysisText.trim() === '') {
            throw new Error('Empty analysis text received from WebRTC');
          }
          
          // Check if the response looks like JSON
          const trimmedText = analysisText.trim();
          if (!trimmedText.startsWith('{') && !trimmedText.startsWith('[')) {
            console.warn('⚠️ Analysis response does not appear to be JSON format');
            console.warn('⚠️ Response starts with:', trimmedText.substring(0, 50));
            throw new Error('Analysis response is not in JSON format - appears to be conversational text');
          }
          
          // Try to parse the text as JSON with repair logic
          let analysisData;
          try {
            analysisData = JSON.parse(analysisText);
            console.log('✅ Successfully parsed analysis data:', analysisData);
          } catch (parseError) {
            console.error('❌ JSON parse error:', parseError);
            console.error('❌ Analysis text that failed to parse:', analysisText);
            
            // Try to repair truncated JSON
            const repairedText = repairTruncatedJSON(analysisText);
            console.log('🔧 Attempting to parse repaired JSON:', repairedText.substring(0, 100) + '...');
            
            try {
              analysisData = JSON.parse(repairedText);
              console.log('✅ Successfully parsed repaired analysis data');
            } catch (repairError) {
              console.error('❌ Repaired JSON also failed to parse:', repairError);
              throw new Error(`JSON parsing failed: ${parseError instanceof Error ? parseError.message : String(parseError)}. Text length: ${analysisText.length} characters.`);
            }
          }
          
          // Validate that we have meaningful data (not all zeros/nulls)
          const hasValidScores = analysisData.audio_analysis && 
            Object.values(analysisData.audio_analysis).some((score: any) => score && score > 0);
          
          if (!hasValidScores) {
            console.warn('⚠️ Analysis data appears to have no valid scores, but proceeding anyway');
          }
          
          setAnalysisResult(analysisData);
          setAnalysisProgress(100);
          console.log('🔄 [BROWSER & TERMINAL] SUCCESS HANDLER: Setting isAnalyzing to false (analysis completed successfully)');
          setIsAnalyzing(false);
          
          // Save analysis to localStorage with consistent key name
          const analysisToSave = {
            ...analysisData,
            timestamp: new Date().toISOString(),
            interviewId: currentInterviewId || sessionIdRef.current,
            role: interviewRole,
            duration: interviewDuration,
            source: 'webrtc_realtime'
          };
          
          localStorage.setItem('new_interview_analysis', JSON.stringify(analysisToSave));
          console.log('✅ [BROWSER & TERMINAL] Analysis completed and saved to new_interview_analysis:', {
            overallScore: analysisToSave.overall_score,
            hasAudioAnalysis: !!analysisToSave.audio_analysis,
            source: analysisToSave.source,
            timestamp: analysisToSave.timestamp,
            interviewId: analysisToSave.interviewId
          });
          
          toast.success("🎉 Interview analysis completed successfully!");
          
          // Analysis completed - this will be handled by the sequential flow in handleEndInterview
          // Do NOT redirect here - let the sequential flow handle it
        } catch (error) {
          console.error('❌ Error parsing analysis result:', error);
          console.log('❌ Raw analysis text that failed to parse:', analysisText);
          console.log('❌ Error details:', error instanceof Error ? error.message : String(error));
          
          // Show warning to user about analysis parsing failure
          toast.error("⚠️ Analysis parsing failed - using fallback data", {
            description: "The interview analysis couldn't be parsed properly. Check console for details.",
            duration: 8000
          });
          
          // If JSON parsing fails, create a fallback analysis structure with warning
          const fallbackAnalysis = {
            audio_analysis: {
              pronunciation: 5.0,  // Lower scores to indicate this is fallback data
              diction: 5.0,
              intonation: 5.0,
              communication_clarity: 5.0,
              tone: 5.0,
              pitch: 5.0,
              rhythm: 5.0
            },
            speech_to_text_analysis: {
              grammar: 5.0,
              vocabulary: 5.0,
              problem_solving: 5.0,
              analytical_thinking: 5.0,
              cognitive_ability: 5.0,
              technical_knowledge: 5.0,
              communication_effectiveness: 5.0
            },
            behavioral_analysis: {
              confidence: 5.0,
              presence: 5.0,
              engagement: 5.0,
              leadership_qualities: 5.0,
              adaptability: 5.0,
              stress_management: 5.0
            },
            technical_analysis: {
              domain_knowledge: 5.0,
              problem_solving_approach: 5.0,
              code_quality: 5.0,
              system_design: 5.0,
              technology_expertise: 5.0,
              debugging_skills: 5.0,
              innovation: 5.0,
              industry_standards: 5.0,
              technical_communication: 5.0,
              practical_application: 5.0
            },
            overall_score: 5.0,
            strengths: ["Interview completed successfully"],
            areas_for_improvement: ["Analysis data could not be parsed properly"],
            detailed_feedback: `FALLBACK ANALYSIS: The original analysis could not be parsed as JSON. The AI returned conversational text instead of structured analysis. Raw response: ${analysisText?.substring(0, 200) || "No analysis text received"}...`,
            recommendations: ["Please retry the interview for accurate analysis", "Contact support if this issue persists"],
            section_summaries: {
              audio_analysis_summary: "Analysis parsing failed - using fallback data",
              speech_to_text_analysis_summary: "Analysis parsing failed - using fallback data", 
              behavioral_analysis_summary: "Analysis parsing failed - using fallback data",
              technical_analysis_summary: "Analysis parsing failed - using fallback data"
            },
            key_insights: ["Analysis parsing failed - structured data not available"],
            risk_flags: ["Analysis data could not be properly parsed"],
            is_fallback: true,  // Flag to indicate this is fallback data
            parsing_error: error instanceof Error ? error.message : String(error),
            raw_response: analysisText?.substring(0, 500) || "No response received"
          };
          
          setAnalysisResult(fallbackAnalysis);
          setAnalysisProgress(100);
          console.log('🔄 [BROWSER & TERMINAL] ERROR HANDLER: Setting isAnalyzing to false (using fallback analysis)');
          setIsAnalyzing(false);
          
          // Save fallback analysis with consistent key name and additional metadata
          const fallbackToSave = {
            ...fallbackAnalysis,
            timestamp: new Date().toISOString(),
            interviewId: currentInterviewId || sessionIdRef.current,
            role: interviewRole,
            duration: interviewDuration,
            source: 'webrtc_fallback'
          };
          
          localStorage.setItem('new_interview_analysis', JSON.stringify(fallbackToSave));
          console.log('⚠️ [BROWSER & TERMINAL] Fallback analysis saved to new_interview_analysis:', {
            overallScore: fallbackToSave.overall_score,
            source: fallbackToSave.source,
            isFallback: fallbackToSave.is_fallback,
            timestamp: fallbackToSave.timestamp,
            parsingError: fallbackToSave.parsing_error
          });
          toast.warning("⚠️ Interview analysis completed with fallback data!", {
            description: "Analysis parsing failed, using default scores. Check console for details.",
            duration: 6000
          });
          
          // Fallback analysis completed - this will be handled by the sequential flow in handleEndInterview
          // Do NOT redirect here - let the sequential flow handle it
        }
      });

      // Connect to OpenAI Realtime API via WebRTC with domain/role
      const domain = getInterviewType();
      const role = localStorage.getItem('role') || domain;
      
      // For profile-based interviews, use the role from session data
      const interviewSessionData = localStorage.getItem('interviewSessionData');
      let sessionData = null;
      if (interviewSessionData) {
        try {
          sessionData = JSON.parse(interviewSessionData);
        } catch (error) {
          console.error('Error parsing interview session data:', error);
        }
      }
      
      const finalRole = sessionData?.role || role;
      console.log('Connecting to AI with role:', finalRole);
      await webrtcServiceRef.current.connect(finalRole);
      
    } catch (err) {
      console.error("Error connecting to AI:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to connect to AI interviewer";
      setError(errorMessage);
      
      // Retry logic
      if (retryCount < 3) {
        toast.error(`Failed to connect. Retrying... (${retryCount + 1}/3)`);
        setTimeout(() => {
          connectToAI(retryCount + 1);
        }, 2000 * (retryCount + 1)); // Exponential backoff
      } else {
        toast.error("Failed to connect after multiple attempts. Please check your connection and try again.");
      }
    }
  }, [addTranscript, speakFirstQuestion]);

  // Disconnect from AI
  const disconnectFromAI = useCallback(() => {
    resetWebRTCService();
    webrtcServiceRef.current = null;
    
    // Stop OpenAI TTS if speaking
    if (openaiTtsServiceRef.current) {
      openaiTtsServiceRef.current.stop();
    }
    
    setIsConnected(false);
    setIsRecording(false);
    setIsPlaying(false);
    setIsSpeaking(false);
  }, []);

  // Function removed - interview end is now handled by sequential flow in handleEndInterview

  // Toggle mute
  const toggleMute = useCallback(() => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    
    // Mute the remote audio element
    if (webrtcServiceRef.current) {
      const audioElement = webrtcServiceRef.current.getAudioElement();
      if (audioElement) {
        audioElement.muted = newMuted;
      }
    }
  }, [isMuted]);

  // Initialize on mount - run only once
  useEffect(() => {
    const initialize = async () => {
      // Read session data from localStorage (set by DomainInterviewSetup1 or ProfileInterviewSetup)
      const durationMinutes = Number(localStorage.getItem('duration_minutes')) || 5;
      const dom = localStorage.getItem('domain') || "";
      const intType = getInterviewType();
      
      // Read profile data for personalization (if available)
      const profileBuildResult = localStorage.getItem('profileBuildResult');
      let profileData = null;
      if (profileBuildResult) {
        try {
          profileData = JSON.parse(profileBuildResult);
        } catch (error) {
          console.error('Error parsing profile build result:', error);
        }
      }
      
      // Read additional session data from PermissionsSetup
      const interviewSessionData = localStorage.getItem('interviewSessionData');
      let sessionData = null;
      if (interviewSessionData) {
        try {
          sessionData = JSON.parse(interviewSessionData);
        } catch (error) {
          console.error('Error parsing interview session data:', error);
        }
      }
      
      // Extract role and time information
      const role = sessionData?.role || localStorage.getItem('role') || '';
      const duration = sessionData?.duration || localStorage.getItem('duration') || '30';
      const interviewId = sessionData?.interview_id || localStorage.getItem('interview_id') || '';
      const type = sessionData?.type || localStorage.getItem('type') || intType;
      
      // Set session data
      if (!sessionId) {
        const validSessionId = Date.now();
        setSessionId(validSessionId);
        sessionIdRef.current = validSessionId.toString();
        setTimeLeft(durationMinutes * 60);
        
        // Don't set currentQuestion here - let it be set dynamically by the WebRTC connection
        // The first question will come from the backend based on the role and profile data
        
        setInterviewDomain(dom);
        setWelcomeMessage("Hello, Welcome Candidate!");
        setInterviewType(intType);
        
        // Log profile data usage for debugging
        if (profileData) {
          console.log('Profile data available for personalization:', profileData);
        }
        
        // Set additional session data
        setInterviewRole(role);
        setInterviewDuration(duration);
        setCurrentInterviewId(interviewId);
        
        console.log('Interview session initialized:', {
          type,
          role,
          duration,
          interviewId,
          interviewType: intType
        });
      }

      await initializeAudio();
      // Video recording initialization removed as per user request
      
      // Initialize camera and video
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: { echoCancellation: true, noiseSuppression: true }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
        }

        // Always enable camera and microphone
        const videoTrack = stream.getVideoTracks()[0];
        const audioTrack = stream.getAudioTracks()[0];
        if (videoTrack) videoTrack.enabled = true;
        if (audioTrack) audioTrack.enabled = true;
        
        // Update media state to always show enabled
        setMediaState(prev => ({ ...prev, camera: true, microphone: true }));

        setIsRecording(true);
        toast.success("Camera and microphone initialized successfully");
        
        // Video recording removed as per user request

        // Capture start photo for attire analysis after connection is established
        setTimeout(async () => {
          console.log('📸 Capturing start photo for attire analysis...');
          await capturePhoto('start');
        }, 6000); // Wait for WebRTC connection to be established
      } catch (error) {
        console.error("Failed to initialize camera and microphone:", error);
        toast.error("Failed to initialize camera and microphone");
      }
      
      // Only connect if not already attempted and not connected
      if (!hasAttemptedConnectionRef.current && (!webrtcServiceRef.current || !webrtcServiceRef.current.isConnected())) {
        hasAttemptedConnectionRef.current = true;
        await connectToAI();
      }
    };

    initialize();

    return () => {
      disconnectFromAI();
      hasAttemptedConnectionRef.current = false;
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cleanup();
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.cleanup();
      }
      if (openaiTtsServiceRef.current) {
        // Cleanup handled internally by the service
      }
      // Video recording cleanup removed as per user request
      // Cleanup video stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      // Cleanup digital human session
      if (showDigitalHuman) {
        // The ZegoDigitalHuman component will handle its own cleanup
        console.log('🧹 [DIGITAL-HUMAN] Component unmounting, cleanup handled by ZegoDigitalHuman');
      }
      
      // Cleanup audio analysis
      stopAudioAnalysis();
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      
      // Cleanup speaking timeout
      if (speakingTimeoutRef.current) {
        clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = null;
      }
    };
  }, []); // Empty dependency array - run only once

  // Initialize videos when component mounts
  useEffect(() => {
    const initializeVideos = async () => {
      // Ensure videos are ready to play
      if (talkingVideoRef.current) {
        try {
          await talkingVideoRef.current.load();
          console.log('Talking video initialized');
        } catch (error) {
          console.error('Error initializing talking video:', error);
        }
      }
      
      if (nonTalkingVideoRef.current) {
        try {
          await nonTalkingVideoRef.current.load();
          console.log('Non-talking video initialized');
        } catch (error) {
          console.error('Error initializing non-talking video:', error);
        }
      }
    };

    initializeVideos();
  }, []);

  // Auto-start/stop audio analysis based on visualization mode
  useEffect(() => {
    if (showWaveVisualization) {
      // Initialize audio analysis immediately when switching to ripple mode
      console.log('🎵 Ripple mode activated - initializing audio analysis...');
      initializeAudioAnalysis().then(() => {
        if (!isAnalyzingAudio) {
          console.log('🎵 Starting audio analysis for ripple visualization');
          startAudioAnalysis();
        }
      });
    } else {
      // Stop audio analysis when not in ripple mode
      if (isAnalyzingAudio) {
        console.log('🔇 Stopping audio analysis - not in ripple mode');
        stopAudioAnalysis();
      }
    }
  }, [showWaveVisualization]);

  // Start recording (WebRTC handles audio automatically)
  const startRecording = useCallback(async () => {
    if (!webrtcServiceRef.current || !webrtcServiceRef.current.isConnected()) {
      setError("WebRTC not connected");
      return;
    }

    try {
      setIsRecording(true);
      setError(null);
      
      // Track user speaking start time
      setUserSpeakingStartTime(Date.now());
      setUserResponseCount(prev => prev + 1);
      console.log('🎤 User response #', userResponseCount + 1, 'started');
      
      // WebRTC automatically handles audio input/output
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("Failed to start recording. Please check microphone permissions.");
      toast.error("Failed to start recording. Please check microphone permissions.");
    }
  }, []);

  // Stop recording
  const stopRecording = useCallback(() => {
    setIsRecording(false);
    
    // Track user speaking time
    if (userSpeakingStartTime) {
      const speakingDuration = Date.now() - userSpeakingStartTime;
      setUserSpeakingTime(prev => prev + speakingDuration);
      setUserSpeakingStartTime(null);
      console.log('🎤 User speaking duration:', speakingDuration, 'ms, Total:', userSpeakingTime + speakingDuration, 'ms');
    }
  }, [userSpeakingStartTime, userSpeakingTime]);

  // Handle recording toggle
  const handleRecordingToggle = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // Handle text response submission
  const handleTextSubmit = useCallback(async () => {
    if (!textResponse.trim()) {
      toast.error("Please enter a response");
      return;
    }
    if (isEnding || interviewCompleted) {
      toast.error("Interview is ending - responses disabled");
      return;
    }
    
    const response = textResponse.trim();
    setSubmittedTextResponses(prev => [...prev, response]);
    setTextResponse("");
    setTextInactivityWarning(false);

    // Add user response to transcript and conversation history
    addTranscript('user', response);

    // Send to AI via WebRTC
    await sendTextToAI(response);
    
    toast.success("Answer submitted successfully!");
  }, [textResponse, isEnding, interviewCompleted, sendTextToAI, addTranscript]);

  // Toggle between text and voice mode
  const toggleTextMode = useCallback(() => {
    if (textOnly) return;
    if (isEnding) {
      toast.error("Interview modes are disabled - interview ending soon");
      return;
    }

    setIsTextMode(prev => {
      const newTextMode = !prev;
      
      if (newTextMode) {
        // Switching to text mode
        setIsRecording(false);
        setLastKeyActivity(Date.now());
        
        toast.success("Switched to text mode - Please type your answer for the current question");
      } else {
        // Switching to voice mode
        toast.success("Switched to voice mode");
      }
      
      return newTextMode;
    });
  }, [isEnding, textOnly]);

  // Handle ending the interview
  const handleEndInterview = useCallback(async () => {
    if (interviewCompleted) return;

    console.log('🔚 Ending interview...');
    
    // Validate interview duration and user interaction before proceeding with analysis
    const durationMinutes = Number(localStorage.getItem('duration_minutes')) || 5;
    const elapsedMinutes = (durationMinutes * 60 - timeLeft) / 60;
    const userSpeakingTimeSeconds = userSpeakingTime / 1000;
    
    console.log('⏱️ Interview duration and interaction validation:', {
      configuredDuration: durationMinutes,
      elapsedMinutes: elapsedMinutes,
      timeLeft: timeLeft,
      userResponseCount: userResponseCount,
      userSpeakingTimeSeconds: userSpeakingTimeSeconds,
      isShortInterview: elapsedMinutes < 1,
      isMinimalInteraction: userSpeakingTimeSeconds < 10 || userResponseCount < 2
    });
    
    // Check for minimal interaction (very short speaking time or very few responses)
    const isMinimalInteraction = userSpeakingTimeSeconds < 10 || userResponseCount < 2;
    const isVeryShortInterview = elapsedMinutes < 1;
    
    if (isVeryShortInterview || isMinimalInteraction) {
      const reason = isVeryShortInterview ? 'very short duration' : 'minimal user interaction';
      console.warn(`⚠️ Interview had ${reason}, analysis will be limited`);
      
      toast.warning(`⚠️ Interview had ${reason} - Analysis may be limited`, {
        description: `Duration: ${Math.round(elapsedMinutes * 60)}s, User speaking: ${Math.round(userSpeakingTimeSeconds)}s, Responses: ${userResponseCount}`,
        duration: 8000
      });
      
      // Set flags to indicate limited analysis
      localStorage.setItem('short_interview_flag', 'true');
      localStorage.setItem('minimal_interaction_flag', 'true');
      localStorage.setItem('interview_duration_seconds', Math.round(elapsedMinutes * 60).toString());
      localStorage.setItem('user_speaking_time_seconds', Math.round(userSpeakingTimeSeconds).toString());
      localStorage.setItem('user_response_count', userResponseCount.toString());
    } else {
      // Clear the flags for normal interviews
      localStorage.removeItem('short_interview_flag');
      localStorage.removeItem('minimal_interaction_flag');
      localStorage.setItem('interview_duration_seconds', Math.round(elapsedMinutes * 60).toString());
      localStorage.setItem('user_speaking_time_seconds', Math.round(userSpeakingTimeSeconds).toString());
      localStorage.setItem('user_response_count', userResponseCount.toString());
    }
    
    // 🚨 CRITICAL: Capture end photo FIRST before stopping anything!
    console.log('📸 Step 0: Capturing end photo IMMEDIATELY before stopping streams...');
    if (streamRef.current && !endPhotoTaken) {
      try {
        await capturePhoto('end');
        console.log('✅ End photo captured successfully before stream shutdown');
      } catch (error) {
        console.error('❌ Failed to capture end photo:', error);
      }
    } else {
      console.log('⚠️ Stream not available or end photo already taken');
    }

    // Now proceed with interview ending
    setIsEnding(true);
    setInterviewCompleted(true);
    setIsRecording(false);
    setIsListening(false);
    setIsWaitingForResponse(false);
    setTextInactivityWarning(false);

    // Concluding message flow removed per request; proceed directly to analysis

    // Clear all timers
    if (textInactivityTimerRef.current) {
      clearTimeout(textInactivityTimerRef.current);
      textInactivityTimerRef.current = null;
    }

    // Stop all audio playback immediately
    if (openaiTtsServiceRef.current) {
      try {
        openaiTtsServiceRef.current.stop();
        setIsTTSPlaying(false);
      } catch (error) {
        console.error('Error stopping TTS audio:', error);
      }
    }

    // Video recording upload removed as per user request

    // Stop all media streams (AFTER photo capture)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      console.log('🔇 Media streams stopped after photo capture');
    }

    // FIXED SEQUENTIAL FLOW: Interview Analysis → Photo Upload → Photo Analysis → WebRTC Disconnect → Redirect
    console.log('🔄 Starting fixed interview completion process (keeping WebRTC alive for analysis)...');
    
    try {

      // Step 1: Interview Analysis (FIRST)
      console.log('🧠 Step 1/4: Starting interview analysis...');
      console.log('🔍 WebRTC connection status:', {
        hasService: !!webrtcServiceRef.current,
        isConnected: webrtcServiceRef.current?.isConnected(),
        connectionState: webrtcServiceRef.current?.getConnectionState?.()
      });
      
      // Try WebRTC analysis first, with fallback to backend analysis
      let analysisCompleted = false;
      
      if (webrtcServiceRef.current && webrtcServiceRef.current.isConnected()) {
        // Clear any previous analysis data to avoid confusion
        console.log('🧹 Clearing previous analysis data from localStorage...');
        localStorage.removeItem('new_interview_analysis');
        console.log('✅ Previous analysis data cleared');
        
        setIsAnalyzing(true);
        setAnalysisProgress(0);
        setAnalysisError(null);
        setAnalysisResult(null); // Clear previous analysis result
        
        console.log('📡 [BROWSER & TERMINAL] Triggering GPT-4o realtime analysis via WebRTC...');
        console.log('🔍 [BROWSER & TERMINAL] WebRTC Data Channel State:', {
          readyState: webrtcServiceRef.current.getConnectionState(),
          isConnected: webrtcServiceRef.current.isConnected(),
          timestamp: new Date().toISOString()
        });
        
        // Create analysis response (out-of-band)
        try {
          console.log('🔥 [BROWSER & TERMINAL] About to call createAnalysisResponse()...');
        webrtcServiceRef.current.createAnalysisResponse();
          console.log('✅ [BROWSER & TERMINAL] Analysis request sent to GPT-4o realtime model');
          console.log('⏱️ [BROWSER & TERMINAL] Analysis start timestamp:', new Date().toISOString());
          
          // Immediate state check after request
          setTimeout(() => {
            console.log('🔍 [BROWSER & TERMINAL] State check 100ms after analysis request:', {
              isAnalyzing,
              hasAnalysisResult: !!analysisResult,
              hasAnalysisError: !!analysisError,
              timestamp: new Date().toISOString()
            });
          }, 100);
          
        } catch (error) {
          console.error('❌ [BROWSER & TERMINAL] Failed to send analysis request:', error);
          console.error('❌ [BROWSER & TERMINAL] Error details:', {
            message: error instanceof Error ? error.message : String(error),
            name: error instanceof Error ? error.name : 'Unknown',
            stack: error instanceof Error ? error.stack?.substring(0, 200) : 'No stack'
          });
          throw error;
        }
        
        toast.success("Interview completed! Starting analysis...", {
          description: "Step 1/4: GPT-4o realtime model analyzing your responses...",
          duration: 2000
        });
        
        // Debug logging for analysis progress
        const initialAnalysisState = {
          isAnalyzing,
          hasAnalysisResult: !!analysisResult,
          hasAnalysisError: !!analysisError,
          webrtcServiceExists: !!webrtcServiceRef.current,
          timestamp: new Date().toISOString()
        };
        console.log('🔍 [BROWSER & TERMINAL] Analysis state before wait:', initialAnalysisState);
        
        // Monitor for any unexpected events or state changes right after analysis request
        console.log('👀 [BROWSER & TERMINAL] Setting up post-analysis monitoring...');
        
        // Create a monitoring function to detect unexpected state changes
        let stateChangeCount = 0;
        const monitorStateChanges = () => {
          stateChangeCount++;
          if (stateChangeCount <= 10) { // Monitor for first 5 seconds (10 checks * 500ms)
            console.log(`🔍 [BROWSER & TERMINAL] State monitor check #${stateChangeCount}:`, {
              isAnalyzing,
              hasResult: !!analysisResult,
              hasError: !!analysisError,
              timestamp: new Date().toISOString()
            });
            setTimeout(monitorStateChanges, 500);
          }
        };
        
        // Start monitoring immediately after analysis request
        setTimeout(monitorStateChanges, 100);
        
        // Note: Analysis event handlers were set up during WebRTC connection initialization
        // They should still be active and will handle 'analysis_text_delta' and 'analysis_response_done' events
        
        // Wait for analysis to complete (with reasonable timeout for GPT-4o realtime)
        await new Promise<void>((resolve, reject) => {
          let waitTime = 0;
          const analysisTimeout = setTimeout(async () => {
            console.log('⏰ [BROWSER & TERMINAL] GPT-4o realtime analysis timeout after 15 seconds - trying fallback analysis');
            console.log('⚠️ [BROWSER & TERMINAL] This might indicate WebRTC connection issues or slow analysis');
            
            // Fallback disabled; skip attempting backend analysis
            console.log('⛔ [BROWSER & TERMINAL] Skipping fallback analysis (disabled)');
            
            console.log('🔄 [BROWSER & TERMINAL] TIMEOUT HANDLER: Setting isAnalyzing to false');
            setIsAnalyzing(false);
            resolve();
          }, 10000); // 10 second timeout as earlier behaviour

          const checkAnalysisComplete = () => {
            waitTime += 0.5;
            
            // Detailed state logging every check
            const currentState = {
              waitTime,
              isAnalyzing,
              hasAnalysisResult: !!analysisResult,
              hasAnalysisError: !!analysisError,
              analysisResultType: typeof analysisResult,
              analysisErrorMessage: analysisError?.substring(0, 50) + ((analysisError?.length || 0) > 50 ? '...' : ''),
              timestamp: new Date().toISOString()
            };
            
            if (!isAnalyzing && analysisResult) {
              clearTimeout(analysisTimeout);
              console.log(`✅ [BROWSER & TERMINAL] Step 1/4: Interview analysis completed successfully after ${waitTime}s`);
              console.log(`🎯 [BROWSER & TERMINAL] Analysis result received:`, {
                hasOverallScore: !!analysisResult?.overall_score,
                hasAudioAnalysis: !!analysisResult?.audio_analysis,
                source: analysisResult?.source || 'unknown'
              });
              resolve();
            } else if (!isAnalyzing && analysisError) {
              clearTimeout(analysisTimeout);
              console.log(`❌ [BROWSER & TERMINAL] Step 1/4: Interview analysis failed after ${waitTime}s, continuing anyway`);
              console.log(`📝 [BROWSER & TERMINAL] Error details:`, analysisError);
              resolve();
            } else if (isAnalyzing) {
              // Log progress every 2 seconds with detailed state
              if (waitTime % 2 === 0) {
                console.log(`🕐 [BROWSER & TERMINAL] Waiting for analysis completion... ${waitTime}s elapsed`);
                console.log(`📊 [BROWSER & TERMINAL] Current analysis state:`, currentState);
              }
              setTimeout(checkAnalysisComplete, 500); // Check every 500ms for faster response
            } else {
              // If analysis is no longer running but no result or error, this is the problem case
              clearTimeout(analysisTimeout);
              console.log(`⚠️ [BROWSER & TERMINAL] Analysis stopped without result or error after ${waitTime}s, trying fallback analysis`);
              console.log(`🔍 [BROWSER & TERMINAL] Problematic state detected:`, currentState);
              console.log(`❗ [BROWSER & TERMINAL] This suggests WebRTC analysis didn't start or event handlers aren't working`);
              
              // Try fallback analysis before giving up
              if (!isFallbackRunning && !analysisCompleted) {
                performFallbackAnalysis().then(() => {
                  console.log('✅ [BROWSER & TERMINAL] Fallback analysis completed after WebRTC failure');
                  resolve();
                }).catch(fallbackError => {
                  console.error('❌ [BROWSER & TERMINAL] Fallback analysis also failed:', fallbackError);
                  setAnalysisError('Both WebRTC and fallback analysis failed');
                  setIsAnalyzing(false);
                  resolve();
                });
              } else {
                console.log('🔄 [BROWSER & TERMINAL] Fallback already running or analysis completed, skipping state-based fallback');
                resolve();
              }
            }
          };
          
          checkAnalysisComplete();
        });
        
        // After analysis completes or timeouts, verify the result was saved
        console.log('🔍 [BROWSER & TERMINAL] Checking if NEW analysis was saved to localStorage...');
        const savedAnalysis = localStorage.getItem('new_interview_analysis');
        const analysisStartTime = new Date().getTime() - 15000; // 15 seconds ago when we started
        
        if (savedAnalysis) {
          try {
            const parsedAnalysis = JSON.parse(savedAnalysis);
            const analysisTime = new Date(parsedAnalysis.timestamp).getTime();
            const isRecentAnalysis = analysisTime > analysisStartTime;
            
            console.log('🔍 [BROWSER & TERMINAL] Analysis verification:', {
              hasOverallScore: !!parsedAnalysis.overall_score,
              hasAudioAnalysis: !!parsedAnalysis.audio_analysis,
              hasDetailedFeedback: !!parsedAnalysis.detailed_feedback,
              source: parsedAnalysis.source,
              timestamp: parsedAnalysis.timestamp,
              analysisAge: `${(new Date().getTime() - analysisTime) / 1000}s ago`,
              isRecentAnalysis,
              isFallback: !!parsedAnalysis.is_fallback
            });
            
            if (isRecentAnalysis) {
              console.log('✅ [BROWSER & TERMINAL] Found FRESH analysis data from current session');
              analysisCompleted = true;
              // Update the analysis result state if it's not already set
              if (!analysisResult) {
                setAnalysisResult(parsedAnalysis);
                setAnalysisProgress(100);
                setIsAnalyzing(false);
              }
            } else {
              console.log('⚠️ [BROWSER & TERMINAL] Found OLD analysis data from previous session - WebRTC analysis may not have worked');
              // Only trigger fallback if we don't have a recent analysis and analysis is not completed
              if (!isFallbackRunning && !analysisCompleted) {
                console.log('🔄 [BROWSER & TERMINAL] Triggering fallback analysis due to old analysis...');
                try {
                  await performFallbackAnalysis();
                  analysisCompleted = true;
                  console.log('✅ [BROWSER & TERMINAL] Fallback analysis completed successfully');
                } catch (fallbackError) {
                  console.error('❌ [BROWSER & TERMINAL] Fallback analysis failed:', fallbackError);
                  setAnalysisError('Both WebRTC and fallback analysis failed');
                }
              } else {
                console.log('🔄 [BROWSER & TERMINAL] Fallback already running or analysis completed, skipping old analysis fallback');
              }
            }
          } catch (e) {
            console.error('❌ [BROWSER & TERMINAL] Analysis verification: Saved analysis is corrupted');
            // Only trigger fallback if we don't have a valid analysis and analysis is not completed
            if (!isFallbackRunning && !analysisCompleted) {
              console.log('🔄 [BROWSER & TERMINAL] Triggering fallback analysis due to corrupted analysis...');
              try {
                await performFallbackAnalysis();
                analysisCompleted = true;
                console.log('✅ [BROWSER & TERMINAL] Fallback analysis completed successfully');
              } catch (fallbackError) {
                console.error('❌ [BROWSER & TERMINAL] Fallback analysis failed:', fallbackError);
                setAnalysisError('Both WebRTC and fallback analysis failed');
              }
            } else {
              console.log('🔄 [BROWSER & TERMINAL] Fallback already running or analysis completed, skipping corrupted analysis fallback');
            }
          }
        } else {
          console.error('❌ [BROWSER & TERMINAL] Analysis verification: No analysis found in localStorage - WebRTC analysis definitely failed');
          
          // Fallback disabled; skip attempting backend analysis
          console.log('⛔ [BROWSER & TERMINAL] Skipping fallback analysis (disabled)');
        }
        
      } else {
        console.log('❌ WebRTC not connected - skipping GPT-4o realtime analysis');
        console.log('🔍 WebRTC service state:', {
          hasService: !!webrtcServiceRef.current,
          isConnected: webrtcServiceRef.current?.isConnected(),
          connectionState: webrtcServiceRef.current?.getConnectionState?.()
        });
        
        // Trigger fallback analysis when WebRTC is not connected
        if (!isFallbackRunning && !analysisCompleted) {
          console.log('🔄 [BROWSER & TERMINAL] WebRTC not connected, triggering fallback analysis...');
          try {
            await performFallbackAnalysis();
            analysisCompleted = true;
            console.log('✅ [BROWSER & TERMINAL] Fallback analysis completed successfully');
          } catch (fallbackError) {
            console.error('❌ [BROWSER & TERMINAL] Fallback analysis failed:', fallbackError);
            setAnalysisError('WebRTC not connected and fallback analysis failed');
          }
        } else {
          console.log('🔄 [BROWSER & TERMINAL] Fallback already running or analysis completed, skipping connection fallback');
        }
        
        toast.warning("WebRTC disconnected - skipping realtime analysis", {
          description: "The interview analysis will be skipped due to connection issues.",
          duration: 5000
        });
        
        // Set analysis as failed but continue with other steps
        console.log('🔄 [BROWSER & TERMINAL] WEBRTC DISCONNECTED: Setting isAnalyzing to false (WebRTC not connected)');
        setIsAnalyzing(false);
        setAnalysisError('WebRTC not connected');
      }

      // Step 2: Photo Upload (KEEP WebRTC CONNECTED for analysis)
      console.log('📤 Step 2/4: Starting photo upload while keeping WebRTC connected for analysis...');
      toast.success("Analysis complete! Uploading photos...", {
        description: "Step 2/4: Uploading attire photos...",
        duration: 2000
      });
      
      const photoUrls = await uploadPhotosToCloudinary();
      console.log('✅ Step 2/4: Photo upload completed successfully');

      // Step 3: Professional Presentation Analysis (THIRD)
      console.log('🤖 Step 3/4: Starting OpenAI professional presentation analysis...');
      toast.success("Photos uploaded! Analyzing presentation...", {
        description: "Step 3/4: AI analyzing attire, posture, and eye contact...",
        duration: 2000
      });
      
      await analyzeProfessionalPresentation(photoUrls.startPhotoUrl, photoUrls.endPhotoUrl);
      console.log('✅ Step 3/4: OpenAI professional presentation analysis completed successfully');

      // Step 4: Disconnect WebRTC (FINAL CLEANUP)
      console.log('🔌 Step 4/4: Disconnecting WebRTC after all analysis is complete...');
      setIsDisconnectingInterview(true);
      
      // Disconnect from AI and clean up WebRTC resources (now safe to do)
      if (webrtcServiceRef.current) {
        webrtcServiceRef.current.disconnect();
        webrtcServiceRef.current = null;
        console.log('✅ WebRTC service disconnected after analysis completion');
      }
      
      // Stop OpenAI TTS if still playing
      if (openaiTtsServiceRef.current) {
        try {
          openaiTtsServiceRef.current.stop();
          setIsTTSPlaying(false);
        } catch (error) {
          console.error('Error stopping TTS:', error);
        }
      }
      
      // Clean up audio services
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cleanup();
        audioRecorderRef.current = null;
      }
      
      if (audioPlayerRef.current) {
        audioPlayerRef.current.cleanup();
        audioPlayerRef.current = null;
      }
      
      setIsDisconnectingInterview(false);
      console.log('✅ All services disconnected, ready for redirect');

      // Final: Redirect to Thank You page
      console.log('🎉 ALL 4 STEPS COMPLETED! Redirecting to thank you page...');
      toast.success("All processing complete! Redirecting...", {
        description: "Your interview has been fully processed.",
        duration: 1000
      });

      setTimeout(() => {
        router.push("/Thankyou");
      }, 1000);

    } catch (error) {
      console.error('❌ Error in sequential processing:', error);
      toast.error(`Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`, {
        description: "Redirecting to thank you page anyway...",
        duration: 3000
      });
      
      setTimeout(() => {
        router.push("/Thankyou");
      }, 1500);
    }
  }, [interviewCompleted, router, isAnalyzing, analysisResult, analysisError]);

  // Timer countdown - auto-end when time reaches 0
  useEffect(() => {
    if (timeLeft > 0 && isRecording && !interviewCompleted && !isEnding) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !interviewCompleted) {
      console.log('Time limit reached, ending interview');
      toast.warning("Time limit reached! The interview will now end automatically");
      // End interview immediately
      handleEndInterview();
    }
  }, [timeLeft, isRecording, handleEndInterview, interviewCompleted, isEnding]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleAiVolume = () => {
    setMediaState(prev => ({ ...prev, aiVolume: !prev.aiVolume }));
    if (webrtcServiceRef.current) {
      const audioElement = webrtcServiceRef.current.getAudioElement();
      if (audioElement) {
        audioElement.volume = mediaState.aiVolume ? 0 : 1;
      }
    }
    toast.info(mediaState.aiVolume ? "AI volume muted" : "AI volume unmuted");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300 overflow-y-auto">
      {/* Custom CSS for beautiful ripple effects */}
      <style jsx>{`
        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }
        
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes waterShimmer {
          0% { opacity: 0.3; transform: scale(1) rotate(0deg); }
          50% { opacity: 0.6; transform: scale(1.05) rotate(2deg); }
          100% { opacity: 0.4; transform: scale(1.02) rotate(-1deg); }
        }
        
        @keyframes ripplePulse {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.8; }
          50% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0.8; }
        }
      `}</style>
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-orange-500 to-yellow-500 shadow-lg border-b border-orange-300/50 sticky top-0 z-50">
        <div className="container mx-auto px-2 sm:px-4 py-2">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-sm sm:text-lg text-white">⭐</span>
              </div>
              <div>
                <h1 className="text-sm sm:text-lg font-bold text-white">Smart AI Interview - Streaming</h1>
                <p className="text-xs text-white/80 hidden sm:block">
                  {interviewRole ? `Role: ${interviewRole}` : `Domain: ${interviewDomain}`}
                </p>
                <p className="text-xs text-white/80 sm:hidden">
                  {interviewRole ? interviewRole : interviewDomain}
                </p>
                {currentInterviewId && (
                  <p className="text-xs text-white/60 hidden sm:block">ID: {currentInterviewId}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
              {/* Visualization Mode Toggle Button */}
              <Button
                onClick={toggleVisualizationMode}
                variant="outline"
                size="sm"
                className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:text-white"
              >
                {showWaveVisualization ? (
                  <>
                    <Bot className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Video Avatar</span>
                    <span className="sm:hidden">Video</span>
                  </>
                ) : (
                  <>
                    <Waves className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Ripple Effect</span>
                    <span className="sm:hidden">Ripple</span>
                  </>
                )}
              </Button>

              {/* Digital Human Toggle Button */}
              <Button
                onClick={() => setShowDigitalHuman(!showDigitalHuman)}
                variant="outline"
                size="sm"
                className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:text-white"
              >
                <Bot className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Digital Human</span>
                <span className="sm:hidden">Avatar</span>
              </Button>

              {/* Dual Architecture Button */}
              <Button
                onClick={() => {
                  const params = new URLSearchParams();
                  if (interviewDomain) params.set('domain', interviewDomain);
                  if (interviewRole) params.set('role', interviewRole);
                  if (currentInterviewId) params.set('interview_id', currentInterviewId);
                  window.location.href = `/dual-interview?${params.toString()}`;
                }}
                variant="outline"
                size="sm"
                className="bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30 hover:text-white"
              >
                <Users className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Dual Architecture</span>
                <span className="sm:hidden">Dual</span>
              </Button>

              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1">
                <div className="text-xs text-white/80">Duration</div>
                <div className="font-bold text-xs sm:text-sm text-white">
                  {interviewDuration ? `${interviewDuration} mins` : '5 mins'}
                </div>
              </div>


              <div className={`bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1 ${timeLeft <= 150 && timeLeft > 120 ? 'animate-pulse bg-red-500/30' : ''}`}>
                <div className="text-xs text-white/80">TIME</div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Clock className={`w-3 h-3 sm:w-4 sm:h-4 text-white ${timeLeft <= 150 && timeLeft > 120 ? 'text-red-200' : ''}`} />
                  <div className={`font-mono text-xs sm:text-sm font-bold ${timeLeft <= 150 && timeLeft > 120 ? 'text-red-200 animate-pulse' : 'text-white'}`}>
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>


              {/* Video recording UI removed as per user request */}

              <Button
                variant="destructive"
                onClick={handleEndInterview}
                size="sm"
                className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 sm:px-3"
                disabled={interviewCompleted || isEnding}
              >
                <PhoneOff className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                <span className="hidden sm:inline">End</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interview Layout - 3 Sections */}
      <div className="container mx-auto p-2 sm:p-4 min-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-4 min-h-[calc(100vh-120px)]">

          {/* Left Column - User Video (Full Height) */}
          <div className="h-full">

            {/* Section 1 - User Video (Expanded to Full Height) */}
            <Card className="bg-white/90 shadow-xl border-0 overflow-hidden h-full">
              <div className="bg-gradient-to-r from-orange-400 to-yellow-400 p-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-white/60'}`}></div>
                    <span className="hidden sm:inline">Candidate Camera</span>
                    <span className="sm:hidden">Camera</span>
                  </h3>
                </div>
              </div>

              <div className="p-2 h-[calc(100%-36px)]">
                <div className="relative h-full">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    className="w-full h-full object-cover rounded-lg shadow-lg"
                    style={{ transform: 'scaleX(-1)' }}
                  />

                  {/* Recording Indicator */}
                  {isRecording && (
                    <div className="absolute top-2 left-2 bg-destructive text-primary-foreground px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                      <div className="w-1 h-1 bg-primary-foreground rounded-full animate-pulse"></div>
                      REC
                    </div>
                  )}

                  {/* Video recording indicators removed as per user request */}

                  {/* Mode Indicator */}
                  <div className="absolute top-2 right-2 bg-accent text-brown-dark px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                    {isTextMode ? (
                      <>
                        <MessageSquare className="w-3 h-3" />
                        <span className="hidden sm:inline">TEXT</span>
                      </>
                    ) : (
                      <>
                        <MicIcon className="w-3 h-3" />
                        <span className="hidden sm:inline">VOICE</span>
                        {isRecording && (
                          <div className="w-4 sm:w-6 h-1 bg-brown-dark/30 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brown-dark transition-all duration-100"
                              style={{ width: `${Math.min(audioLevel * 2, 100)}%` }}
                            ></div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Connection Status */}
                  <div className="absolute bottom-2 left-2 bg-white/90 text-slate-700 px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${
                      connectionStatus === 'connected' ? 'bg-green-500' : 
                      connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                      connectionStatus === 'error' ? 'bg-red-500' : 'bg-gray-500'
                    }`} />
                    {connectionStatus === 'connected' ? 'Connected' : 
                     connectionStatus === 'connecting' ? 'Connecting...' :
                     connectionStatus === 'error' ? 'Error' : 'Disconnected'}
                  </div>

                  {/* Interview Ending Notice */}
                  {(isEnding) && (
                    <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                      <div className="text-center text-white">
                        {isAnalyzing ? (
                          <>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="font-medium text-sm sm:text-base">Step 1/4: Analyzing Interview</p>
                            <p className="text-xs mb-2">Processing your responses...</p>
                            <div className="w-32 sm:w-48 bg-white/20 rounded-full h-2 mx-auto">
                              <div 
                                className="bg-white h-2 rounded-full transition-all duration-300"
                                style={{ width: `${analysisProgress}%` }}
                              ></div>
                            </div>
                            <p className="text-xs mt-1">{analysisProgress}% Complete</p>
                            {analysisError && (
                              <p className="text-xs text-red-200 mt-2">Error: {analysisError}</p>
                            )}
                          </>
                        ) : isUploadingPhotos ? (
                          <>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="font-medium text-sm sm:text-base">Step 2/4: Uploading Photos</p>
                            <p className="text-xs mb-2">Uploading attire photos...</p>
                            <div className="w-32 sm:w-48 bg-white/20 rounded-full h-2 mx-auto">
                              <div 
                                className="bg-white h-2 rounded-full transition-all duration-300"
                                style={{ width: `${photoUploadProgress}%` }}
                              ></div>
                            </div>
                            <p className="text-xs mt-1">{photoUploadProgress}% Complete</p>
                          </>
                        ) : isAnalyzingAttire ? (
                          <>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="font-medium text-sm sm:text-base">Step 3/4: Professional Analysis</p>
                            <p className="text-xs mb-2">Analyzing attire, posture, and eye contact...</p>
                            <div className="w-32 sm:w-48 bg-white/20 rounded-full h-2 mx-auto">
                              <div 
                                className="bg-white h-2 rounded-full transition-all duration-300"
                                style={{ width: `${attireAnalysisProgress}%` }}
                              ></div>
                            </div>
                            <p className="text-xs mt-1">{attireAnalysisProgress}% Complete</p>
                          </>
                        ) : (
                          <>
                            <Clock className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2" />
                            <p className="font-medium text-sm sm:text-base">All 4 Steps Completed!</p>
                            <p className="text-xs">Interview analysis, photos, AI processing, and cleanup complete!</p>
                            <p className="text-xs mt-1">Redirecting to thank you page...</p>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

              </div>

          {/* Right Column - AI Avatar & AI Transcript */}
          <div className="space-y-2 sm:space-y-4 h-full">

            {/* Section 3 - AI Avatar */}
            <Card className="bg-white/90 shadow-xl border-0 h-[45vh] sm:h-[47vh]">
              <div className="bg-gradient-to-r from-orange-500 to-yellow-500 p-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="hidden sm:inline">AI Avatar</span>
                    <span className="sm:hidden">AI</span>
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleMute}
                    className="text-white hover:bg-white/20 h-5 w-5 sm:h-6 sm:w-6 p-0"
                  >
                    {mediaState.aiVolume ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  </Button>
                </div>
              </div>

              <div className="p-2 sm:p-3 h-[calc(100%-36px)]">
                {/* Full Height AI Avatar */}
                <div className="relative h-full bg-gradient-to-br from-orange-100 to-yellow-100 rounded-lg shadow-lg border-2 border-orange-200 overflow-hidden">
                  {showWaveVisualization ? (
                    /* Beautiful Stone-in-Water Ripple Effect */
                    <div className="w-full h-full flex items-center justify-center relative overflow-hidden"
                         style={{
                           background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.05) 30%, rgba(236, 72, 153, 0.03) 60%, rgba(59, 130, 246, 0.02) 100%)',
                           backgroundSize: '200% 200%',
                           animation: 'gradientShift 8s ease-in-out infinite'
                         }}>
                      {/* Animated water surface background */}
                      <div className="absolute inset-0" 
                           style={{
                             background: `
                               radial-gradient(circle at 30% 70%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                               radial-gradient(circle at 70% 30%, rgba(139, 92, 246, 0.08) 0%, transparent 50%),
                               radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.05) 0%, transparent 70%)
                             `,
                             animation: 'waterShimmer 6s ease-in-out infinite alternate'
                           }}>
                      </div>
                      
                      {/* Center point (stone impact) */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        {/* Dynamic stone-in-water ripples */}
                        {rippleEffects.map((ripple, index) => {
                          const age = (Date.now() - ripple.timestamp) / 1000; // Age in seconds
                          const maxAge = 3; // 3 second animation
                          const progress = Math.min(age / maxAge, 1);
                          
                          return (
                            <div key={ripple.id}>
                              {/* Multiple expanding rings for realistic water effect */}
                              {[0, 1, 2].map((ringIndex) => {
                                const delay = ringIndex * 0.3; // Stagger rings by 0.3s
                                const ringProgress = Math.max(0, Math.min((progress - delay / maxAge) * (maxAge / (maxAge - delay)), 1));
                                const size = 20 + (ringProgress * 200 * ripple.intensity); // Expand from 20px to 200px+ (much larger)
                                const opacity = (1 - ringProgress) * ripple.intensity * 0.8; // Fade out as it expands
                                
                                return (
                                  <div
                                    key={`${ripple.id}-ring-${ringIndex}`}
                                    className="absolute rounded-full"
                                    style={{
                                      width: `${size}px`,
                                      height: `${size}px`,
                                      left: '50%',
                                      top: '50%',
                                      transform: 'translate(-50%, -50%)',
                                      background: `radial-gradient(circle, transparent 60%, rgba(59, 130, 246, ${opacity * 0.3}) 70%, rgba(139, 92, 246, ${opacity * 0.2}) 80%, transparent 90%)`,
                                      border: `${Math.max(1, 3 - ringProgress * 2)}px solid`,
                                      borderColor: `rgba(59, 130, 246, ${opacity})`,
                                      opacity: opacity,
                                      boxShadow: `
                                        0 0 ${size * 0.1}px rgba(59, 130, 246, ${opacity * 0.5}),
                                        inset 0 0 ${size * 0.05}px rgba(139, 92, 246, ${opacity * 0.3}),
                                        0 0 ${size * 0.2}px rgba(59, 130, 246, ${opacity * 0.2})
                                      `,
                                      filter: `blur(${ringProgress * 0.5}px)`,
                                      transition: 'none',
                                      pointerEvents: 'none'
                                    }}
                                  />
                                );
                              })}
                            </div>
                          );
                        })}
                        
                        {/* Beautiful center stone impact point */}
                        <div 
                          className="absolute rounded-full"
                          style={{
                            width: '12px',
                            height: '12px',
                            left: '50%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            background: 'radial-gradient(circle, rgba(59, 130, 246, 1) 0%, rgba(139, 92, 246, 0.8) 50%, rgba(59, 130, 246, 0.6) 100%)',
                            opacity: audioData.length > 0 && audioData[0] > 0.05 ? 0.9 : 0.5,
                            boxShadow: `
                              0 0 20px rgba(59, 130, 246, ${audioData.length > 0 && audioData[0] > 0.05 ? 0.8 : 0.3}),
                              0 0 40px rgba(139, 92, 246, ${audioData.length > 0 && audioData[0] > 0.05 ? 0.4 : 0.1}),
                              inset 0 0 8px rgba(255, 255, 255, 0.3)
                            `,
                            transition: 'all 0.3s ease',
                            border: '1px solid rgba(255, 255, 255, 0.4)'
                          }}
                        />
                        
                        {/* Audio detection indicator */}
                        {audioData.length > 0 && audioData[0] > 0.1 && (
                          <div 
                            className="absolute w-6 h-6 border-2 border-green-400 rounded-full animate-pulse"
                            style={{
                              left: '50%',
                              top: '50%',
                              transform: 'translate(-50%, -50%)',
                              opacity: 0.7
                            }}
                          />
                        )}
                        
                         {/* Audio Debug Info */}
                         <div className="absolute top-2 left-2 bg-black/60 text-white p-2 rounded text-xs backdrop-blur-sm">
                           <div>🌊 Ripples: {rippleEffects.length}</div>
                           <div>🎤 Speaking: {isSpeaking ? 'YES' : 'NO'}</div>
                           <div>🔊 Peak: {audioData.length > 0 ? `${(audioData[0] * 100).toFixed(0)}%` : '0%'}</div>
                           <div>📊 Avg: {audioData.length > 1 ? `${(audioData[1] * 100).toFixed(0)}%` : '0%'}</div>
                           <div>🎵 Method: {analyserRef.current ? 'Hybrid' : 'isSpeaking'}</div>
                           <div>⏱️ Last Audio: {lastAudioActivity > 0 ? `${Math.round((Date.now() - lastAudioActivity) / 1000)}s ago` : 'Never'}</div>
                         </div>
                        
                        {/* Test ripple button */}
                        <button
                          onClick={() => {
                            const now = Date.now();
                            const rippleId = `test-ripple-${now}`;
                            setRippleEffects(prev => [...prev, {
                              id: rippleId,
                              intensity: 0.8, // Larger test ripple
                              timestamp: now
                            }]);
                            setTimeout(() => {
                              setRippleEffects(prev => prev.filter(ripple => ripple.id !== rippleId));
                            }, 3000);
                            console.log('🌊 Test ripple created:', rippleId);
                          }}
                          className="absolute bottom-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                        >
                          Test Ripple
                        </button>
                        
                        {/* Idle state indicator */}
                        {!isSpeaking && rippleEffects.length === 0 && (
                          <div 
                            className="absolute rounded-full border border-blue-300/30 animate-pulse"
                            style={{
                              width: '30px',
                              height: '30px',
                              left: '50%',
                              top: '50%',
                              transform: 'translate(-50%, -50%)',
                              animationDuration: '2s'
                            }}
                          />
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Video Avatar Mode */
                    <>
                      {/* Talking Video - shown when AI is speaking */}
                      <video
                        ref={talkingVideoRef}
                        className={`w-full h-full object-cover shadow-lg ${isSpeaking ? 'block' : 'hidden'}`}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onLoadStart={() => console.log('Talking video loading started')}
                        onError={(e) => console.error('Talking video error:', e)}
                        onCanPlay={() => console.log('Talking video can play')}
                      >
                        <source src="/static/Talking_Avatar.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>

                      {/* Non-talking Video - shown when AI is not speaking */}
                      <video
                        ref={nonTalkingVideoRef}
                        className={`w-full h-full object-cover shadow-lg border-accent ${!isSpeaking ? 'block' : 'hidden'}`}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onLoadStart={() => console.log('Non-talking video loading started')}
                        onError={(e) => console.error('Non-talking video error:', e)}
                        onCanPlay={() => console.log('Non-talking video can play')}
                      >
                        <source src="/static/Non_Talking_Avatar.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>

                      {/* Fallback if videos don't load */}
                      <div className={`absolute inset-0 w-full h-full bg-gradient-to-r from-primary to-brown-light flex items-center justify-center shadow-lg ${isSpeaking || !isSpeaking ? 'hidden' : 'block'}`}>
                        <div className="text-2xl sm:text-4xl text-white">🤖</div>
                      </div>
                    </>
                  )}

                      {/* Status Badge - Hidden in ripple mode */}
                      {!showWaveVisualization && (
                        <div className="absolute bottom-1 sm:bottom-2 left-1/2 transform -translate-x-1/2">
                          <div className={`text-xs px-2 py-1 rounded-full font-medium ${isEnding ? 'bg-red-500 text-white' : 'bg-accent text-brown-dark'}`}>
                            {isAnalyzing ? 'ANALYZING' : 
                             (isEnding ? 'ENDING' : 
                              (isWelcomePlaying ? 'WELCOME' : 
                               (isConcludingPlaying ? 'CONCLUDING' : 
                                (isSpeaking ? 'SPEAKING' : 'LISTENING'))))}
                          </div>
                        </div>
                      )}

                  {/* Status Messages Overlay - Hidden in ripple mode */}
                      {!showWaveVisualization && (
                        <>
                          {isWelcomePlaying && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-blue-100 rounded-lg border border-blue-300">
                              <p className="text-xs text-blue-800 font-medium">
                                🎉 Welcome to your AI interview!
                              </p>
                              <p className="text-xs text-blue-700 mt-1">
                                Please listen to the introduction...
                              </p>
                            </div>
                          )}
                          {isConcludingPlaying && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-purple-100 rounded-lg border border-purple-300">
                              <p className="text-xs text-purple-800 font-medium">
                                🎯 Interview completed!
                              </p>
                              <p className="text-xs text-purple-700 mt-1">
                                Thank you for your time...
                              </p>
                            </div>
                          )}
                          {isEnding && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-yellow-100 rounded-lg border border-yellow-300">
                              <p className="text-xs text-yellow-800 font-medium">
                                ⚠️ Interview ending due to time constraints
                              </p>
                            </div>
                          )}
                          {isSpeaking && !isWelcomePlaying && !isConcludingPlaying && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-green-100 rounded-lg border border-green-300">
                              <p className="text-xs text-green-800 font-medium">
                                🎤 AI is speaking...
                              </p>
                            </div>
                          )}
                          {isAnalyzing && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-blue-100 rounded-lg border border-blue-300">
                              <p className="text-xs text-blue-800 font-medium">
                                🔍 Analyzing your interview responses...
                              </p>
                              <div className="w-full bg-blue-200 rounded-full h-1 mt-1">
                                <div 
                                  className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                                  style={{ width: `${analysisProgress}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                          {isAnalyzingAttire && (
                            <div className="absolute top-2 left-2 right-2 p-2 bg-purple-100 rounded-lg border border-purple-300">
                              <p className="text-xs text-purple-800 font-medium">
                                📸 Analyzing professional presentation...
                              </p>
                              <p className="text-xs text-purple-700 mt-1">
                                Attire, posture, and eye contact assessment
                              </p>
                              <div className="w-full bg-purple-200 rounded-full h-1 mt-1">
                                <div 
                                  className="bg-purple-600 h-1 rounded-full transition-all duration-300"
                                  style={{ width: `${attireAnalysisProgress}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                </div>
              </div>

            </Card>

            {/* Digital Human Component */}
            {showDigitalHuman && audioElementRef.current && (
              <ZegoDigitalHuman
                sessionId={sessionIdRef.current}
                audioElement={audioElementRef.current}
                onError={(error) => {
                  setDigitalHumanError(error);
                  toast.error(`Digital Human Error: ${error}`);
                }}
                onStatusChange={(status) => {
                  setDigitalHumanStatus(status);
                  console.log('🤖 [DIGITAL-HUMAN] Status changed:', status);
                }}
              />
            )}

            {/* Section 4 - AI Transcript */}
            <Card className="bg-white/90 shadow-xl border-0 h-[45vh] sm:h-[47vh]">
              <div className="bg-gradient-to-r from-green-400 to-green-500 p-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="font-bold italic">AI Transcript</span>
                  </h3>
          </div>
        </div>

              <div className="p-2 h-[calc(100%-36px)]">
                <div className="bg-green-50 rounded-lg p-2 h-[calc(100%-40px)] shadow-inner overflow-y-auto">
                  {aiTranscripts.length > 0 ? (
                    <div className="space-y-2">
                      {aiTranscripts.map((entry) => (
                        <div key={entry.id} className="bg-white rounded-lg p-2 shadow-sm">
                          <div className="text-xs text-gray-500 mb-1">
                            {entry.timestamp.toLocaleTimeString()}
                          </div>
                          <div className="text-sm text-gray-800">
                            {entry.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-green-600 italic h-full flex items-center justify-center">
                      <div>
                        {!isConnected ? (
                          <>
                            <div className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="text-xs sm:text-sm">Connecting to AI interviewer...</p>
                          </>
                        ) : (
                          <p className="text-xs sm:text-sm">AI responses will appear here...</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>
      
      {/* Sonner Toast Container */}
      <Toaster 
        position="bottom-right"
        richColors
        expand={false}
        duration={4000}
        visibleToasts={5}
        theme="light"
        toastOptions={{
          style: {
            background: 'linear-gradient(to right, rgb(249 115 22), rgb(234 179 8))',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          },
        }}
      />
    </div>
  );
};

export default StreamingInterview;

