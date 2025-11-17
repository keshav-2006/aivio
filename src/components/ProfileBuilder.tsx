"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Github, Linkedin, FileText, CheckCircle, AlertCircle, ThumbsUp } from "lucide-react";
import { StepIndicator } from "@/components/StepIndicator";
import { useRouter } from "next/navigation";

const ProfileBuilder = () => {
  // Base URL for API - Update this for your backend
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_NODE_URL; // Change to your backend URL
  const router = useRouter();

  // JWT Token - In production, this would come from auth context/localStorage
  const token =  localStorage.getItem('token') || sessionStorage.getItem('token') || '';

  const [formData, setFormData] = useState({
    githubUsername: "",
    linkedinUsername: "",
    resume: null as File | null
  });
  const [isBuilding, setIsBuilding] = useState(false);
  const [profileBuilt, setProfileBuilt] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const steps = [
    { id: 1, title: "Start", status: "completed" as const },
    { id: 2, title: "Interview Type", status: "completed" as const },
    { id: 3, title: "Profile", status: "current" as const },
    { id: 4, title: "Permissions", status: "upcoming" as const },
    { id: 5, title: "Interview", status: "upcoming" as const },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(""); // Clear error when user starts typing
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Accept both PDF and DOCX files
      if (file.type === "application/pdf" ||
          file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          file.name.endsWith('.pdf') ||
          file.name.endsWith('.docx')) {
        setFormData(prev => ({ ...prev, resume: file }));
        setError("");
      } else {
        setError("Please upload a PDF or DOCX file only");
      }
    }
  };


  const handleBuildProfile = async () => {
    if (!formData.githubUsername || !formData.linkedinUsername || !formData.resume) {
      setError("Please fill all fields and upload your resume");
      return;
    }

    setIsBuilding(true);
    setError("");
    setSuccessMessage("");

    try {
      console.log('🚀 [FRONTEND] Starting profile building process...', {
        githubUsername: formData.githubUsername,
        linkedinUsername: formData.linkedinUsername,
        resumeFile: formData.resume?.name,
        timestamp: new Date().toISOString()
      });

      // Step 1: Get GitHub and LinkedIn data from port 8000
      console.log('📡 [FRONTEND] Fetching GitHub and LinkedIn data from port 8000...');
      const githubLinkedinResponse = await fetch(`${BASE_URL}/api/profile/build`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || ''}`
        },
        body: JSON.stringify({
          githubUsername: formData.githubUsername,
          linkedinUsername: formData.linkedinUsername
        })
      });

      if (!githubLinkedinResponse.ok) {
        const errorData = await githubLinkedinResponse.json();
        console.error('❌ [FRONTEND] GitHub/LinkedIn API error:', errorData);
        throw new Error(`GitHub/LinkedIn API error: ${errorData.error || 'Unknown error'}`);
      }

      const githubLinkedinData = await githubLinkedinResponse.json();
      console.log('✅ [FRONTEND] GitHub/LinkedIn data received:', {
        hasGithubProfile: !!githubLinkedinData.data?.githubProfile,
        hasLinkedinProfile: !!githubLinkedinData.data?.linkedinProfile,
        githubReposCount: githubLinkedinData.data?.githubRepos?.length || 0
      });

      // Step 2: Get resume data from port 3001
      console.log('📄 [FRONTEND] Fetching resume data from port 3001...');
      const resumeFormData = new FormData();
      resumeFormData.append('githubUsername', formData.githubUsername);
      resumeFormData.append('linkedinUsername', formData.linkedinUsername);
      resumeFormData.append('resume', formData.resume);

      const resumeResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_ARGHADIP_URL}/api/profile/build`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token || ''}`
        },
        body: resumeFormData
      });

      if (!resumeResponse.ok) {
        const errorData = await resumeResponse.json();
        console.error('❌ [FRONTEND] Resume API error:', errorData);
        throw new Error(`Resume API error: ${errorData.error || 'Unknown error'}`);
      }

      const resumeData = await resumeResponse.json();
      console.log('✅ [FRONTEND] Resume data received:', {
        hasResumeData: !!resumeData.data?.resumeData,
        skillsCount: Object.values(resumeData.data?.resumeData?.skills || {}).flat().length,
        experienceCount: resumeData.data?.resumeData?.experience?.length || 0
      });

      // Step 3: Combine both results
      console.log('🔗 [FRONTEND] Combining GitHub/LinkedIn and resume data...');
      const combinedResult = {
        success: true,
        message: 'Profile built successfully with GitHub, LinkedIn, and resume data',
        data: {
          // GitHub and LinkedIn data from port 8000
          githubProfile: githubLinkedinData.data?.githubProfile || null,
          linkedinProfile: githubLinkedinData.data?.linkedinProfile || null,
          githubRepos: githubLinkedinData.data?.githubRepos || [],
          // Resume data from port 3001
          resumeData: resumeData.data?.resumeData || null,
          // Usernames
          githubUsername: formData.githubUsername,
          linkedinUsername: formData.linkedinUsername
        },
        analysis_timestamp: new Date().toISOString(),
        sources: {
          githubLinkedin: 'port_8000',
          resume: 'port_3001'
        }
      };

      console.log('✅ [FRONTEND] Combined profile data structure:', {
        hasGithubProfile: !!combinedResult.data.githubProfile,
        hasLinkedinProfile: !!combinedResult.data.linkedinProfile,
        hasResumeData: !!combinedResult.data.resumeData,
        githubReposCount: combinedResult.data.githubRepos.length,
        skillsCount: Object.values(combinedResult.data.resumeData?.skills || {}).flat().length,
        experienceCount: combinedResult.data.resumeData?.experience?.length || 0
      });

      // Step 4: Store combined result in localStorage
      localStorage.setItem('profileBuildResult', JSON.stringify(combinedResult));
      console.log('💾 [FRONTEND] Combined profile data stored in localStorage');

      setSuccessMessage(combinedResult.message);
      setProfileBuilt(true);

    } catch (err) {
      console.error('❌ [FRONTEND] Profile building error:', err);
      setError(`Failed to build profile: ${err}`);
    } finally {
      setIsBuilding(false);
    }
  };

  const handleContinue = () => {
    // Navigate to profile interview setup page for role/duration selection
    // ProfileInterviewSetup will then navigate to permissions setup
    try {
      router.push('/profile-interview-setup');
    } catch {
      // Fallback navigation method
      router.push('/profile-interview-setup');
    }
  };

  const handleReset = () => {
    setProfileBuilt(false);
    setFormData({
      githubUsername: "",
      linkedinUsername: "",
      resume: null
    });
    setSuccessMessage("");
    setError("");
  };

  if (profileBuilt) {
    return (
  <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-yellow-200 to-orange-200">
          <StepIndicator steps={steps} currentStep={3} />

          <div className="flex items-center justify-center px-4 py-12">
            <Card className="w-full max-w-2xl p-12 text-center bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-100/80 backdrop-blur-sm shadow-2xl border border-yellow-200">
              <div className="mb-8">
                <div className="relative mb-6">
                  <ThumbsUp className="w-24 h-24 mx-auto text-green-500 drop-shadow-lg" />
                  <div className="absolute inset-0 w-24 h-24 mx-auto rounded-full bg-green-500/20 animate-ping"></div>
                </div>
                <h1 className="text-3xl font-bold text-yellow-900 mb-4">
                  Profile Built Successfully!
                </h1>
                
                <p className="text-sm text-yellow-700">
                  Your candidate profile has been created and is ready for the AI interview.
                </p>
              </div>

              <div className="flex gap-4 justify-center flex-wrap">
                <Button
                    variant="default"
                    size="lg"
                    onClick={handleContinue}
                    className="min-w-[200px] bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Continue to Interview Setup
                </Button>
                <Button
                    variant="outline"
                    size="lg"
                    onClick={handleReset}
                    className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 transition-all duration-300"
                >
                  Modify profile
                </Button>
              </div>
            </Card>
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-gradient-to-br from-orange-200 via-yellow-200 to-orange-300">
        <StepIndicator steps={steps} currentStep={2} />

        <div className="flex items-center justify-center px-4 py-12">
          <Card className="w-full max-w-2xl bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-100/80 backdrop-blur-sm shadow-2xl border border-yellow-200">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-3xl font-bold text-yellow-900">
                Candidate Profile Builder
              </CardTitle>
              <p className="text-yellow-800 mt-2">
                Please provide your professional information to build your interview profile
              </p>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Error Display */}
              {error && (
                  <div className="flex items-center gap-2 p-4 text-sm text-red-700 bg-gradient-to-r from-yellow-100 via-red-50 to-yellow-100 border border-red-200 rounded-lg shadow-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
              )}

              {/* Success Message */}
              {successMessage && !profileBuilt && (
                  <div className="flex items-center gap-2 p-4 text-sm text-green-700 bg-gradient-to-r from-yellow-100 via-green-50 to-yellow-100 border border-green-200 rounded-lg shadow-sm">
                    <CheckCircle className="w-4 h-4" />
                    {successMessage}
                  </div>
              )}

              {/* GitHub Profile */}
              <div className="space-y-2">
                <Label htmlFor="github" className="text-yellow-900 font-semibold flex items-center gap-2">
                  <Github className="w-5 h-5 text-orange-600" />
                  GitHub Username
                </Label>
        <Input
          id="github"
          type="text"
          placeholder="Enter your GitHub username"
          value={formData.githubUsername}
          onChange={(e) => handleInputChange("githubUsername", e.target.value)}
          className="h-12 border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400 bg-yellow-50 text-yellow-900 placeholder-yellow-700"
        />
              </div>

              

              {/* LinkedIn Profile */}
              <div className="space-y-2">
                <Label htmlFor="linkedin" className="text-yellow-900 font-semibold flex items-center gap-2">
                  <Linkedin className="w-5 h-5 text-orange-600" />
                  LinkedIn URL:
                </Label>
        <Input
          id="linkedin"
          type="text"
          placeholder="Enter your LinkedIn username"
          value={formData.linkedinUsername}
          onChange={(e) => handleInputChange("linkedinUsername", e.target.value)}
          className="h-12 border-yellow-200 focus:border-yellow-400 focus:ring-yellow-400 bg-yellow-50 text-yellow-900 placeholder-yellow-700"
        />
              </div>

              {/* Resume Upload */}
              <div className="space-y-2">
                <Label className="text-yellow-900 font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-600" />
                  Resume Upload (PDF or DOCX format)
                </Label>
                <div className="relative">
                  <input
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="resume-upload"
                  />
                  <Label
                      htmlFor="resume-upload"
                      className="flex items-center justify-center w-full h-32 border-2 border-dashed border-yellow-300 rounded-lg cursor-pointer bg-yellow-50 hover:bg-yellow-100 hover:border-yellow-400 transition-all duration-300"
                  >
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                      <p className="text-sm text-yellow-900 font-medium">
                        {formData.resume ? formData.resume.name : "Click to upload your resume"}
                      </p>
                      <p className="text-xs text-yellow-700 mt-1">
                        PDF or DOCX format accepted
                      </p>
                    </div>
                  </Label>
                </div>
              </div>

              {/* Build Profile Button */}
              <div className="pt-6">
                <Button
                    variant="default"
                    size="lg"
                    onClick={handleBuildProfile}
                    disabled={isBuilding}
                    className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isBuilding ? "Building Profile..." : "Let's Build Candidate Profile"}
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
  );
};

export default ProfileBuilder;
