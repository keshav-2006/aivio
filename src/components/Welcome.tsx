"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StepIndicator } from "@/components/StepIndicator";
import { Play, ArrowLeft } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import { authStorage } from "@/lib/authStorage";

const Welcome = () => {
  // const navigate = useNavigate();
  const router = useRouter();

  const steps = [
    { id: 1, title: "Start", status: "current" as const },
    { id: 2, title: "Permissions", status: "upcoming" as const },
    { id: 3, title: "Terms", status: "upcoming" as const },
    { id: 4, title: "Test", status: "upcoming" as const },
    { id: 5, title: "Interview", status: "upcoming" as const },
  ];

  const handleGoToDashboard = () => {
    // Get user role from storage (checks both localStorage and sessionStorage)
    const userRole = authStorage.getItem('role');
    
    // Navigate to appropriate dashboard based on role
    switch(userRole) {
        case 'candidate':
            router.push('/candidate-dashboard');
            break;
        case 'recruiter':
            router.push('/recruiter-dashboard');
            break;
        case 'tpo':
            router.push('/tpo-dashboard');
            break;
        case 'admin':
            router.push('/admin');
            break;
        default:
            router.push('/dashboard');
            break;
    }
  };

  const handleBeginInterview = () => {
    router.push("/profile-builder");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300 overflow-x-hidden">
      {/* Go to Dashboard Button */}
      <div className="container mx-auto px-3 sm:px-4 pt-4 md:pt-6 flex justify-start">
        <Button
          onClick={handleGoToDashboard}
          className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base"
        >
          <ArrowLeft className="h-4 w-4 mr-0 max-[425px]:mr-0" />
          <span className="inline-block max-[425px]:hidden">Go to Dashboard</span>
        </Button>
      </div>

      <div className="mt-4 md:mt-6">
        <StepIndicator steps={steps} currentStep={1} />
      </div>

      <div className="flex items-center justify-center px-3 sm:px-4 py-8 md:py-12">
        <Card className="w-full max-w-2xl max-[1150px]:max-w-[90%] mx-auto px-4 sm:px-6 md:px-10 py-7 sm:py-9 md:py-11 text-center bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20 rounded-2xl hover:shadow-2xl transition-shadow duration-500">

          {/* Play Button */}
          <div className="mb-6 sm:mb-8 flex justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/30 hover:scale-105 md:hover:scale-110 hover:shadow-yellow-500/50 transition-transform duration-300 cursor-pointer">
              <Play className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 text-white drop-shadow-md ml-0.5" />
            </div>
          </div>

          {/* Welcome Text */}
          <div className="mb-8 sm:mb-10 space-y-4 sm:space-y-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl max-[1150px]:text-[1.9rem] font-bold text-gray-800 drop-shadow-sm mb-2 sm:mb-4 tracking-tight">
              Welcome to Your AI Interview
            </h1>
            <p className="text-sm sm:text-base md:text-lg max-[1150px]:text-[0.95rem] text-gray-600 leading-relaxed max-w-lg mx-auto">
              You&apos;ll be asked few questions. Take your time to think and answer clearly. You are advised to spend 2 minutes per question.
            </p>
          </div>

          {/* Begin Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleBeginInterview}
              className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base"
            >
              Begin Interview
            </Button>
          </div>
        </Card>
      </div>
    </div>

  );
};

export default Welcome;