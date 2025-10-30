"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Clock, PhoneOff, Volume2, VolumeX, Settings, Send, MessageSquare, MicIcon } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { AudioRecorder, AudioPlayer, checkAudioSupport } from "@/lib/audioUtils";
import { WebRTCService, createWebRTCService, getWebRTCService, resetWebRTCService } from "@/lib/webrtcService";
import { OpenAIService, createOpenAIService } from "@/lib/openaiService";
import { OpenAITTSService, createOpenAITTSService, isOpenAITTSSupported } from "@/lib/openaiTtsService";

// Speech Recognition type declarations
interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => void) | null;
  onend: ((this: SpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionConstructor;
    webkitSpeechRecognition: SpeechRecognitionConstructor;
  }
}

const ProfessionalInterview = ({ textOnly = false }: { textOnly?: boolean }) => {
  // const navigate = useNavigate();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Determine interview type: URL param takes precedence, then localStorage, then default to domain
  const getInterviewType = () => {
    const urlType = searchParams.get('type');
    const storageType = typeof window !== 'undefined' ? localStorage.getItem('interview_type') : null;
    const finalType = urlType || storageType || 'domain';
    console.log('Interview type determined:', finalType, '(URL:', urlType, ', Storage:', storageType, ')');
    return finalType;
  };
  const API_BASE = "https://interviewserver.skillara.asia";
  const AUTH_TOKEN = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const [isRecording, setIsRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5 * 60); // 5 minutes
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(null);
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [questionsRemaining, setQuestionsRemaining] = useState<number | null>(null);
  const [interviewDomain, setInterviewDomain] = useState<string>("");
  const [welcomeMessage, setWelcomeMessage] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [interviewType, setInterviewType] = useState<string>("");
  const [welcomeTTSPlayed, setWelcomeTTSPlayed] = useState(false);
  const [mediaState, setMediaState] = useState({
    camera: true,
    microphone: true,
    aiVolume: true
  });


  // const [welcomeTTSCompleted, setWelcomeTTSCompleted] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false); // Track if interview has truly started

  // Text mode states
  const [isTextMode, setIsTextMode] = useState<boolean>(textOnly);
  const [textResponse, setTextResponse] = useState("");
  const [submittedTextResponses, setSubmittedTextResponses] = useState<string[]>([]);
  const [textInactivityWarning, setTextInactivityWarning] = useState(false);
  const [lastKeyActivity, setLastKeyActivity] = useState(Date.now());

  const videoRef = useRef<HTMLVideoElement>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const talkingVideoRef = useRef<HTMLVideoElement>(null);
  const nonTalkingVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionIdRef = useRef<number | null>(null);
  const currentQuestionNumberRef = useRef<number>(1);
  const isSwitchingModeRef = useRef<boolean>(false);
  const [candidateTranscript, setCandidateTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [audioRecordings, setAudioRecordings] = useState<string[]>([]);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [isTTSPlaying, setIsTTSPlaying] = useState(false);

  // Speech recognition and recording refs
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  // Gate whether recognition results should be processed right now
  const allowRecognitionRef = useRef<boolean>(false);
  // Ignore recognition results that arrive within a brief warm-up window
  const recognitionIgnoreUntilRef = useRef<number>(0);
  const startListeningForResponseRef = useRef<() => void>(() => {});
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const initialSilenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const secondSilenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const textInactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [hasUserSpoken, setHasUserSpoken] = useState(false);
  const [showSilencePrompt, setShowSilencePrompt] = useState(false);
  // Keep a live ref of mediaState to avoid stale closures in timeouts
  const mediaStateRef = useRef(mediaState);
  useEffect(() => {
    mediaStateRef.current = mediaState;
  }, [mediaState]);

  // Display helpers
  const hackathonDuration = useMemo(() => {
    const durationMinutes = typeof window !== 'undefined' ? Number(localStorage.getItem('duration_minutes')) || 5 : 5;
    return `${durationMinutes} mins`;
  }, []);

  const questions = useMemo(() => [
    "Tell me about yourself and your professional background in software development.",
    "What's the most challenging technical project you've worked on recently, and how did you overcome the obstacles?",
    "How do you stay updated with the latest technology trends and best practices in your field?",
    "Describe a time when you had to collaborate with a difficult team member. How did you handle the situation?",
    "Where do you see yourself professionally in the next 5 years, and what steps are you taking to achieve those goals?",
    "Explain a complex technical concept to me as if I were a non-technical stakeholder.",
    "Tell me about a time when you had to learn a new technology quickly for a project.",
    "How do you approach debugging when you encounter a problem you've never seen before?",
    "Describe your experience with version control and collaborative development workflows.",
    "What motivates you most in your work as a developer, and how do you handle challenging days?"
  ], []);

  // No early cutoff; end only when timer hits 0 or questions finish
  const shouldEndInterview = false;
  const shouldShowTimerWarning = timeLeft <= 150 && timeLeft > 120; // 2:30 to 2:00 minutes

  // Monitor keyboard activity for text mode
  useEffect(() => {
    const handleKeyActivity = () => {
      setLastKeyActivity(Date.now());
      setTextInactivityWarning(false);
      
      if (textInactivityTimerRef.current) {
        clearTimeout(textInactivityTimerRef.current);
      }
    };

    if (isTextMode && !interviewCompleted && !isEnding) {
      document.addEventListener('keydown', handleKeyActivity);
      document.addEventListener('input', handleKeyActivity);
      
      // Start inactivity timer
      textInactivityTimerRef.current = setTimeout(() => {
        if (Date.now() - lastKeyActivity >= 15000) { // 15 seconds
          setTextInactivityWarning(true);
          toast.warning("Are you still there? Please continue typing your response...", {
            duration: 5000
          });
        }
      }, 15000);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyActivity);
      document.removeEventListener('input', handleKeyActivity);
      if (textInactivityTimerRef.current) {
        clearTimeout(textInactivityTimerRef.current);
      }
    };
  }, [isTextMode, interviewCompleted, isEnding, lastKeyActivity]);

  // Toggle between text and voice mode
  const toggleTextMode = useCallback(() => {
    if (textOnly) return;
    if (shouldEndInterview || isEnding) {
      toast.error("Interview modes are disabled - interview ending soon");
      return;
    }

    setIsTextMode(prev => {
      const newTextMode = !prev;
      
      if (newTextMode) {
        // Switching to text mode - stop voice recognition but don't submit audio
        setIsSwitchingMode(true); // Flag to prevent audio submission
        isSwitchingModeRef.current = true;
        
        // Clear audio chunks to prevent submission
        audioChunksRef.current = [];
        
        if (recognitionRef.current && isListening) {
          try {
            recognitionRef.current.stop();
          } catch (error) {
            console.error('Error stopping speech recognition:', error);
          }
        }
        
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          try {
            mediaRecorderRef.current.stop();
          } catch (error) {
            console.error('Error stopping audio recording:', error);
          }
        }
        
        setIsWaitingForResponse(false);
        setIsListening(false);
        clearAllTimers();
        setLastKeyActivity(Date.now());
        
        // Reset the switching flag after a brief delay
        setTimeout(() => {
          setIsSwitchingMode(false);
          isSwitchingModeRef.current = false;
        }, 500);
        
        toast.success("Switched to text mode - Please type your answer for the current question");
      } else {
        // Switching to voice mode - just restart listening, don't reinitialize
        toast.success("Switched to voice mode");
        setTimeout(() => {
          // Just start listening for response, don't reinitialize
          if (startListeningForResponseRef.current) startListeningForResponseRef.current();
        }, 500);
      }
      
      return newTextMode;
    });
  }, [shouldEndInterview, isEnding, textOnly]);

  // Handle text response submission (wired to backend)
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
    setCandidateTranscript(response);
    setTextResponse("");
    setTextInactivityWarning(false);

    try {
      if (!sessionIdRef.current) throw new Error('Missing session_id');
      const fd = new FormData();
      fd.append('session_id', String(sessionIdRef.current));
      
      // Unified payload: backend expects only 'session_id' and 'answer'
      const currentInterviewType = getInterviewType();
      const isProfileInterview = currentInterviewType === 'profile';
      fd.append('answer', response);
      
      const submitUrl = isProfileInterview 
        ? `${API_BASE}/api/profile/submit-text`
        : `${API_BASE}/api/time/submit-text`;
      
      const res = await fetch(submitUrl, { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
        body: fd,
        signal: abortControllerRef.current?.signal
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit text');

      console.log('Submit text response:', data);
      
      // Show success toast for submitted answer
      toast.success("Answer submitted successfully!", {
        description: `Your response: "${response.length > 80 ? response.substring(0, 80) + "..." : response}"`,
        duration: 3000
      });
      
      const nextQText = data.next_question as string;
      const nextQId = data.question_id as number;
      
      // Handle different response formats for profile vs domain interviews
      const remaining = data.questions_remaining; // May be undefined for profile interviews
      const score = data.score;
      const technicalLevel = data.technical_level;
      const transcribedAnswer = data.transcribed_answer;
      
      if (score !== undefined) {
        console.log('Question score:', score, 'Technical level:', technicalLevel);
      }
      
      // Update the displayed question to sync with TTS
      setCurrentQuestionText(nextQText);
      setCurrentQuestionId(nextQId);
      
      // Show new question toast
      if (nextQText) {
        toast.info(`Question ${currentQuestionNumber + 1}`, {
          description: nextQText.length > 100 ? nextQText.substring(0, 100) + "..." : nextQText,
          duration: 4000
        });
      }
      
      // Only update questions remaining for domain interviews
      if (remaining !== undefined) {
        setQuestionsRemaining(remaining);
      }
      
      // Clear transcript for next question
      setTimeout(() => setCandidateTranscript(""), 1000);
      setCurrentQuestionNumber(prev => {
        const newNum = prev + 1;
        currentQuestionNumberRef.current = newNum;
        
        // Check if we've reached the total number of questions
        if (newNum > totalQuestions && totalQuestions > 0) {
          toast.success('All questions completed! Interview ending...');
          setTimeout(() => handleEndInterview(), 1000);
          return newNum;
        }
        
        return newNum;
      });

      // Only proceed with TTS if interview hasn't ended
      if (currentQuestionNumber + 1 > totalQuestions && totalQuestions > 0) {
        return; // Exit early if we've reached the limit
      }

      // Play TTS for the next question
      if (sessionIdRef.current && nextQId) {
        try {
          const ttsRes = await fetch(`${API_BASE}/api/get-tts/${sessionIdRef.current}/${nextQId}`, { 
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
            signal: abortControllerRef.current?.signal
          });
          if (ttsRes.ok) {
            const blob = await ttsRes.blob();
            
            // Save TTS audio to uploads
            const ttsFile = new File([blob], `interview_tts_s${sessionIdRef.current}_q${nextQId}.mp3`, { type: 'audio/mpeg' });
            const ttsForm = new FormData();
            ttsForm.append('file', ttsFile);
            ttsForm.append('currentQuestion', String(nextQId));
            await fetch('/api/upload', { method: 'POST', headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, body: ttsForm });
            
            const url = URL.createObjectURL(blob);
            if (!ttsAudioRef.current) ttsAudioRef.current = new Audio();
            ttsAudioRef.current.src = url;
            ttsAudioRef.current.volume = mediaState.aiVolume ? 1 : 0;
            
            // Add event handlers for video switching and speech recognition control
            ttsAudioRef.current.onplay = () => {
              setIsTTSPlaying(true);
              
              // Stop current audio recording if active
              if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                try {
                  mediaRecorderRef.current.stop();
                  console.log('Stopped audio recording due to TTS start');
                } catch (error) {
                  console.error('Error stopping audio recording:', error);
                }
              }
              
              // Stop speech recognition if active
              if (recognitionRef.current && isListening) {
                try {
                  recognitionRef.current.stop();
                  console.log('Stopped speech recognition due to TTS start');
                } catch (error) {
                  console.error('Error stopping speech recognition:', error);
                }
              }
              
              // Close recognition gate during TTS
              allowRecognitionRef.current = false;
              setIsListening(false);
              setIsWaitingForResponse(false);
            };
            
            ttsAudioRef.current.onpause = () => {
              setIsTTSPlaying(false);
            };
            
            ttsAudioRef.current.onended = () => {
              setIsTTSPlaying(false);
              
              if (!isTextMode && !textOnly) {
                // Add timeout to ensure state updates propagate
                setTimeout(() => {
                  console.log('TTS (after submit) ended → start listening immediately');
                  // Reopen gate and quickly ignore any residual blips
                  allowRecognitionRef.current = true;
                  recognitionIgnoreUntilRef.current = Date.now() + 200;
                  
                  // Start listening automatically after TTS
                  console.log('Starting speech recognition after TTS ended');
                  startListeningForResponse();
                }, 300); // Timeout to ensure state updates propagate
              }
            };
            
            await ttsAudioRef.current.play().catch(() => {});
          } else {
            if (!isTextMode && !textOnly) {
                                            setTimeout(() => {
                    console.log('No TTS response, starting speech recognition...');
                    allowRecognitionRef.current = true;
                    recognitionIgnoreUntilRef.current = Date.now() + 200;
                    startListeningForResponse();
                  }, 300);
            }
          }
        } catch (err) {
          console.error('TTS fetch error:', err);
          if (!isTextMode && !textOnly) {
            setTimeout(() => {
              console.log('TTS fetch error, starting speech recognition...');
              allowRecognitionRef.current = true;
              recognitionIgnoreUntilRef.current = Date.now() + 200;
              startListeningForResponse();
            }, 300);
          }
        }
      }

      // Check if interview should end (only for domain interviews with questions_remaining)
      if (remaining !== undefined && remaining <= 0) {
        toast.success('All questions completed! Interview ending...');
        setTimeout(() => handleEndInterview(), 1000);
        return; // Exit early to prevent further processing
      }
    } catch (error) {
      console.error('submit-text failed', error);
      toast.error('Failed to submit text');
    }
  }, [API_BASE, isEnding, interviewCompleted, isTextMode, mediaState.aiVolume, sessionId, textResponse]);

  // Clear all timers
  const clearAllTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (initialSilenceTimerRef.current) {
      clearTimeout(initialSilenceTimerRef.current);
      initialSilenceTimerRef.current = null;
    }
    if (secondSilenceTimerRef.current) {
      clearTimeout(secondSilenceTimerRef.current);
      secondSilenceTimerRef.current = null;
    }
    if (textInactivityTimerRef.current) {
      clearTimeout(textInactivityTimerRef.current);
      textInactivityTimerRef.current = null;
    }
  }, []);

  // Play concluding TTS message and then end interview
  const playConcludingTTS = useCallback(async () => {
    try {
      console.log('Playing concluding TTS message...');
      
      // Stop ALL audio playback immediately before playing concluding message
      try {
        const audios = document.querySelectorAll('audio');
        audios.forEach(a => {
          try {
            const audioElement = a as HTMLAudioElement;
            if (!audioElement.paused) {
              console.log('Stopping still-playing audio before concluding message:', audioElement.src);
              audioElement.pause();
              audioElement.currentTime = 0;
              audioElement.src = ''; // Clear the source
            }
          } catch (error) {
            console.error('Error stopping audio element:', error);
          }
        });
        
        // Also stop the TTS audio ref if it exists
        if (ttsAudioRef.current) {
          try {
            ttsAudioRef.current.pause();
            ttsAudioRef.current.currentTime = 0;
            ttsAudioRef.current.src = '';
            ttsAudioRef.current = null;
            console.log('TTS audio ref stopped and cleared');
          } catch (error) {
            console.error('Error stopping TTS audio ref:', error);
          }
        }
      } catch (error) {
        console.error('Error checking for playing audio:', error);
      }
      
      // Create form data with concluding message
      const formData = new FormData();
      const concludingMessage = "Thank you for participating in this interview! It was a pleasure getting to know you. Your responses have been saved and will be reviewed shortly. Have a great day!";
      formData.append('text', concludingMessage);
      
      // Call the text-to-speech API with abort controller
      const response = await fetch(`${API_BASE}/api/text-to-speech`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`
        },
        body: formData,
        signal: abortControllerRef.current?.signal
      });
      
      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        
        // Create new audio instance for concluding message
        const concludingAudio = new Audio(audioUrl);
        concludingAudio.volume = mediaState.aiVolume ? 1 : 0;
        
        // Set up event handlers
        concludingAudio.onplay = () => {
          setIsTTSPlaying(true);
          console.log('Concluding TTS started playing');
        };
        
        concludingAudio.onended = () => {
          setIsTTSPlaying(false);
          console.log('Concluding TTS finished, navigating to thank you page');
          
          // Stop all audio one final time before navigation
          try {
            const allAudios = document.querySelectorAll('audio');
            allAudios.forEach(audio => {
              try {
                const audioElement = audio as HTMLAudioElement;
                audioElement.pause();
                audioElement.currentTime = 0;
                audioElement.src = '';
              } catch (error) {
                console.error('Error stopping audio during navigation:', error);
              }
            });
          } catch (error) {
            console.error('Error stopping audio during navigation:', error);
          }
          
          // Navigate to thank you page after TTS ends
          setTimeout(() => {
            router.push("/Thankyou");
          }, 1000);
        };
        
        concludingAudio.onerror = (error) => {
          console.error('Error playing concluding TTS:', error);
          setIsTTSPlaying(false);
          
          // Navigate to thank you page even if TTS fails
          setTimeout(() => {
            router.push("/Thankyou");
          }, 1000);
        };
        
        // Play the concluding message
        await concludingAudio.play();
        
        // Show success toast
        toast.success("Thank you for participating in this interview!", {
          description: "It was a pleasure getting to know you. Your responses have been saved and will be reviewed shortly.",
          duration: 8000
        });
        
      } else {
        console.error('Failed to generate concluding TTS, status:', response.status);
        // Navigate to thank you page even if TTS fails
        setTimeout(() => {
          router.push("/Thankyou");
        }, 1000);
      }
      
    } catch (error) {
      console.error('Error generating concluding TTS:', error);
      // Navigate to thank you page even if TTS fails
      setTimeout(() => {
        router.push("/Thankyou");
      }, 1000);
    }
  }, [API_BASE, AUTH_TOKEN, mediaState.aiVolume, router]);

  // Abort controller for canceling pending API requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Handle ending the interview with warm note
  const handleEndInterview = useCallback(() => {
    if (interviewCompleted) return;

    console.log('Ending interview...');
    setIsEnding(true);
    setInterviewCompleted(true);
    setIsRecording(false);
    setIsListening(false);
    setIsWaitingForResponse(false);
    setShowSilencePrompt(false);
    setTextInactivityWarning(false);

    // Cancel all pending API requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      console.log('All pending API requests cancelled');
    }
    
    // Create new abort controller for future requests
    abortControllerRef.current = new AbortController();

    // Clear all timers
    clearAllTimers();

    // Stop all audio playback immediately - including any existing TTS or concluding audio
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.currentTime = 0;
        setIsTTSPlaying(false);
        ttsAudioRef.current = null;
        console.log('TTS audio stopped and cleared');
      } catch (error) {
        console.error('Error stopping TTS audio:', error);
      }
    }

    // Extra safety: try to stop any stray HTMLAudioElements that might have been created
    // This includes any concluding audio that might be playing
    try {
      const audios = document.querySelectorAll('audio');
      audios.forEach(a => {
        try {
          const audioElement = a as HTMLAudioElement;
          if (audioElement.played && audioElement.played.length > 0) {
            console.log('Stopping existing audio element:', audioElement.src);
          }
          audioElement.pause();
          audioElement.currentTime = 0;
          audioElement.src = ''; // Clear the source
        } catch (error) {
          console.error('Error stopping audio element:', error);
        }
      });
      console.log('All existing audio elements stopped');
    } catch (error) {
      console.error('Error stopping audio elements:', error);
    }

    // Stop all media streams
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    // Stop speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }

    // Stop audio recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
        console.log('Audio recording stopped');
      } catch (error) {
        console.error('Error stopping audio recording:', error);
      }
    }

    // Hit end-interview API if sessionId exists
    (async () => {
      try {
        if (sessionIdRef.current) {
          const fd = new FormData();
          fd.append('session_id', String(sessionIdRef.current));
          // Use same end-interview endpoint for both types
          const endpointUrl = `${API_BASE}/api/end-interview`;
          
          await fetch(endpointUrl, { 
            method: 'POST', 
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
            body: fd 
          });
          console.log('End interview API called successfully');
        }
      } catch (e) {
        console.error('end-interview failed', e);
      }
    })();

    // First play TTS audio if available, then play concluding message after 2 seconds
    if (ttsAudioRef.current && !ttsAudioRef.current.paused) {
      console.log('TTS audio is playing, will play concluding message after it ends + 2 seconds');
      // TTS is already playing, let it finish then play concluding message
      if (ttsAudioRef.current.onended) {
        const originalOnEnded = ttsAudioRef.current.onended;
        ttsAudioRef.current.onended = () => {
          if (ttsAudioRef.current) {
            originalOnEnded.call(ttsAudioRef.current, new Event('ended'));
          }
          // Wait 2 seconds after TTS ends, then play concluding message
          setTimeout(() => {
            console.log('TTS ended, now playing concluding message...');
            playConcludingTTS();
          }, 2000);
        };
      }
    } else {
      // No TTS playing, wait 2 seconds then play concluding message
      setTimeout(() => {
        console.log('No TTS playing, now playing concluding message after 2 seconds...');
        playConcludingTTS();
      }, 2000);
    }
  }, [API_BASE, AUTH_TOKEN, clearAllTimers, interviewCompleted, playConcludingTTS]);

  // Move to next question is handled by backend responses; keep a no-op placeholder if needed
  const moveToNextQuestion = useCallback(() => {}, []);

  // Start listening for response
  const startListeningForResponse = useCallback(() => {
    console.log('startListeningForResponse called with conditions:', {
      interviewCompleted,
      isTextMode,
      // microphone: mediaStateRef.current.microphone,
    });
    
    if (interviewCompleted || isTextMode) {
      console.log('startListeningForResponse blocked - returning early');
      return;
    }

    console.log('Starting to listen for response...');
    setHasUserSpoken(false);
    setShowSilencePrompt(false);
    clearAllTimers();

    if (recognitionRef.current && mediaRecorderRef.current) {
      // Open the recognition gate and set a short warm-up period
      allowRecognitionRef.current = true;
      recognitionIgnoreUntilRef.current = Date.now() + 400; // ignore first 400ms of results
      console.log('Recognition and recorder available, starting listening process...');
      setIsWaitingForResponse(true);
      setCandidateTranscript("");

      // Start speech recognition
      try {
        recognitionRef.current.start();
        console.log('Speech recognition started');
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }

      // Start audio recording for user response
      try {
        if (mediaRecorderRef.current.state === 'inactive') {
          mediaRecorderRef.current.start();
          console.log('Audio recording started for user response');
        } else {
          console.log('Audio recorder already active, state:', mediaRecorderRef.current.state);
        }
      } catch (error) {
        console.error('Error starting audio recording:', error);
        toast.error('Failed to start audio recording');
      }

      // Start initial 6-second silence timer
      initialSilenceTimerRef.current = setTimeout(() => {
        if (!hasUserSpoken && !interviewCompleted) {
          console.log('Initial 6 seconds of silence, prompting user');
          setShowSilencePrompt(true);
          toast.info("Do you want to give an answer? Please speak if yes...");
          
          // Start second 6-second timer
          secondSilenceTimerRef.current = setTimeout(() => {
            if (!hasUserSpoken && !interviewCompleted) {
              console.log('Another 6 seconds of silence, moving to next question');
              toast.info("No response detected. Moving to next question...");
              stopCurrentResponse();
            }
          }, 6000);
        }
      }, 6000);

      toast.info("Start Listening For Response...");
      console.log('Listening setup completed successfully');
    } else {
      console.error('Recognition or recorder not initialized');
      console.error('recognitionRef.current:', recognitionRef.current);
      console.error('mediaRecorderRef.current:', mediaRecorderRef.current);
      toast.error('Audio recording not properly initialized');
    }
  }, [interviewCompleted, hasUserSpoken, clearAllTimers, isTextMode]);

  // keep a ref to avoid use-before-define issues in async callbacks
  useEffect(() => {
    startListeningForResponseRef.current = startListeningForResponse;
  }, [startListeningForResponse]);

  // Safely start listening only if TTS is not currently playing and interview isn't ending
  const safeStartListening = useCallback(() => {
    console.log('safeStartListening called - checking conditions...');
    
    //const liveMic = mediaStateRef.current.microphone;
    if (interviewCompleted || isTextMode || isEnding) {
      console.log('safeStartListening blocked - conditions not met:', {
        interviewCompleted,
        isTextMode,
        isEnding,
        //    microphone: liveMic,
        // welcomeTTSCompleted
      });
      return;
    }
    
    const audio = ttsAudioRef.current;
    const ttsInactive = !audio || audio.paused || audio.ended;
    
    if (ttsInactive && startListeningForResponseRef.current) {
      console.log('✅ Conditions met - starting to listen for response...');
      startListeningForResponseRef.current();
    } else {
      console.log('❌ TTS still active or no start function available');
    }
  }, [interviewCompleted, isTextMode, isEnding]);

  // Stop current response and move to next question
  const stopCurrentResponse = useCallback(() => {
    if (interviewCompleted) return;

    console.log('Stopping current response...');
    setShowSilencePrompt(false);
    clearAllTimers();

    if (recognitionRef.current && mediaRecorderRef.current) {
      // Stop speech recognition
      try {
        recognitionRef.current.stop();
        console.log('Speech recognition stopped');
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }

      // Stop audio recording - this will trigger the onstop event and handle upload/submit
      if (mediaRecorderRef.current.state === 'recording') {
        try {
          mediaRecorderRef.current.stop();
          console.log('Audio recording stopped - will trigger upload and submit');
        } catch (error) {
          console.error('Error stopping audio recording:', error);
        }
      }

      setIsWaitingForResponse(false);
      setIsListening(false);
    }
  }, [interviewCompleted, clearAllTimers, moveToNextQuestion]);

  // Initialize speech recognition
  const initializeSpeechRecognition = useCallback(() => {
    console.log('Initializing speech recognition...');
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
        toast.success("Speech recognition started");
      };

      recognition.onresult = (event) => {
        if (interviewCompleted) return;

        console.log('Speech recognition result:', event);
        // Drop results if we are not currently accepting them or within warm-up window
        if (!allowRecognitionRef.current || Date.now() < recognitionIgnoreUntilRef.current) {
          console.log('Recognition result ignored (gate closed or warm-up window)');
          return;
        }
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        const newTranscript = finalTranscript + interimTranscript;
        console.log('New transcript:', newTranscript);
        
        // If user has spoken, mark it and clear initial silence timers
        if (newTranscript.trim().length > 0 && !hasUserSpoken) {
          setHasUserSpoken(true);
          setShowSilencePrompt(false);
          if (initialSilenceTimerRef.current) {
            clearTimeout(initialSilenceTimerRef.current);
            initialSilenceTimerRef.current = null;
          }
          if (secondSilenceTimerRef.current) {
            clearTimeout(secondSilenceTimerRef.current);
            secondSilenceTimerRef.current = null;
          }
        }

        setCandidateTranscript(prev => prev + finalTranscript);

        // Reset silence timer when user speaks (existing 2-second logic)
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Start silence detection (5 seconds after speaking)
        if (hasUserSpoken || newTranscript.trim().length > 0) {
          silenceTimerRef.current = setTimeout(() => {
            if (!interviewCompleted && !isTextMode) {
              console.log('5 seconds of silence after speaking, stopping response and uploading audio');
              // Stop recording which will trigger upload and submit
              stopCurrentResponse();
            }
          }, 5000);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error, event.message);
        toast.error(`Speech recognition error: ${event.error}`);
      };

      recognition.onend = () => {
        console.log('Speech recognition ended');
        setIsListening(false);
        allowRecognitionRef.current = false; // close the gate when recognition ends
      };

      recognitionRef.current = recognition;
      console.log('Speech recognition initialized successfully');
    } else {
      console.error('Speech recognition not supported');
      toast.error("Speech recognition not supported in this browser");
    }
  }, [stopCurrentResponse, interviewCompleted, hasUserSpoken]);

  // Initialize audio recording
  const initializeAudioRecording = useCallback(async () => {
    try {
      console.log('Initializing audio recording for user responses...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      console.log('MediaRecorder created successfully');

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Don't process if switching modes
        if (isSwitchingModeRef.current) {
          console.log('Mode switching, skipping audio processing');
          audioChunksRef.current = [];
          return;
        }
        
        // Only process if we have audio data
        if (audioChunksRef.current.length === 0) {
          console.log('No audio data to process');
          return;
        }
        
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioRecordings(prev => [...prev, audioUrl]);

        // Prepare file
        const filename = `interview_response_s${sessionIdRef.current ?? 'x'}_q${currentQuestionNumberRef.current}_${Date.now()}.webm`;
        const file = new File([audioBlob], filename, { type: 'audio/webm' });
        audioChunksRef.current = [];

        // Only upload and submit if we have valid audio and not switching modes
        if (audioBlob.size > 0 && !isSwitchingModeRef.current) {
          console.log('Processing audio response:', audioBlob.size, 'bytes');
          // First save user response locally via Next API
          try {
          const form = new FormData();
          form.append('file', file);
          form.append('currentQuestion', String(currentQuestionNumberRef.current));
          await fetch('/api/upload', { 
            method: 'POST', 
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
            body: form,
            signal: abortControllerRef.current?.signal
          });
            console.log('User audio response saved to uploads');
          } catch (e) {
            console.error('Upload to /api/upload failed', e);
          }

                    // Then submit to backend for evaluation and next question
          try {
            if (!sessionIdRef.current) throw new Error('Missing session_id');
            const fd = new FormData();
            fd.append('session_id', String(sessionIdRef.current));
            
            // Check interview type and use appropriate endpoint
            const currentInterviewType = getInterviewType();
            const isProfileInterview = currentInterviewType === 'profile';
            
            fd.append('audio', file);
            
            const submitUrl = isProfileInterview 
              ? `${API_BASE}/api/profile/submit-audio`
              : `${API_BASE}/api/time/submit-audio`;
            
            const res = await fetch(submitUrl, { 
              method: 'POST', 
              headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
              body: fd,
              signal: abortControllerRef.current?.signal
            });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to submit audio');

          console.log('Submit audio response:', data);
          
          // Show success toast for audio response
          toast.success("Audio response recorded!", {
            description: "Your audio answer has been processed successfully",
            duration: 3000
          });
          
          const nextQText = data.next_question as string;
          const nextQId = data.question_id as number;
          
          // Handle different response formats for profile vs domain interviews
          const remaining = data.questions_remaining; // May be undefined for profile interviews
          const score = data.score;
          const technicalLevel = data.technical_level;
          const transcribedAnswer = data.transcribed_answer;
          
          // Store response data for potential use
          if (transcribedAnswer) {
            setCandidateTranscript(transcribedAnswer);
            console.log('Transcribed answer:', transcribedAnswer);
          }
          
          if (score !== undefined) {
            console.log('Question score:', score, 'Technical level:', technicalLevel);
          }
          
          // Update the displayed question to sync with TTS
          setCurrentQuestionText(nextQText);
          setCurrentQuestionId(nextQId);
          
          // Only update questions remaining for domain interviews
          if (remaining !== undefined) {
            setQuestionsRemaining(remaining);
          }
          
          // Clear transcript for next question
          setTimeout(() => setCandidateTranscript(""), 1000);
          setCurrentQuestionNumber(prev => {
            const newNum = prev + 1;
            currentQuestionNumberRef.current = newNum;
            
            // Check if we've reached the total number of questions
            if (newNum > totalQuestions && totalQuestions > 0) {
              toast.success('All questions completed! Interview ending...');
              setTimeout(() => handleEndInterview(), 1000);
              return newNum;
            }
            
            return newNum;
          });

          // Only proceed with TTS if interview hasn't ended
          if (currentQuestionNumber + 1 > totalQuestions && totalQuestions > 0) {
            return; // Exit early if we've reached the limit
          }

          // Play TTS for the next question after submit-audio response
          if (sessionIdRef.current && nextQId) {
            try {
              const ttsRes = await fetch(`${API_BASE}/api/get-tts/${sessionIdRef.current}/${nextQId}`, { 
                headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
                signal: abortControllerRef.current?.signal
              });
              if (ttsRes.ok) {
                const blob = await ttsRes.blob();
                
                // Save TTS audio to uploads
                const ttsFile = new File([blob], `interview_tts_s${sessionIdRef.current}_q${nextQId}.mp3`, { type: 'audio/mpeg' });
                const ttsForm = new FormData();
                ttsForm.append('file', ttsFile);
                ttsForm.append('currentQuestion', String(nextQId));
                await fetch('/api/upload', { 
                  method: 'POST', 
                  headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
                  body: ttsForm,
                  signal: abortControllerRef.current?.signal
                });
                
                const url = URL.createObjectURL(blob);
                if (!ttsAudioRef.current) ttsAudioRef.current = new Audio();
                ttsAudioRef.current.src = url;
                ttsAudioRef.current.volume = mediaState.aiVolume ? 1 : 0;
                
                // Add event handlers for video switching and speech recognition control
                ttsAudioRef.current.onplay = () => {
                  setIsTTSPlaying(true);
                  
                  // Stop current audio recording if active
                  if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                    try {
                      mediaRecorderRef.current.stop();
                      console.log('Stopped audio recording due to TTS start');
                    } catch (error) {
                      console.error('Error stopping audio recording:', error);
                    }
                  }
                  
                  // Stop speech recognition if active
                  if (recognitionRef.current && isListening) {
                    try {
                      recognitionRef.current.stop();
                      console.log('Stopped speech recognition due to TTS start');
                    } catch (error) {
                      console.error('Error stopping speech recognition:', error);
                    }
                  }
                  
                  // Close recognition gate during TTS
                  allowRecognitionRef.current = false;
                  setIsListening(false);
                  setIsWaitingForResponse(false);
                };
                
                ttsAudioRef.current.onpause = () => {
                  setIsTTSPlaying(false);
                };
                
                ttsAudioRef.current.onended = () => {
                  setIsTTSPlaying(false);
                  
                  if (!isTextMode && !textOnly) {
                    // Add timeout to ensure state updates propagate
                    setTimeout(() => {
                      console.log('TTS (after audio submit) ended → start listening immediately');
                      // Reopen gate and quickly ignore any residual blips
                      allowRecognitionRef.current = true;
                      recognitionIgnoreUntilRef.current = Date.now() + 200;
                      
                      // Start listening automatically after TTS
                      console.log('Starting speech recognition after audio TTS ended');
                      startListeningForResponse();
                    }, 300); // Timeout to ensure state updates propagate
                  }
                };
                
                await ttsAudioRef.current.play().catch(() => {});
              } else {
                if (!isTextMode && !textOnly) {
                  setTimeout(() => {
                    console.log('No TTS response (audio submit), starting speech recognition...');
                    allowRecognitionRef.current = true;
                    recognitionIgnoreUntilRef.current = Date.now() + 200;
                    startListeningForResponse();
                  }, 300);
                }
              }
            } catch (err) {
              console.error('TTS fetch error:', err);
              if (!isTextMode && !textOnly) {
                setTimeout(() => {
                  console.log('TTS fetch error (audio submit), starting speech recognition...');
                  allowRecognitionRef.current = true;
                  recognitionIgnoreUntilRef.current = Date.now() + 200;
                  startListeningForResponse();
                }, 300);
              }
            }
          }

          // Check if interview should end (only for domain interviews with questions_remaining)
          if (remaining !== undefined && remaining <= 0) {
            toast.success('All questions completed! Interview ending...');
            setTimeout(() => handleEndInterview(), 1000);
            return; // Exit early to prevent further processing
          }
          } catch (err) {
            console.error('submit-audio failed', err);
            toast.error('Failed to submit audio');
          }
        } else {
          if (audioBlob.size === 0) {
            console.log('Empty audio blob, skipping upload and submit');
          } else {
            console.log('Skipping audio processing due to mode switching');
          }
        }
      };

      mediaRecorderRef.current = mediaRecorder;

      // Setup audio level monitoring
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);

      monitorAudioLevel();
    } catch (error) {
      console.error('Audio recording initialization failed:', error);
      toast.error("Audio recording initialization failed");
    }
  }, []); // Empty dependencies - function should be stable

  // Monitor audio level for visual feedback
  const monitorAudioLevel = useCallback(() => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      const checkLevel = () => {
        analyserRef.current!.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(average);

        if (isListening) {
          requestAnimationFrame(checkLevel);
        }
      };

      checkLevel();
    }
  }, [isListening]);

  // Initialize session, camera and microphone - only run once on mount
  useEffect(() => {
    // Initialize abort controller for API request cancellation
    abortControllerRef.current = new AbortController();
    
    const initializeMedia = async () => {
      if (isInitialized) {
        console.log('Interview already initialized, skipping...');
        return; // Prevent re-initialization
      }
      setIsInitialized(true);
      try {
        // Read session & first question from storage (set by DomainInterviewSetup1)
        const sId = Number(localStorage.getItem('interview_session_id'));
        const durationMinutes = Number(localStorage.getItem('duration_minutes')) || 5;
        const firstQ = localStorage.getItem('first_question') || "";
        const qId = Number(localStorage.getItem('interview_question_id')) || null;
        const qCount = Number(localStorage.getItem('question_count')) || 0;
        const dom = localStorage.getItem('domain') || "";
        const welcomeMsg = localStorage.getItem('welcome_message') || "Hello, Welcome Candidate!";
        const intType = getInterviewType();
        
        // Check if we already have a session running
        if (!sessionId) {
          const validSessionId = !isNaN(sId) ? sId : null;
          setSessionId(validSessionId);
          sessionIdRef.current = validSessionId;
          setTimeLeft(durationMinutes * 60);
          setCurrentQuestionText(firstQ);
          setCurrentQuestionId(qId);
          setCurrentQuestionNumber(1);
          currentQuestionNumberRef.current = 1;
          
          // For profile interviews, don't set question count (dynamic)
          if (intType === 'profile') {
            setTotalQuestions(0);
            setQuestionsRemaining(null);
          } else {
            setTotalQuestions(qCount || 0);
            setQuestionsRemaining(qCount || null);
          }
          
          setInterviewDomain(dom);
          setWelcomeMessage(welcomeMsg);
          setInterviewType(intType);
        }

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

        // Initialize speech recognition and audio recording
        console.log('Calling initialization functions...');
        if (!textOnly) {
          initializeSpeechRecognition();
          await initializeAudioRecording();
        }

        // Add a delay to ensure everything is ready before playing TTS
        await new Promise(resolve => setTimeout(resolve, 500));

        // Play TTS for welcome message and first question (from start-interview response) - only once
        // Use a more robust check to prevent duplicate calls
        const ttsKey = `tts_played_${sId}_${qId}`;
        const hasPlayedTTS = sessionStorage.getItem(ttsKey);
        
        if (sId && qId && !hasPlayedTTS) {
          sessionStorage.setItem(ttsKey, 'true'); // Prevent duplicate calls across re-renders
          setWelcomeTTSPlayed(true);
          try {
            // Stop any existing audio first
            if (ttsAudioRef.current) {
              ttsAudioRef.current.pause();
              ttsAudioRef.current = null;
            }
            
            console.log('Fetching welcome TTS for session:', sId, 'question:', qId);
                         const res = await fetch(`${API_BASE}/api/get-tts/${sId}/${qId}`, { 
               headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
               signal: abortControllerRef.current?.signal
             });
            if (res.ok) {
              const blob = await res.blob();
              console.log('Welcome TTS blob received, size:', blob.size);
              
              // Save welcome TTS to uploads
              const welcomeFile = new File([blob], `interview_welcome_s${sId}_q${qId}.mp3`, { type: 'audio/mpeg' });
              const welcomeForm = new FormData();
              welcomeForm.append('file', welcomeFile);
              welcomeForm.append('currentQuestion', 'welcome');
              await fetch('/api/upload', { 
                method: 'POST', 
                headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
                body: welcomeForm,
                signal: abortControllerRef.current?.signal
              });
              
              const url = URL.createObjectURL(blob);
              
              // Create new audio instance and add event listeners before playing
              const audio = new Audio();
              audio.src = url;
              audio.volume = mediaState.aiVolume ? 1 : 0;
              
              // Set up event listeners before playing
              audio.onplay = () => {
                setIsTTSPlaying(true);
                
                // Stop current audio recording if active
                if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                  try {
                    mediaRecorderRef.current.stop();
                    console.log('Stopped audio recording due to welcome TTS start');
                  } catch (error) {
                    console.error('Error stopping audio recording:', error);
                  }
                }
                
                // Stop speech recognition if active
                if (recognitionRef.current && isListening) {
                  try {
                    recognitionRef.current.stop();
                    console.log('Stopped speech recognition due to welcome TTS start');
                  } catch (error) {
                    console.error('Error stopping speech recognition:', error);
                  }
                }
                
                setIsListening(false);
                setIsWaitingForResponse(false);
              };
              
              audio.onpause = () => {
                setIsTTSPlaying(false);
              };
              
              audio.onended = () => {
                console.log('Welcome TTS ended, starting to listen...');
                setIsTTSPlaying(false);
                setInterviewStarted(true);
                
                if (!isTextMode && !textOnly) {
                  setTimeout(() => {
                    // Start listening immediately (no 1s disable), with tiny ignore window
                    allowRecognitionRef.current = true;
                    recognitionIgnoreUntilRef.current = Date.now() + 200;
                    
                    // Start listening automatically after welcome TTS
                    console.log('Starting speech recognition after welcome TTS ended');
                    startListeningForResponse();
                  }, 300); // Timeout to ensure state updates propagate
                }
              };
              
              audio.onerror = (err) => {
                console.error('Audio playback error:', err);
                setIsTTSPlaying(false);
                setInterviewStarted(true);
                if (!isTextMode && !textOnly) {
                  setTimeout(() => {
                    console.log('Welcome TTS error, starting speech recognition...');
                    allowRecognitionRef.current = true;
                    recognitionIgnoreUntilRef.current = Date.now() + 200;
                    startListeningForResponse();
                  }, 300);
                }
              };
              
              // Store reference and play
              ttsAudioRef.current = audio;
              console.log('Playing welcome TTS...');
              // Show welcome message toast
              toast.info("Welcome to your AI Interview!", {
                description: welcomeMsg,
                duration: 5000
              });
              await audio.play().catch((err) => {
                console.error('Error playing welcome TTS:', err);
                setIsTTSPlaying(false);
                setInterviewStarted(true);
                if (!isTextMode && !textOnly) {
                  setTimeout(() => {
                    console.log('Welcome TTS play error, starting speech recognition...');
                    allowRecognitionRef.current = true;
                    recognitionIgnoreUntilRef.current = Date.now() + 200;
                    startListeningForResponse();
                  }, 300);
                }
              });
                         } else {
               console.error('Failed to fetch welcome TTS, status:', res.status);
               setInterviewStarted(true);
              if (!isTextMode && !textOnly) {
                setTimeout(() => {
                  console.log('Failed to fetch welcome TTS, starting speech recognition...');
                  allowRecognitionRef.current = true;
                  recognitionIgnoreUntilRef.current = Date.now() + 200;
                  startListeningForResponse();
                }, 300);
              }
            }
                     } catch (e) {
             console.error('Error fetching welcome TTS:', e);
             setInterviewStarted(true);
            if (!isTextMode && !textOnly) {
              setTimeout(() => {
                console.log('Error fetching welcome TTS, starting speech recognition...');
                allowRecognitionRef.current = true;
                recognitionIgnoreUntilRef.current = Date.now() + 200;
                startListeningForResponse();
                }, 300);
            }
          }
                 } else if (sId && qId && welcomeTTSPlayed) {
           console.log('Welcome TTS already played, skipping...');
           setInterviewStarted(true);
          if (!isTextMode && !textOnly) {
            setTimeout(() => {
              console.log('Welcome TTS already played, starting speech recognition...');
              allowRecognitionRef.current = true;
              recognitionIgnoreUntilRef.current = Date.now() + 200;
              startListeningForResponse();
            }, 300);
          }
        } else {
          // setWelcomeTTSCompleted(true);
          setInterviewStarted(true);
          if (!isTextMode && !textOnly) {
            setTimeout(() => {
              console.log('No welcome TTS needed, starting speech recognition...');
              allowRecognitionRef.current = true;
              recognitionIgnoreUntilRef.current = Date.now() + 200;
              startListeningForResponse();
            }, 300);
          }
        }

      } catch (error) {
        toast.error("Failed to initialize camera and microphone");
      }
    };

    initializeMedia();

    return () => {
      // Cleanup on unmount
      clearAllTimers();
      
      // Cancel all pending API requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        console.log('Abort controller cleaned up on unmount');
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      // Clear TTS session storage on unmount for fresh starts
      const sessionId = sessionIdRef.current;
      const questionId = localStorage.getItem('interview_question_id');
      if (sessionId && questionId) {
        sessionStorage.removeItem(`tts_played_${sessionId}_${questionId}`);
      }
    };
  }, []); // Empty dependency array - only run once on mount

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

  // Timer countdown - auto-end when time reaches 0
  useEffect(() => {
    if (timeLeft > 0 && isRecording && !interviewCompleted && !isEnding) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !interviewCompleted) {
      console.log('Time limit reached, ending interview');
      toast.warning("Time limit reached!", {
        description: "The interview will now end automatically"
      });
      handleEndInterview();
    }
  }, [timeLeft, isRecording, handleEndInterview, interviewCompleted, isEnding]);

  // Auto-end interview when question limit is reached
  // Interview can end automatically in 3 ways:
  // 1. Time limit reached (timeLeft === 0)
  // 2. Questions remaining reaches 0 (handled in submit handlers)  
  // 3. Current question number exceeds total questions (handled here)
  useEffect(() => {
    if (currentQuestionNumber > totalQuestions && totalQuestions > 0 && !interviewCompleted && !isEnding) {
      console.log(`Question limit reached: ${currentQuestionNumber} > ${totalQuestions}`);
      toast.success("All questions completed! Interview ending automatically...", {
        description: "You have answered all the interview questions."
      });
      setTimeout(() => {
        handleEndInterview();
      }, 1500);
    }
  }, [currentQuestionNumber, totalQuestions, interviewCompleted, isEnding, handleEndInterview]);

  // No early cutoff watcher (kept for reference)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleCamera = () => {
    // Camera is always enabled - no toggle functionality
    return;
  };

  const toggleMicrophone = () => {
    // Microphone is always enabled - no toggle functionality
    return;
  };

  const toggleScreenShare = async () => {
    // Screen sharing is disabled - no functionality
    return;
  };

  const toggleAiVolume = () => {
    setMediaState(prev => ({ ...prev, aiVolume: !prev.aiVolume }));
    if (ttsAudioRef.current) {
      ttsAudioRef.current.volume = mediaState.aiVolume ? 0 : 1;
    }
    toast.info(mediaState.aiVolume ? "AI volume muted" : "AI volume unmuted");
  };

  // Always record video for analysis (regardless of user preference)
  useEffect(() => {
    // Check for recording option from localStorage (for user display only)
    const recordOption = localStorage.getItem('interview_record_option');
    let videoRecorder: MediaRecorder | null = null;
    let videoChunks: Blob[] = [];
    let videoStream: MediaStream | null = null;
    let audioRecorder: MediaRecorder | null = null;
    let audioChunks: Blob[] = [];

    async function startRecording() {
      try {
        // Always record video for backend analysis
        console.log('Starting video recording for analysis...');
        videoStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: true 
        });
        
        videoRecorder = new MediaRecorder(videoStream, { 
          mimeType: 'video/webm;codecs=vp8,opus' 
        });
        videoChunks = [];
        
        videoRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            videoChunks.push(event.data);
          }
        };
        
        videoRecorder.start(1000); // Collect data every second
        console.log('Video recording started successfully');
        
        // Also record audio separately if user preference says audio-only
        if (recordOption === 'audio' || recordOption === 'both') {
          const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioRecorder = new MediaRecorder(audioStream);
          audioChunks = [];
          audioRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunks.push(event.data);
            }
          };
          audioRecorder.start();
        }
      } catch (error) {
        console.error('Failed to start video recording:', error);
        toast.error('Failed to start interview recording.');
      }
    }

    async function stopRecording() {
      const uploads = async (file: File, label: string, isVideo: boolean = false) => {
        try {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('currentQuestion', 'full-session');
          const res = await fetch('/api/upload', { 
            method: 'POST', 
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
            body: fd,
            // signal: abortControllerRef.current?.signal
          });
          
          if (res.ok && isVideo) {
            const data = await res.json();
            // Store video info for later use in analysis
            if (data.fileUrl) {
              localStorage.setItem('interview_video_public_url', data.fileUrl);
              localStorage.setItem('interview_video_file_name', data.fileName);
              console.log('Video URL stored for analysis:', data.fileUrl);
              console.log('Video filename stored:', data.fileName);
            }
          }
          
          toast.success(`${label} saved to uploads`);
        } catch (err) {
          console.error(`Failed to save ${label}:`, err);
          toast.error(`Failed to save ${label} to uploads`);
        }
      };

      // Always stop and save video recording
      if (videoRecorder && videoRecorder.state !== 'inactive') {
        videoRecorder.onstop = async () => {
          const blob = new Blob(videoChunks, { type: 'video/webm' });
          const fileName = `interview_full_video_s${sessionIdRef.current}_${Date.now()}.webm`;
          const file = new File([blob], fileName, { type: 'video/webm' });
          await uploads(file, 'Full video', true);
        };
        videoRecorder.stop();
        if (videoStream) {
          videoStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
        }
      }
      
      // Stop audio recording if it was started
      if (audioRecorder && audioRecorder.state !== 'inactive') {
        audioRecorder.onstop = async () => {
          const blob = new Blob(audioChunks, { type: 'audio/webm' });
          const file = new File([blob], `interview_full_audio_${Date.now()}.webm`, { type: 'audio/webm' });
          await uploads(file, 'Full audio', false);
        };
        audioRecorder.stop();
      }
    }

    // Start recording on mount if needed
    startRecording();

    // Stop recording on interview end
    return () => {
      stopRecording();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300 overflow-y-auto">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-orange-500 to-yellow-500 shadow-lg border-b border-orange-300/50 sticky top-0 z-50">
        <div className="container mx-auto px-2 sm:px-4 py-2">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-sm sm:text-lg text-white">⭐</span>
              </div>
              <div>
                <h1 className="text-sm sm:text-lg font-bold text-white">Smart AI Interview</h1>
                <p className="text-xs text-white/80 hidden sm:block">Interview on: {interviewDomain}</p>
                <p className="text-xs text-white/80 sm:hidden">{interviewDomain}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1">
                <div className="text-xs text-white/80">Duration</div>
                <div className="font-bold text-xs sm:text-sm text-white">{hackathonDuration}</div>
              </div>

              {sessionId && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1">
                  <div className="text-xs text-white/80">ID</div>
                  <div className="font-bold text-xs sm:text-sm text-white">{sessionId}</div>
                </div>
              )}

              <div className={`bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1 ${shouldShowTimerWarning ? 'animate-pulse bg-red-500/30' : ''}`}>
                <div className="text-xs text-white/80">TIME</div>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Clock className={`w-3 h-3 sm:w-4 sm:h-4 text-white ${shouldShowTimerWarning ? 'text-red-200' : ''}`} />
                  <div className={`font-mono text-xs sm:text-sm font-bold ${shouldShowTimerWarning ? 'text-red-200 animate-pulse' : 'text-white'}`}>
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>

              {getInterviewType() !== 'profile' && totalQuestions > 0 && (
                <div className="bg-white/20 backdrop-blur-sm rounded-lg px-2 sm:px-3 py-1">
                  <div className="text-xs text-white/80">Q No.</div>
                  <div className="text-xs sm:text-sm font-bold text-white">
                    {currentQuestionNumber}/{totalQuestions}
                  </div>
                </div>
              )}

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

      {/* Main Interview Layout */}
      <div className="container mx-auto p-2 sm:p-4 min-h-[calc(100vh-120px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-4 min-h-[calc(100vh-120px)]">

          {/* Left Column - Candidate Video & Transcript */}
          <div className="space-y-2 sm:space-y-4 h-full">

            {/* Candidate Video Section */}
            <Card className="bg-white/90 shadow-xl border-0 overflow-hidden h-[60vh] sm:h-[75%]">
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
                        {isListening && (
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

                  {/* Silence Prompt */}
                  {showSilencePrompt && !isTextMode && (
                    <div className="absolute bottom-2 left-2 right-2 bg-yellow-500 text-yellow-900 px-2 py-1 rounded-lg text-xs font-medium text-center animate-pulse">
                      <span className="hidden sm:inline">Do you want to give an answer? Please speak if yes...</span>
                      <span className="sm:hidden">Speak if you want to answer...</span>
                    </div>
                  )}

                  {/* Interview Ending Notice */}
                  {(shouldEndInterview || isEnding) && (
                    <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                      <div className="text-center text-white">
                        <Clock className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2" />
                        <p className="font-medium text-sm sm:text-base">Interview Ending</p>
                        <p className="text-xs">Thank you for your participation</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Candidate Transcript */}
            <Card className="bg-white/90 shadow-xl border-0 h-[25vh] sm:h-[23%]">
              <div className="bg-gradient-to-r from-orange-400 to-yellow-400 p-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isListening && !isTextMode ? 'bg-white animate-pulse' : 'bg-white/60'}`}></div>
                    <span className="font-bold italic">Your Response</span>
                  </h3>
                  <div className="text-xs text-white/80 hidden sm:block">
                    {isTextMode ? "Text Mode" : "Live Transcription"}
                  </div>
                </div>
              </div>

              <div className="p-2 h-[calc(100%-36px)]">
                <div className="bg-orange-50 rounded-lg p-2 h-[calc(100%-40px)] shadow-inner overflow-y-auto">
                  {candidateTranscript ? (
                    <div>
                      <div className="text-xs text-orange-700 mb-1 uppercase tracking-wide font-semibold">
                        {isTextMode ? "Submitted" : (isListening ? "Speaking..." : "Complete")}
                      </div>
                      <p className={`text-orange-800 leading-relaxed text-xs sm:text-sm ${!isTextMode ? 'italic' : ''}`}>{candidateTranscript}</p>
                    </div>
                  ) : isEnding && isTTSPlaying ? (
                    <div>
                      <div className="text-xs text-green-700 mb-1 uppercase tracking-wide font-semibold">
                        Concluding Message
                      </div>
                      <p className="text-green-800 leading-relaxed text-xs sm:text-sm italic">
                        &quot;Thank you for participating in this interview! It was a pleasure getting to know you. Your responses have been saved and will be reviewed shortly. Have a great day!&quot;
                      </p>
                    </div>
                  ) : (
                    <div className="text-center text-orange-600 italic h-full flex items-center justify-center">
                      <div>
                        {shouldEndInterview || isEnding ? (
                          <p className="text-xs sm:text-sm text-red-600">Interview ending - responses disabled</p>
                        ) : isTextMode ? (
                          <>
                            <p className="text-xs sm:text-sm">Use text input below to respond...</p>
                            {textInactivityWarning && (
                              <p className="text-yellow-600 font-medium mt-2 text-xs animate-pulse">
                                Are you still there? Please continue typing...
                              </p>
                            )}
                          </>
                        ) : !welcomeTTSPlayed ? (
                          <>
                            <div className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="text-xs sm:text-sm">AI is introducing the interview...</p>
                            <p className="text-xs mt-1 text-gray-500">Please wait for the welcome message to complete</p>
                          </>
                        ) : isWaitingForResponse ? (
                          <>
                            <div className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                            <p className="text-xs sm:text-sm">Start Listening For Response...</p>
                            {showSilencePrompt && (
                              <p className="text-yellow-600 font-medium mt-1 text-xs">Do you want to answer? Please speak...</p>
                            )}
                          </>
                        ) : !interviewStarted ? (
                          <p className="text-xs sm:text-sm">Waiting to start...</p>
                        ) : isEnding && isTTSPlaying ? (
                          <p className="text-xs sm:text-sm text-green-600 font-medium">Playing concluding message...</p>
                        ) : (
                          <p className="text-xs sm:text-sm">Start Listening For Response...</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Recording Status */}
                <div className="mt-1 flex justify-between items-center">
                  <div className="text-xs text-brown-light">
                    Recordings: {audioRecordings.length + submittedTextResponses.length}
                  </div>
                  {isWaitingForResponse && !isTextMode && !shouldEndInterview && (
                    <div className="text-xs text-accent-foreground font-medium hidden sm:block">
                      {!hasUserSpoken ? "6s silence → prompt → 6s → next" : "5s silence to stop"}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - AI Interviewer & Text Input */}
          <div className="space-y-2 sm:space-y-4 h-full">

            {/* AI Interviewer */}
            <Card className="bg-white/90 shadow-xl border-0 h-[60vh] sm:h-[75%]">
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
                    onClick={toggleAiVolume}
                    className="text-white hover:bg-white/20 h-5 w-5 sm:h-6 sm:w-6 p-0"
                  >
                    {mediaState.aiVolume ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  </Button>
                </div>
              </div>

              <div className="p-2 sm:p-3 h-[calc(100%-36px)]">
                {/* Vertical Layout - AI Avatar on Top, Question Below */}
                <div className="flex flex-col h-full gap-2 sm:gap-3">
                  
                  {/* Upper Half - AI Avatar */}
                  <div className="h-3/5 flex flex-col">
                    <div className="relative flex-1 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-lg shadow-lg border-2 border-orange-200 overflow-hidden">
                      {/* Talking Video - shown when TTS is playing (including concluding message) */}
                      <video
                        ref={talkingVideoRef}
                        className={`w-full h-full object-cover shadow-lg ${isTTSPlaying && isEnding ? 'border-green-500' : 'border-accent'} ${isTTSPlaying ? 'block' : 'hidden'}`}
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

                      {/* Non-talking Video - shown when TTS is not playing */}
                      <video
                        ref={nonTalkingVideoRef}
                        className={`w-full h-full object-cover shadow-lg border-accent ${!isTTSPlaying ? 'block' : 'hidden'}`}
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
                      <div className={`absolute inset-0 w-full h-full bg-gradient-to-r from-primary to-brown-light flex items-center justify-center shadow-lg ${isTTSPlaying || !isTTSPlaying ? 'hidden' : 'block'}`}>
                        <div className="text-2xl sm:text-4xl text-white">🤖</div>
                      </div>

                      {/* Status Badge */}
                      <div className="absolute bottom-1 sm:bottom-2 left-1/2 transform -translate-x-1/2">
                        <div className={`text-xs px-2 py-1 rounded-full font-medium ${shouldEndInterview || isEnding ? 'bg-red-500 text-white' : 'bg-accent text-brown-dark'}`}>
                          {shouldEndInterview || isEnding ? 'ENDING' : (isTTSPlaying && isEnding ? 'CONCLUDING' : (isTTSPlaying ? 'SPEAKING' : 'LISTENING'))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Lower Half - Current Question */}
                  <div className="h-2/5 flex flex-col">
                    <div className="bg-orange-50 rounded-lg p-2 sm:p-3 shadow-inner flex-1 overflow-y-auto border border-orange-200">
                      <h4 className="text-xs font-semibold text-orange-700 mb-2">
                        {getInterviewType() === 'profile' || totalQuestions === 0
                          ? `Question ${currentQuestionNumber}:` 
                          : `Question ${currentQuestionNumber} of ${totalQuestions}:`
                        }
                      </h4>
                      <p className="text-brown-dark leading-relaxed text-left text-xs sm:text-sm font-bold">
                        {currentQuestionText}
                      </p>
                      {(shouldEndInterview || isEnding) && (
                        <div className="mt-2 sm:mt-3 p-2 bg-yellow-100 rounded-lg border border-yellow-300">
                          <p className="text-xs text-yellow-800 font-medium">
                            ⚠️ Interview ending due to time constraints
                          </p>
                        </div>
                      )}
                      {isEnding && isTTSPlaying && (
                        <div className="mt-2 sm:mt-3 p-2 bg-green-100 rounded-lg border border-green-300">
                          <p className="text-xs text-green-800 font-medium">
                            🎤 Playing concluding message...
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interview Progress - Outside the main flex container */}
              <div className="px-2 sm:px-3 pb-2 sm:pb-3">
                {getInterviewType() !== 'profile' && totalQuestions > 0 && (
                  <>
                    <div className="flex justify-between text-xs text-orange-600 mb-1">
                      <span>Progress</span>
                      <span>{currentQuestionNumber}/{totalQuestions}</span>
                    </div>
                    <div className="w-full bg-orange-200 rounded-full h-1 sm:h-1.5">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-yellow-500 h-1 sm:h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${totalQuestions > 0 ? (currentQuestionNumber / totalQuestions) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Text Input Section */}
            <Card className="bg-white/90 shadow-xl border-0 h-[25vh] sm:h-[23%]">
              <div className="bg-gradient-to-r from-orange-400 to-yellow-400 p-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                    <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Text Response Mode</span>
                    <span className="sm:hidden">Text Mode</span>
                  </h3>
                  <Button
                    variant={isTextMode ? "secondary" : "outline"}
                    size="sm"
                    onClick={toggleTextMode}
                    disabled={interviewCompleted || shouldEndInterview || isEnding}
                    className="h-5 sm:h-6 text-xs px-2 sm:px-3"
                  >
                    {isTextMode ? "ON" : "OFF"}
                  </Button>
                </div>
              </div>

              <div className="p-2 h-[calc(100%-36px)]">
                {isTextMode && !shouldEndInterview && !isEnding ? (
                  <div className="space-y-2 h-full">
                    <Textarea
                      value={textResponse}
                      onChange={(e) => setTextResponse(e.target.value)}
                      placeholder="Type your response here..."
                      className="resize-none h-[calc(100%-40px)] text-xs sm:text-sm"
                      disabled={interviewCompleted || shouldEndInterview || isEnding}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={handleTextSubmit}
                        disabled={!textResponse.trim() || interviewCompleted || shouldEndInterview || isEnding}
                        className="flex-1 h-6 sm:h-8 text-xs"
                      >
                        <Send className="w-3 h-3 mr-1" />
                        <span className="hidden sm:inline">Submit Response</span>
                        <span className="sm:hidden">Submit</span>
                      </Button>
                      <div className="text-xs text-muted-foreground flex items-center">
                        {textResponse.length}/1000
                      </div>
                    </div>
                    {textInactivityWarning && (
                      <div className="text-xs text-yellow-600 animate-pulse">
                        ⚠️ Please continue typing your response...
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-center">
                    <div className="text-muted-foreground">
                      <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2 opacity-50" />
                      {shouldEndInterview || isEnding ? (
                        <>
                          <p className="text-xs sm:text-sm text-red-600">Text mode disabled</p>
                          <p className="text-xs mt-1 text-red-500">Interview ending</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs sm:text-sm">Text mode is disabled</p>
                          <p className="text-xs mt-1">Toggle the switch to enable text input</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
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

export default ProfessionalInterview;
