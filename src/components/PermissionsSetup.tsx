"use client";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { StepIndicator } from "@/components/StepIndicator";
import { Mic, Monitor, CheckCircle, XCircle, AlertTriangle, Volume2, Video } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import ZegoRoomSetupModal from "@/components/ZegoRoomSetupModal";
// ZegoCloudService import removed - only used in StreamingInterview

const PermissionsSetup = () => {
  const router = useRouter();
  // const navigate = useNavigate();
  const [permissions, setPermissions] = useState({
    microphone: false,
    screenShare: false
  });
  const [testing, setTesting] = useState({
    microphone: false
  });
  const [testResults, setTestResults] = useState({
    microphone: null as boolean | null
  });
  const [showMicModal, setShowMicModal] = useState(false);
  // Interview mode selection popup removed
  const [micLevel, setMicLevel] = useState(0);
  const [videoQuality, setVideoQuality] = useState<1 | 2 | 3 | 4>(2);
  
  // ZegoCloud Room Setup Modal state
  const [showZegoModal, setShowZegoModal] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  // Determine interview type to show correct steps
  const interviewType = typeof window !== 'undefined' 
    ? (localStorage.getItem('interview_type') || localStorage.getItem('type') || 'domain')
    : 'domain';
  
  const isProfileBased = interviewType === 'profile';
  
  const steps = isProfileBased
    ? [
        { id: 1, title: "Start", status: "completed" as const },
        { id: 2, title: "Interview Type", status: "completed" as const },
        { id: 3, title: "Profile", status: "completed" as const },
        { id: 4, title: "Permissions", status: "current" as const },
        { id: 5, title: "Interview", status: "upcoming" as const },
      ]
    : [
        { id: 1, title: "Start", status: "completed" as const },
        { id: 2, title: "Interview Type", status: "completed" as const },
        { id: 3, title: "Permissions", status: "current" as const },
        { id: 4, title: "Interview", status: "upcoming" as const },
      ];


  const startMicrophoneTest = async () => {
    setTesting(prev => ({ ...prev, microphone: true }));
    try {
      console.log("Starting microphone test...");
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      
      console.log("Got microphone stream:", stream);
      
      // Set up audio context for level monitoring
      audioContextRef.current = new ((window as Window & typeof globalThis).AudioContext || (window as Window & typeof globalThis).AudioContext)();
      
      // Resume audio context if suspended
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 512;
      analyserRef.current.smoothingTimeConstant = 0.8;
      
      const microphone = audioContextRef.current.createMediaStreamSource(stream);
      microphone.connect(analyserRef.current);
      
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      streamRef.current = stream;
      setShowMicModal(true);
      
      console.log("Audio context setup complete, starting level monitoring...");
      
      // Monitor audio levels
      const updateAudioLevel = () => {
        if (analyserRef.current && streamRef.current) {
          // Use getByteTimeDomainData for better real-time response
          analyserRef.current.getByteTimeDomainData(dataArray);
          
          // Calculate RMS (Root Mean Square) for better audio level detection
          let rms = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const sample = (dataArray[i] - 128) / 128; // Convert to -1 to 1 range
            rms += sample * sample;
          }
          rms = Math.sqrt(rms / dataArray.length);
          
          // Convert to a more usable scale (0-100)
          const level = Math.min(100, rms * 500);
          console.log("Microphone level:", level);
          setMicLevel(level);
          
          if (streamRef.current) {
            animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
          }
        }
      };
      
      // Start monitoring after a short delay
      setTimeout(updateAudioLevel, 100);
      
    } catch (error) {
      console.error("Microphone error:", error);
      setTestResults(prev => ({ ...prev, microphone: false }));
      toast.error("Microphone access denied or not available");
      setTesting(prev => ({ ...prev, microphone: false }));
    }
  };

  const confirmMicrophoneAccess = () => {
    setPermissions(prev => ({ ...prev, microphone: true }));
    setTestResults(prev => ({ ...prev, microphone: true }));
    setShowMicModal(false);
    setTesting(prev => ({ ...prev, microphone: false }));
    
    // Stop the stream and audio monitoring
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    toast.success("Microphone access granted!");
  };

  const cancelMicrophoneTest = () => {
    setShowMicModal(false);
    setTesting(prev => ({ ...prev, microphone: false }));
    
    // Stop the stream and audio monitoring
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const requestScreenSharePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setPermissions(prev => ({ ...prev, screenShare: true }));
      toast.success("Screen share permission granted!");
      // Stop the stream immediately as this is just a permission test
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error("Screen share error:", error);
      toast.error("Screen share access denied");
    }
  };

  const handleStartInterview = async () => {
    if (!permissions.microphone) {
      toast.error("Microphone permission is required for the interview");
      return;
    }
    
    // Check and remove Cloudinary URLs from localStorage if present
    const cloudinaryUrls = localStorage.getItem('cloudinary_urls');
    if (cloudinaryUrls) {
      console.log('🧹 Removing previous Cloudinary URLs from localStorage...');
      localStorage.removeItem('cloudinary_urls');
      console.log('✅ Cloudinary URLs cleared from localStorage');
    }
    
    // Store video quality preference
    localStorage.setItem('zego_video_quality', videoQuality.toString());
    
    // Prepare ZegoCloud configuration
    try {
      const roomId = localStorage.getItem('zego_room_id');
      const userId = localStorage.getItem('zego_user_id');
      const userName = localStorage.getItem('zego_user_name');
      
      if (roomId && userId && userName) {
        console.log('🎥 ZegoCloud configuration ready, showing setup modal...');
        localStorage.setItem('zego_initialized', 'true');
        
        // Prepare interview session data for later use
        const interviewType = localStorage.getItem('interview_type') || 'domain';
        const type = localStorage.getItem('type') || interviewType;
        const duration = localStorage.getItem('duration') || '30';
        const role = localStorage.getItem('role') || '';
        const interviewId = localStorage.getItem('interview_id') || '';
        const interviewSessionData = {
          type,
          duration,
          role,
          interview_id: interviewId,
          interview_type: interviewType
        };
        localStorage.setItem('interviewSessionData', JSON.stringify(interviewSessionData));
        
        // Show ZegoCloud Room Setup Modal instead of direct navigation
        setShowZegoModal(true);
        
      } else {
        throw new Error('ZegoCloud configuration not found');
      }
    } catch (error) {
      console.error('Error preparing ZegoCloud setup:', error);
      toast.error("ZegoCloud configuration missing. Please try again.");
    }
  };

  // Handle ZegoCloud modal continue to interview
  const handleZegoModalContinue = () => {
    setShowZegoModal(false);
    
    // Get interview session data
    const interviewSessionData = JSON.parse(localStorage.getItem('interviewSessionData') || '{}');
    const type = interviewSessionData.type || 'domain';
    
    console.log('🎬 Continuing to interview with ZegoCloud setup complete');
    toast.success("Proceeding to interview with video service ready!");
    
    // Navigate to interview page
    router.push(`/interview?type=${type}`);
  };

  // Handle ZegoCloud modal close
  const handleZegoModalClose = () => {
    setShowZegoModal(false);
    console.log('❌ ZegoCloud setup cancelled');
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleModeSelection = async (mode: 'text' | 'voice') => {
    const interviewType = localStorage.getItem('interview_type') || 'domain';
    const type = localStorage.getItem('type') || interviewType;
    const duration = localStorage.getItem('duration') || '30';
    const role = localStorage.getItem('role') || '';
    const interviewId = localStorage.getItem('interview_id') || '';
    
    // Store interview session data for the streaming component
    const interviewSessionData = {
      type,
      duration,
      role,
      interview_id: interviewId,
      interview_type: interviewType
    };
    
    // Store the complete session data
    localStorage.setItem('interviewSessionData', JSON.stringify(interviewSessionData));
    
    if (mode === 'voice') {
      // Navigate with query parameter to indicate interview type
      router.push(`/interview?type=${type}`);
    } else {
      // Navigate to text interview with query parameter
      router.push(`/text-interview?type=${type}`);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup streams when component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const getStatusIcon = (status: boolean | null, isRequired = false) => {
    if (status === true) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (status === false) return <XCircle className="w-5 h-5 text-red-500" />;
    if (isRequired) return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    return <div className="w-5 h-5 rounded-full border-2 border-muted-foreground" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300">
      <StepIndicator steps={steps} currentStep={isProfileBased ? 4 : 3} />
      
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl space-y-8">
          {/* Permissions Card */}
          <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-3xl font-bold text-gray-800">
                Setup Permissions & Test Equipment
              </CardTitle>
              <p className="text-gray-600 mt-2">
                Allow permissions and test your camera and microphone before the interview
              </p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Permission Items */}
              <div className="grid gap-6">
                {/* Microphone Permission */}
                <div className="flex items-center justify-between p-4 rounded-lg border border-orange-200 hover:bg-orange-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                      <Mic className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">Microphone Access</h3>
                      <p className="text-sm text-gray-600">Required for audio responses</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusIcon(testResults.microphone, true)}
                    <Button
                      variant={permissions.microphone ? "secondary" : "default"}
                      onClick={startMicrophoneTest}
                      disabled={testing.microphone}
                      className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg"
                    >
                      {testing.microphone ? "Testing..." : permissions.microphone ? "Test Again" : "Grant & Test"}
                    </Button>
                  </div>
                </div>

                {/* Screen Share Permission */}
                <div className="flex items-center justify-between p-4 rounded-lg border border-orange-200 hover:bg-orange-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                      <Monitor className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">Screen Share (Optional)</h3>
                      <p className="text-sm text-gray-600">For coding or presentation tasks</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusIcon(permissions.screenShare ? true : null)}
                    <Button
                      variant={permissions.screenShare ? "secondary" : "outline"}
                      onClick={requestScreenSharePermission}
                      className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400"
                    >
                      {permissions.screenShare ? "Granted" : "Grant Access"}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Video Quality Selection */}
              <div className="space-y-4 mt-6 p-4 rounded-lg border border-orange-200 bg-orange-50/50">
                <Label className="text-gray-800 font-semibold flex items-center gap-2 text-lg">
                  <Video className="w-5 h-5 text-orange-600" />
                  Video Quality
                </Label>
                <Select value={videoQuality.toString()} onValueChange={(value) => setVideoQuality(parseInt(value) as 1 | 2 | 3 | 4)}>
                  <SelectTrigger className="h-12 text-base border-orange-200 focus:border-orange-400 focus:ring-orange-400">
                    <SelectValue placeholder="Select video quality" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Low Quality (320×240, 15fps, 300kbps)</SelectItem>
                    <SelectItem value="2">Medium Quality (640×480, 15fps, 800kbps)</SelectItem>
                    <SelectItem value="3">High Quality (1280×720, 20fps, 1500kbps)</SelectItem>
                    <SelectItem value="4">Custom Quality (Optimized)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-orange-700">
                  Choose video quality for the interview. Higher quality requires better internet connection.
                </p>
              </div>


            </CardContent>
          </Card>


          {/* Microphone Test Modal */}
          <Dialog open={showMicModal} onOpenChange={setShowMicModal}>
            <DialogContent className="max-w-md bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 border-2 border-orange-200 shadow-xl">
              <DialogHeader>
                <DialogTitle className="text-orange-900 font-bold text-xl">Microphone Test</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 text-center">
                <div className="flex items-center justify-center">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 bg-orange-200/30 rounded-full"></div>
                    <div 
                      className="absolute inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full transition-all duration-100"
                      style={{ 
                        transform: `scale(${Math.min(1, micLevel / 50)})`,
                        opacity: Math.min(1, micLevel / 30)
                      }}
                    ></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Volume2 className="w-8 h-8 text-orange-700" />
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-orange-700 font-medium mb-2">
                    Speak into your microphone to test the audio levels
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-orange-600">Quiet</span>
                    <Progress value={Math.min(100, (micLevel / 100) * 100)} className="w-32" />
                    <span className="text-xs text-orange-600">Loud</span>
                  </div>
                </div>
                <div className="flex gap-3 justify-center">
                  <Button 
                    variant="outline" 
                    onClick={cancelMicrophoneTest} 
                    className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 transition-all duration-300"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={confirmMicrophoneAccess} 
                    className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Confirm & Grant Access
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>


          {/* Important Instructions Section */}
          <Card className="bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 border-2 border-orange-200 shadow-xl">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl font-bold text-orange-900">
                Important Instructions
              </CardTitle>
              <p className="text-orange-700 mt-2">
                Critical information for a successful AI interview experience
              </p>
            </CardHeader>
            
            <CardContent className="p-8">
              <div className="relative group rounded-xl overflow-hidden shadow-xl border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-yellow-50">
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-400/30 to-yellow-400/30 rounded-xl blur opacity-30 pointer-events-none"></div>
                <div className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                      <AlertTriangle className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-orange-800 tracking-wide">Important: Pre-Interview Checklist</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-2 pl-2 text-base font-medium">
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Grant Permissions – <span className="font-normal">Allow camera and microphone access.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Test Your Equipment – <span className="font-normal">Check your camera, microphone, and speakers.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Ensure Good Lighting – <span className="font-normal">Sit in a well-lit space so your face is visible.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Check Your Internet – <span className="font-normal">Use a stable connection.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Minimize Distractions – <span className="font-normal">Choose a quiet, interruption-free environment.</span></li>
                    {/* <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Prepare Your Materials – <span className="font-normal">Keep your resume and any reference documents handy.</span></li> */}
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Engage with the Camera – <span className="font-normal">Maintain eye contact and speak clearly.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Maintain Proper Posture – <span className="font-normal">Sit upright and stay attentive</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Dress Formally – <span className="font-normal">Wear neat and professional attire.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Think Before You Answer – <span className="font-normal">Take a moment to organize your thoughts.</span></li>
                    <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Note Your Interview ID – <span className="font-normal">Please note your Interview ID for downloading the report in future.</span></li>
                    {/* <li className="transition-all duration-200 rounded-lg px-3 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 hover:text-orange-900 hover:scale-[1.02] cursor-pointer">Answer Promptly – <span className="font-normal">Don't wait for more than 5 seconds while answering the question (otherwise bot will jump to next question).</span></li> */}
                  </ol>
                </div>
                <div className="absolute inset-0 pointer-events-none group-hover:opacity-100 opacity-0 transition-opacity duration-300">
                  <div className="rounded-xl border-2 border-orange-400 animate-pulse"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Do's and Don'ts Section */}
          <Card className="bg-gradient-card backdrop-blur shadow-medium border-0 overflow-hidden">
            <CardHeader className="text-center pb-6 bg-gradient-to-r from-primary/5 to-accent/5">
              <CardTitle className="text-2xl font-bold text-foreground">
                Interview Guidelines
              </CardTitle>
              <p className="text-muted-foreground mt-2">
                Follow these guidelines for a successful AI interview experience
              </p>
            </CardHeader>
            
            <CardContent className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Do's Section */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl blur opacity-20"></div>
                  <div className="relative bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-2xl p-6 border border-green-200/50 dark:border-green-800/50">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-green-800 dark:text-green-200">
                          Best Practices
                        </h3>
                        <p className="text-sm text-green-600 dark:text-green-400">
                          Recommended actions
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        "Maintain eye contact with the camera",
                        "Maintain an upright sitting posture",
                        "Wear formal attire",
                        "Speak clearly and at a moderate pace",
                        "Keep your background clean and professional",
                        "Ensure good lighting on your face",
                       
                        "Take your time to think before answering",
                        "Stay calm and confident throughout"
                      ].map((item, index) => (
                        <div key={index} className="flex items-start gap-3 group hover:bg-green-100/50 dark:hover:bg-green-900/20 rounded-lg p-3 transition-colors">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 group-hover:scale-125 transition-transform"></div>
                          <span className="text-sm text-green-700 dark:text-green-300 leading-relaxed font-medium">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Don'ts Section */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-rose-500 rounded-2xl blur opacity-20"></div>
                  <div className="relative bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30 rounded-2xl p-6 border border-red-200/50 dark:border-red-800/50">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center shadow-lg">
                        <XCircle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-red-800 dark:text-red-200">
                          Avoid These Actions
                        </h3>
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Things to avoid
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        "Don't change browser tabs during interview",
                        "Don't use your phone or other devices",
                        "Don't interrupt the AI when it's speaking",
                        "Don't look away from the camera frequently",
                        "Don't have distracting noise in background",
                        "Don't rush through your answers",
                        "Don't forget to test your equipment first",
                        "Don’t lean or move unnecessarily during the Interview"
                      ].map((item, index) => (
                        <div key={index} className="flex items-start gap-3 group hover:bg-red-100/50 dark:hover:bg-red-900/20 rounded-lg p-3 transition-colors">
                          <div className="w-2 h-2 bg-red-500 rounded-full mt-2 group-hover:scale-125 transition-transform"></div>
                          <span className="text-sm text-red-700 dark:text-red-300 leading-relaxed font-medium">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Start Interview Button - Extra Highlighted & Big */}
          <div className="flex flex-col items-center justify-center mt-8 mb-8">
            <Button
              variant="default"
              size="lg"
              onClick={handleStartInterview}
              disabled={!permissions.microphone}
              className="min-w-[340px] min-h-[70px] text-2xl font-bold bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-600 border-2 border-yellow-400 shadow-xl hover:from-orange-600 hover:to-yellow-600 hover:border-orange-500 transition-all duration-300"
            >
              Continue to Interview
            </Button>
            {!permissions.microphone && (
              <p className="text-lg text-orange-600 mt-4 font-semibold">
                Please grant microphone permission to continue
              </p>
            )}
          </div>
        </div>
      </div>
      
      {/* Sonner Toast Container */}
      {/* ZegoCloud Room Setup Modal */}
      <ZegoRoomSetupModal
        isOpen={showZegoModal}
        onClose={handleZegoModalClose}
        onContinue={handleZegoModalContinue}
      />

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

const Index = () => {
  return <PermissionsSetup />;
};

export default Index;
