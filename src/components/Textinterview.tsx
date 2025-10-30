"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, Send, Video, StopCircle, CheckCircle, User, Bot, AlertTriangle, Volume2, VolumeX } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Message {
  id: string;
  type: 'ai' | 'user';
  content: string;
  timestamp: Date;
}

const TextInterview = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Determine interview type from URL params or localStorage
  const getInterviewType = () => {
    const urlType = searchParams.get('type');
    const storageType = typeof window !== 'undefined' ? localStorage.getItem('interview_type') : null;
    const finalType = urlType || storageType || 'domain';
    console.log('Text Interview type determined:', finalType);
    return finalType;
  };

  const API_BASE = "https://interviewserver.skillara.asia";
  const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODljOGI0NTIwYjBhOTMwN2IyMTNiODIiLCJlbWFpbCI6InNvdXJhdm1pdHJhLm1haWxAZ21haWwuY29tIiwidXNlcm5hbWUiOiJzbV9pMnBsIiwicm9sZSI6ImNhbmRpZGF0ZSIsImNvbGxlZ2VOYW1lIjpudWxsLCJpYXQiOjE3NTYzMTU3OTIsImV4cCI6MTc1NjkyMDU5Mn0.MjiT44csT13IJEO1KvJJdQ8L8z0yorAlnASk6W-PmJw";

  // State management
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentQuestionNumber, setCurrentQuestionNumber] = useState(1);
  const [userAnswer, setUserAnswer] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewEnded, setInterviewEnded] = useState(false);
  const [aiVolume, setAiVolume] = useState(true);

  // Interview data
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(null);
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  const [interviewDomain, setInterviewDomain] = useState("");
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [questionsRemaining, setQuestionsRemaining] = useState<number | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Typing activity tracking
  const [isTyping, setIsTyping] = useState(false);
  const [typingWarning, setTypingWarning] = useState(false);

  // Initialize interview data from localStorage
  useEffect(() => {
    try {
      const sId = Number(localStorage.getItem('interview_session_id'));
      const durationMinutes = Number(localStorage.getItem('duration_minutes')) || 5;
      const firstQ = localStorage.getItem('first_question') || "";
      const qId = Number(localStorage.getItem('interview_question_id')) || null;
      const qCount = Number(localStorage.getItem('question_count')) || 0;
      const dom = localStorage.getItem('domain') || "";

      if (!sId || !firstQ) {
        console.error('Missing session data:', { sessionId: sId, firstQuestion: firstQ });
        toast.error('Missing interview session data. Please start a new interview.');
        setTimeout(() => router.push('/'), 3000);
        return;
      }

      setSessionId(sId);
      setTimeLeft(durationMinutes * 60);
      setCurrentQuestionText(firstQ);
      setCurrentQuestionId(qId);
      setInterviewDomain(dom);
      
      const interviewType = getInterviewType();
      if (interviewType === 'domain') {
        setTotalQuestions(qCount);
        setQuestionsRemaining(qCount);
      } else {
        setTotalQuestions(0); // Profile interviews have dynamic questions
        setQuestionsRemaining(null);
      }

      console.log('Text interview initialized:', { 
        sessionId: sId, 
        type: interviewType, 
        domain: dom, 
        duration: durationMinutes,
        firstQuestion: firstQ 
      });
      
    } catch (error) {
      console.error('Error initializing text interview:', error);
      toast.error('Failed to initialize interview data');
    }
  }, [router]); 
  
  useEffect(() => {
    if (sessionId && currentQuestionText && !interviewStarted && !interviewEnded) {
      console.log('Session data loaded, ready to start interview');
      // Small delay to ensure camera is ready
      setTimeout(() => {
        startInterview();
      }, 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, currentQuestionText, interviewStarted, interviewEnded]);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Ensure video plays and is visible
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play().then(() => {
              setShowCamera(true);
              console.log('Camera started and video playing successfully');
            }).catch(err => {
              console.error('Video play error:', err);
              setShowCamera(true); // Show anyway
            });
          }
        };
        
        // Fallback to show camera after a delay
        setTimeout(() => {
          setShowCamera(true);
        }, 1000);
      }
    } catch (error) {
      console.error('Camera initialization failed:', error);
      toast.error("Camera access denied or not available");
    }
  };

  // Start interview
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const startInterview = useCallback(async () => {
    if (!currentQuestionText || !sessionId || !currentQuestionId) {
      console.error('Missing data for interview start:', {
        question: currentQuestionText,
        sessionId: sessionId,
        questionId: currentQuestionId
      });
      toast.error('Missing interview data. Cannot start interview.');
      return;
    }

    console.log('Starting text interview...');
    setInterviewStarted(true);
    
    // Use welcome message from backend response stored in localStorage
    const welcomeMsg = localStorage.getItem('welcome_message');
    
    if (welcomeMsg) {
      // Display welcome message
      addMessage('ai', welcomeMsg);
      
      // Play welcome message TTS (only once)
      const ttsKey = `welcome_tts_played_${sessionId}`;
      const hasPlayedWelcomeTTS = sessionStorage.getItem(ttsKey);
      
      if (!hasPlayedWelcomeTTS) {
        sessionStorage.setItem(ttsKey, 'true');
        console.log('Playing welcome message TTS...');
        
        try {
          await playTTS(welcomeMsg, true);
          console.log('Welcome TTS completed');
        } catch (error) {
          console.error('Welcome TTS failed:', error);
        }
      }
      
      // Add first question after welcome message TTS completes
      setTimeout(() => {
        addMessage('ai', currentQuestionText);
        console.log('Displaying first question:', currentQuestionText);
        playTTS(currentQuestionText, false);
        console.log('First question displayed, waiting for user input...');
      }, hasPlayedWelcomeTTS ? 1000 : 4000); // Longer delay if TTS is playing
    } else {
      // No welcome message, just show first question
      addMessage('ai', currentQuestionText);
      playTTS(currentQuestionText, false);
      console.log('First question displayed, waiting for user input...');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, currentQuestionId, currentQuestionText, aiVolume]);

  // Add message to chat
  const addMessage = (type: 'ai' | 'user', content: string) => {
    const message: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, message]);
  };

  // Play TTS
  const playTTS = async (text: string, isWelcome: boolean = false) => {
    if (!sessionId || !currentQuestionId) {
      console.error('Cannot play TTS - missing session data:', { sessionId, currentQuestionId });
      return;
    }
    
    try {
      console.log('Fetching TTS for:', isWelcome ? 'welcome message' : 'question', currentQuestionId);
      
      const res = await fetch(`${API_BASE}/api/get-tts/${sessionId}/${currentQuestionId}`, {
        headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }
      });
      
      if (res.ok) {
        const blob = await res.blob();
        console.log('TTS blob received, size:', blob.size);
        
        // Save TTS to uploads
        const ttsFile = new File([blob], `text_interview_tts_s${sessionId}_q${currentQuestionId}.mp3`, { type: 'audio/mpeg' });
        const ttsForm = new FormData();
        ttsForm.append('file', ttsFile);
        ttsForm.append('currentQuestion', isWelcome ? 'welcome' : String(currentQuestionId));
        await fetch('/api/upload', { 
          method: 'POST', 
          headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }, 
          body: ttsForm 
        });
        
        const url = URL.createObjectURL(blob);
        
        if (ttsAudioRef.current) {
          ttsAudioRef.current.pause();
        }
        
        const audio = new Audio();
        audio.src = url;
        audio.volume = aiVolume ? 1 : 0;
        ttsAudioRef.current = audio;
        
        console.log('Playing TTS audio for:', isWelcome ? 'welcome' : 'question');
        
        return new Promise((resolve) => {
          audio.onended = () => {
            console.log('TTS playback completed for:', isWelcome ? 'welcome' : 'question');
            resolve(undefined);
          };
          
          audio.onerror = (err) => {
            console.error('TTS playback error:', err);
            resolve(undefined);
          };
          
          audio.play().catch(err => {
            console.error('TTS play failed:', err);
            resolve(undefined);
          });
        });
      } else {
        console.error('TTS fetch failed, status:', res.status);
      }
    } catch (error) {
      console.error('TTS fetch error:', error);
    }
  };

  // Handle typing activity
  const handleTypingActivity = () => {
    setIsTyping(true);
    setTypingWarning(false);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  // Submit answer
  const submitAnswer = async () => {
    if (!userAnswer.trim()) {
      toast.error("Please enter your answer");
      return;
    }

    if (!sessionId) {
      toast.error("Session not found");
      return;
    }

    setIsLoading(true);
    
    try {
      // Add user message to chat
      addMessage('user', userAnswer.trim());
      const answer = userAnswer.trim();
      setUserAnswer("");

      // Prepare form data
      const fd = new FormData();
      fd.append('session_id', String(sessionId));
      
      const interviewType = getInterviewType();
      const isProfileInterview = interviewType === 'profile';
      // Unified payload: backend expects only 'session_id' and 'answer'
      fd.append('answer', answer);

      // Submit to appropriate endpoint
      const submitUrl = isProfileInterview 
        ? `${API_BASE}/api/profile/submit-text`
        : `${API_BASE}/api/time/submit-text`;

      console.log('Submitting text to:', submitUrl, 'Type:', interviewType);

      const res = await fetch(submitUrl, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
        body: fd
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit answer');

      console.log('Submit text response:', data);

      // Handle response data
      const nextQText = data.next_question as string;
      const nextQId = data.question_id as number;
      const remaining = data.questions_remaining;
      const score = data.score;
      const technicalLevel = data.technical_level;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const receivedAnswer = data.received_answer;

      // Log evaluation results
      if (score !== undefined) {
        console.log('Question evaluation - Score:', score, 'Level:', technicalLevel);
        toast.success(`Answer evaluated: ${technicalLevel} (Score: ${score})`);
      }

      // Update question state
      setCurrentQuestionText(nextQText);
      setCurrentQuestionId(nextQId);
      setCurrentQuestionNumber(prev => prev + 1);
      
      // Only update questions remaining for domain interviews
      if (remaining !== undefined) {
        setQuestionsRemaining(remaining);
      }

      // Check if interview should end (domain interviews only)
      if (remaining !== undefined && remaining <= 0) {
        toast.success('All questions completed! Interview ending...');
        setTimeout(() => handleEndInterview(), 1000);
        return;
      }

      // Add next question to chat and play TTS
      setTimeout(() => {
        addMessage('ai', nextQText);
        console.log('Displaying next question:', nextQText);
        playTTS(nextQText, false);
      }, 1500);

    } catch (error) {
      console.error('Submit answer error:', error);
      toast.error('Failed to submit answer');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle interview end
  const handleEndInterview = useCallback(async () => {
    if (interviewEnded) return;

    console.log('Ending text interview...');
    setInterviewEnded(true);
    setIsLoading(false);

    // Stop all audio
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current = null;
    }

    // Stop camera
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    // Call end interview API
    try {
      if (sessionId) {
        const fd = new FormData();
        fd.append('session_id', String(sessionId));
        await fetch(`${API_BASE}/api/end-interview`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` },
          body: fd
        });
        console.log('End interview API called successfully');
      }
    } catch (error) {
      console.error('End interview API failed:', error);
    }

    // Show completion message
    toast.success("Interview completed successfully!", {
      description: "Thank you for your participation. Redirecting to thank you page...",
      duration: 5000
    });

    // Navigate to thank you page
    setTimeout(() => {
      router.push("/Thankyou");
    }, 3000);
  }, [sessionId, router, interviewEnded]);

  // Handle time up
  const handleTimeUp = useCallback(() => {
    if (!interviewEnded) {
      toast.warning("Time limit reached! Interview ending...");
      handleEndInterview();
    }
  }, [interviewEnded, handleEndInterview]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0 && interviewStarted && !interviewEnded) {
      const timer = setTimeout(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            console.log('Timer reached 0, ending interview...');
            handleTimeUp();
            return 0;
          }
          return newTime;
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, interviewStarted, interviewEnded, handleTimeUp]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Initialize camera on mount
  useEffect(() => {
    console.log('Initializing camera...');
    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
      }
    };
  }, []); // Only run once on mount

  const interviewType = getInterviewType();
  const isProfileInterview = interviewType === 'profile';

  return (
    <div className="h-screen bg-gradient-to-br from-yellow-light to-background overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-brown-light shadow-sm border-b border-accent/30">
        <div className="container mx-auto px-4 py-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                <span className="text-lg text-brown-dark">📝</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-primary-foreground">Text Interview</h1>
                <p className="text-xs text-primary-foreground/80">
                  {isProfileInterview ? 'Profile-based' : 'Domain-based'} Interview: {interviewDomain}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-accent/20 backdrop-blur-sm rounded-lg px-3 py-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-foreground" />
                  <div className="font-mono text-sm font-bold text-primary-foreground">
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>

              {!isProfileInterview && totalQuestions > 0 && (
                <div className="bg-accent/20 backdrop-blur-sm rounded-lg px-3 py-1">
                  <div className="text-sm font-bold text-primary-foreground">
                    {currentQuestionNumber} / {totalQuestions}
                  </div>
                </div>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAiVolume(!aiVolume)}
                className="text-primary-foreground hover:bg-white/20 h-8 w-8 p-0"
              >
                {aiVolume ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>

              <Button
                variant="destructive"
                onClick={handleEndInterview}
                size="sm"
                disabled={interviewEnded}
              >
                <StopCircle className="w-4 h-4 mr-1" />
                End Interview
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto p-4 h-[calc(100vh-70px)]">
        <div className="grid lg:grid-cols-3 gap-4 h-full">
          
          {/* Camera Section */}
          <div className="lg:col-span-1">
            <Card className="h-full bg-card shadow-lg border-0">
              <div className="bg-gradient-to-r from-brown-light to-primary p-3">
                <h3 className="text-sm font-semibold text-primary-foreground flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  Candidate Video
                </h3>
              </div>
              <CardContent className="p-4 h-[calc(100%-48px)]">
                <div className="relative h-full">
                  {showCamera && streamRef.current ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover rounded-lg"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                  ) : (
                    <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          {showCamera ? 'Loading camera...' : 'Camera initializing...'}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {interviewStarted && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                      RECORDING
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Section */}
          <div className="lg:col-span-2">
            <Card className="h-full bg-card shadow-lg border-0">
              <div className="bg-gradient-to-r from-primary to-brown-light p-3">
                <h3 className="text-sm font-semibold text-primary-foreground flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  Interview Conversation
                </h3>
              </div>
              
              <CardContent className="p-0 h-[calc(100%-48px)] flex flex-col">
                {/* Messages */}
                <div 
                  ref={chatContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                >
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          message.type === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {message.type === 'ai' ? (
                            <Bot className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          ) : (
                            <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          )}
                          <div>
                            <p className="text-sm leading-relaxed">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-muted p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Bot className="w-4 h-4" />
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                          <span className="text-sm text-muted-foreground">Processing your answer...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="border-t p-4">
                  <div className="space-y-3">
                    <Textarea
                      value={userAnswer}
                      onChange={(e) => {
                        setUserAnswer(e.target.value);
                        handleTypingActivity();
                      }}
                      placeholder="Type your answer here..."
                      className="min-h-[100px] resize-none"
                      disabled={isLoading || interviewEnded}
                    />
                    
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-muted-foreground">
                        {userAnswer.length}/1000 characters
                        {isTyping && (
                          <span className="ml-2 text-green-600">
                            ✓ Typing...
                          </span>
                        )}
                      </div>
                      
                      <Button
                        onClick={submitAnswer}
                        disabled={!userAnswer.trim() || isLoading || interviewEnded}
                        className="flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Submit Answer
                      </Button>
                    </div>

                    {typingWarning && (
                      <div className="text-xs text-orange-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Please continue typing your response...
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* End Dialog */}
      <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Interview Completed
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Thank you for completing the text interview!</p>
            <p className="text-sm text-muted-foreground">
              Your responses have been recorded and will be analyzed.
            </p>
            <Button onClick={() => router.push("/Thankyou")} className="w-full">
              Continue to Results
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TextInterview;