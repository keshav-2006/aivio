"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StepIndicator } from "@/components/StepIndicator";
import { User, Code, ArrowRight } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";

const InterviewType = () => {
  // const navigate = useNavigate();
  const router = useRouter();
  
  const steps = [
    { id: 1, title: "Start", status: "completed" as const },
    { id: 2, title: "Interview Type", status: "current" as const },
    { id: 3, title: "Permissions", status: "upcoming" as const },
    { id: 4, title: "Interview", status: "upcoming" as const },
  ];

  const handleDomainBased = () => {
    // Store interview type and navigate to domain interview setup
    // DomainInterviewSetup1 will handle domain/role selection and then navigate to permissions setup
    localStorage.setItem('interview_type', 'domain');
    localStorage.setItem('type', 'domain');
    router.push("/domain-interview-setup");
  };

  const handleProfileBased = () => {
    // Store interview type and navigate to profile builder
    localStorage.setItem('interview_type', 'profile');
    localStorage.setItem('type', 'profile');
    router.push("/profile-builder");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300">
      <StepIndicator steps={steps} currentStep={2} />
      
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Choose Your Interview Type
            </h1>
            <p className="text-lg text-gray-600">
              Select the type of AI interview you&apos;d like to take
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Profile Based Interview */}
            <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20 hover:shadow-2xl hover:shadow-yellow-500/30 transition-all duration-300 hover:scale-[1.02] cursor-pointer group flex flex-col h-full">
              <CardHeader className="text-center pb-6">
                <div className="w-16 h-16 mx-auto bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/30 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <User className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-800">
                  Domain Based AI Interview

                </CardTitle>
              </CardHeader>
              
              <CardContent className="flex flex-col flex-grow space-y-6">
                <div className="flex-grow">
                  <p className="text-gray-600 text-center leading-relaxed mb-6">

                    Provide a specific Domain and AI will generate interview
                    questions tailored to that particular domain.
                  </p>
                  
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Domain-specific questions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Domain expertise assessment</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Role-based scenarios</span>
                    </div>
                  </div>
                </div>

                <Button
                  size="lg"
                  onClick={handleDomainBased}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg group-hover:shadow-xl group-hover:shadow-yellow-500/25 transition-all duration-300 mt-auto"
                >
                  Go to Domain Based Interview
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Domain Based Interview */}
            <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border border-white/20 hover:shadow-2xl hover:shadow-yellow-500/30 transition-all duration-300 hover:scale-[1.02] cursor-pointer group flex flex-col h-full">
              <CardHeader className="text-center pb-6">
                <div className="w-16 h-16 mx-auto bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/30 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-800">
                  Profile Based AI Interview
                </CardTitle>
              </CardHeader>
              
              <CardContent className="flex flex-col flex-grow space-y-6">
                <div className="flex-grow">
                  <p className="text-gray-600 text-center leading-relaxed mb-6">
                    AI will analyze your GitHub, LinkedIn, and resume to create personalized
                    interview questions based on your experience and skills.
                  </p>
                  
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Questions based on your projects</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Skills assessment from your profile</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
                      <span>Experience-based scenarios</span>
                    </div>
                  </div>
                </div>

                <Button
                  // variant="interview"
                  size="lg"
                  onClick={handleProfileBased}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg group-hover:shadow-xl group-hover:shadow-yellow-500/25 transition-all duration-300 mt-auto"
                >
                  Go to  Profile Based Interview
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewType;