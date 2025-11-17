"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StepIndicator } from "@/components/StepIndicator";
import { Clock, Briefcase, CheckCircle, AlertCircle } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
// ZegoCloudService import removed - only used in StreamingInterview

const DomainInterviewSetup1 = () => {
  // const navigate = useNavigate();
  const router = useRouter();
  const [duration, setDuration] = useState("");
  const [role, setRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [interviewData, setInterviewData] = useState(null);
  const [interviewMode, setInterviewMode] = useState<'free' | 'paid'>('free');

  // Configuration
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL;
  const AUTH_TOKEN = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  // Load interview mode from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('interviewMode') as 'free' | 'paid' | null;
      if (savedMode) {
        setInterviewMode(savedMode);
        // Auto-set duration to 5 minutes if in free trial mode
        if (savedMode === 'free') {
          setDuration('5');
        }
      } else {
        // Default to free mode with 5 minutes duration
        setInterviewMode('free');
        setDuration('5');
      }
    }
  }, []);

  const steps = [
    { id: 1, title: "Start", status: "completed" as const },
    { id: 2, title: "Interview Type", status: "completed" as const },
    { id: 3, title: "Domain Setup", status: "current" as const },
    { id: 4, title: "Permissions", status: "upcoming" as const },
    { id: 5, title: "Interview", status: "upcoming" as const },
  ];

  const timeOptions = [
    { value: "5", label: "5 minutes" },
    { value: "15", label: "15 minutes" },
    { value: "20", label: "20 minutes" },
    { value: "30", label: "30 minutes" },
    { value: "45", label: "45 minutes" },
    { value: "60", label: "1 hour" },
  ];

  // Define domain mapping for display purposes
  const DOMAIN_MAPPING = {
    'OS': 'Operating Systems',
    'DBMS': 'Database Management Systems',
    'Networks': 'Computer Networks'
  };

  // Role options now use codes as values but display full names
  const roleOptions = [
    { code: 'Networks', name: 'Computer Networks' },
    { code: 'DBMS', name: 'Database Management Systems' },
    { code: 'OS', name: 'Operating Systems' },
  ];

  const startInterview = async () => {
    setIsLoading(true);
    try {
      // Get user ID from token for interview_id generation
      const userData = localStorage.getItem('userData');
      const userId = userData ? JSON.parse(userData).userId || JSON.parse(userData).id : 'unknown';
      const interviewId = `${userId}_${Date.now()}`;

      // Create interview session using new backend API
      const response = await fetch(`${BASE_URL}/api/interview/session`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}` 
        },
        body: JSON.stringify({
          type: 'domain',
          role: role,
          duration: duration,
          interview_id: interviewId
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start interview');
      }

      setInterviewData(data);
      
      // Store interview session data in localStorage
      localStorage.setItem('domain', role);
      localStorage.setItem('duration_minutes', duration);
      localStorage.setItem('question_count', '10'); // Default question count for domain interviews
      
      // Store interview_type from API response (important for dynamic behavior)
      localStorage.setItem('interview_type', 'domain');
      
      // Store additional required information
      localStorage.setItem('type', 'domain');
      localStorage.setItem('duration', duration);
      localStorage.setItem('role', role);
      localStorage.setItem('interview_id', interviewId);
      
      // Store dynamic interview data from backend
      localStorage.setItem('first_question', data.first_question || "Hello! I'm your AI interviewer. Let's start with your interview. Please tell me about yourself.");
      localStorage.setItem('interview_instructions', data.instructions || '');
      
      // Initialize ZegoCloud service for video call
      try {
        // Store ZegoCloud configuration for later use
        const roomId = `interview_${interviewId}`;
        const userName = `User_${userId}`;
        
        localStorage.setItem('zego_room_id', roomId);
        localStorage.setItem('zego_user_id', userId);
        localStorage.setItem('zego_user_name', userName);
        
        console.log('ZegoCloud configuration stored:', {
          roomId,
          userId,
          userName
        });
      } catch (zegoError) {
        console.error('Error setting up ZegoCloud configuration:', zegoError);
        // Don't fail the interview setup if ZegoCloud fails
      }
      
      console.log('Interview data initialized with session from backend');
      toast.success("Interview session created successfully!");
      // Navigate to permissions setup before starting the interview
      router.push("/permissions-setup");
    } catch (error) {
      console.error('Error starting interview:', error);
      toast.error ("Failed to start interview session");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (!duration || !role) {
      toast.error("Please select both interview duration and role");
      return;
    }
    startInterview();
  };

  // After starting interview we immediately navigate to "/interview", so we skip the success card UI

  return (
      <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300">
        <StepIndicator steps={steps} currentStep={3} />

        <div className="flex items-center justify-center px-4 py-12">
          <Card className="w-full max-w-2xl bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-3xl font-bold text-gray-800">
                Domain Interview Setup
              </CardTitle>
              <p className="text-gray-600 mt-2">
                Configure your domain-based AI interview settings
              </p>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Interview Duration */}
              <div className="space-y-4">
                <Label className="text-gray-800 font-semibold flex items-center gap-2 text-lg">
                  <Clock className="w-5 h-5 text-orange-600" />
                  Interview Duration
                </Label>
                {interviewMode === 'free' ? (
                  <div className="space-y-2">
                    <div className="h-12 px-4 flex items-center justify-between rounded-md border-2 border-orange-300 bg-orange-50">
                      <span className="text-base font-medium text-gray-700">5 minutes (Free Trial)</span>
                      <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full">Free Trial Mode</span>
                    </div>
                    <p className="text-sm text-orange-600 font-medium">
                      🎁 Free Trial Mode: Interview duration is limited to 5 minutes. Switch to Paid Mode in the navbar for custom durations.
                    </p>
                  </div>
                ) : (
                  <>
                    <Select value={duration} onValueChange={setDuration}>
                      <SelectTrigger className="h-12 text-base border-orange-200 focus:border-orange-400 focus:ring-orange-400">
                        <SelectValue placeholder="Select interview duration" />
                      </SelectTrigger>
                      <SelectContent>
                        {timeOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-600">
                      Choose how long you want your interview session to be
                    </p>
                  </>
                )}
              </div>

              {/* Role/Domain */}
              <div className="space-y-4">
                <Label className="text-gray-800 font-semibold flex items-center gap-2 text-lg">
                  <Briefcase className="w-5 h-5 text-orange-600" />
                  Domain You&apos;re Applying For
                </Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="h-12 text-base border-orange-200 focus:border-orange-400 focus:ring-orange-400">
                    <SelectValue placeholder="Select your target role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.name}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-600">
                  This helps AI tailor questions specific to your target role
                </p>
              </div>

              {/* Next Button */}
              <div className="pt-6">
                <Button
                  
                    onClick={handleNext}
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Starting Interview...
                      </div>
                  ) : (
                      "Start Interview Session"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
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

export default DomainInterviewSetup1;