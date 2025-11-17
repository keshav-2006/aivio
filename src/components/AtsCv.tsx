"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Download, Eye, CheckCircle, AlertCircle, FileText, Target, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';

interface CVData {
    created_at: string;
    data: {
        ats_score: number;
        certifications: string[] | string;
        education: Array<{
            degree: string;
            graduation_year: string;
            institution: string;
            location: string;
            relevant_coursework: string[];
        }> | string;
        email: string;
        feedback: string[];
        location?: string;
        name: string;
        notice?: string;
        phone?: string;
        professional_summary: string;
        projects: Array<{
            description: string;
            link: string;
            technologies: string[];
            title: string;
        }> | string;
        skills: string[];
        work_experience: Array<{
            company: string;
            duration: string;
            location: string;
            position: string;
            responsibilities: string[];
        }> | string;
    };
    full_access: boolean;
    job_description: string;
    payment_status: boolean;
    resume_id: number;
    success: boolean;
}

const CVBoostr = () => {
    const [file, setFile] = useState<File | null>(null);
    const [jobDescription, setJobDescription] = useState<string>("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [atsScore, setAtsScore] = useState<number | null>(null);
    const [cvData, setCvData] = useState<CVData | null>(null);
    const [currentStep, setCurrentStep] = useState<string>("");
    const [showCVPreview, setShowCVPreview] = useState(false);
    const [isPaid, setIsPaid] = useState(false); // Paid/Unpaid toggle state

    const { toast } = useToast();
    const router = useRouter();

    const handleUpgrade = async () => {
        setIsPaid(true);
        
        if (!cvData) {
            toast({
                title: "Error",
                description: "No CV data available to upgrade",
                variant: "destructive"
            });
            return;
        }

        try {
            // Re-fetch the CV data with payment enabled
            const paymentFormData = new FormData();
            paymentFormData.append("payment", "1");
            
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_FLASK_URL}/api/resume/${cvData.resume_id}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
                },
                body: paymentFormData
            });

            const updatedCvData = await response.json();

            if (updatedCvData.success) {
                setCvData(updatedCvData);
                setShowResults(true);
                toast({
                    title: "Upgrade Successful!",
                    description: "You now have access to all features",
                });
            } else {
                throw new Error("Failed to upgrade");
            }
        } catch (error) {
            console.error("Error upgrading:", error);
            toast({
                title: "Upgrade Failed",
                description: "Please try again later",
                variant: "destructive"
            });
        }
    };

    const handleGoToDashboard = () => {
        // Get user role from localStorage
        const userRole = typeof window !== 'undefined' ? localStorage.getItem('role') : null;
        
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

    const handleFileUpload = (uploadedFile: File) => {
        setFile(uploadedFile);
        setShowResults(false);
        setAtsScore(null);
        setCvData(null);
        setShowCVPreview(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);
        const validFile = droppedFiles.find(file =>
            file.type === "application/pdf" ||
            file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        );

        if (validFile && validFile.size <= 5 * 1024 * 1024) {
            handleFileUpload(validFile);
        } else {
            toast({
                title: "Invalid file",
                description: "Please upload a PDF or Word document under 5MB",
                variant: "destructive"
            });
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            handleFileUpload(selectedFile);
        }
    };

    const generateATSCV = async () => {
        if (!file) {
            toast({
                title: "No file uploaded",
                description: "Please upload your resume first",
                variant: "destructive"
            });
            return;
        }

        if (!jobDescription.trim()) {
            toast({
                title: "Job description required",
                description: "Please provide the job description to optimize your CV",
                variant: "destructive"
            });
            return;
        }

        setIsProcessing(true);
        setCurrentStep("Uploading resume and job description...");

        const formData = new FormData();
        formData.append("resume_file", file);
        formData.append("job_description", jobDescription);
        formData.append("payment", isPaid ? "1" : "0");

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/resume/generate-resume`, {
                method: "POST",
                body: formData,
                headers: {
                    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : sessionStorage.getItem('token')}`
                }
            });


            if (!response.ok) {
                throw new Error("Failed to generate resume");
            }

            const generateResponse = await response.json();

            setCurrentStep("Fetching optimized CV data...");

            // Fetch resume data with payment parameter
            const paymentFormData = new FormData();
            paymentFormData.append("payment", isPaid ? "1" : "0");
            
            const cvResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_FLASK_URL}/api/resume/${generateResponse.resume_id}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
                },
                body: paymentFormData
            });

            const cvJson = await cvResponse.json();

            if (!cvJson.success) {
                throw new Error("Failed to fetch resume data");
            }

            setAtsScore(cvJson.data.ats_score);
            setCvData(cvJson); // should contain the full CV data
            setShowResults(true);
            setCurrentStep("");
            toast({
                title: "ATS Analysis Complete!",
                description: "Your CV has been optimized and is ready for download",
            });
        } catch (error) {
            console.error("Error:", error);
            toast({
                title: "Something went wrong",
                description: (error as any)?.message || "Please try again later.",
                variant: "destructive"
            });
        } finally {
            setIsProcessing(false);
        }
    };



    const downloadPDF = () => {
        if (!cvData) return;

        // Check if user has paid access
        if (!cvData.payment_status) {
            toast({
                title: "Upgrade Required",
                description: "Please upgrade to download the complete optimized CV",
                variant: "destructive"
            });
            return;
        }

        const doc = new jsPDF();
        const data = cvData.data;
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;
        
        // Layout constants - optimized for maximum space utilization
        const leftMargin = 12;
        const rightColumnX = 120;
        const leftColumnWidth = 103;
        const rightColumnWidth = 73;
        const bottomMargin = 10;
        const maxLeftY = pageHeight - bottomMargin;
        const maxRightY = pageHeight - bottomMargin;
        
        let leftY = 45; // Reduced from 52 to start content earlier
        let rightY = 45;

        // Helper function to draw section header with light gray background
        const drawSectionHeader = (text: string, x: number, y: number, width: number) => {
            doc.setFillColor(235, 235, 235);
            doc.rect(x, y - 4, width, 6, 'F');
            doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(40, 40, 40);
            doc.text(text.toUpperCase(), x + 2, y + 1);
        };

        // Calculate available space dynamically
        const calculateAvailableSpace = (currentY: number) => {
            return maxLeftY - currentY;
        };

        // ===== HEADER =====
        doc.setFillColor(50, 50, 50);
        doc.rect(0, 0, pageWidth, 38, 'F'); // Reduced from 42 to 38
        
        doc.setFontSize(18); // Reduced from 20
        doc.setFont("helvetica", "bold");
        doc.setTextColor(255, 255, 255);
        doc.text(data.name.toUpperCase(), leftMargin, 16);
        
        // Use actual job title if available in data, otherwise use generic title
        doc.setFontSize(9); // Reduced from 10
        doc.setFont("helvetica", "normal");
        const jobTitle = data.professional_summary.toLowerCase().includes('developer') ? 'DEVELOPER' : 'PROFESSIONAL';
        doc.text(jobTitle, leftMargin, 26);

        // ===== LEFT COLUMN =====
        
        // Personal Profile
        if (data.professional_summary && leftY < maxLeftY) {
            drawSectionHeader('PERSONAL PROFILE', leftMargin, leftY, leftColumnWidth);
            leftY += 5;
            
            doc.setFontSize(8);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(50, 50, 50);
            const summaryLines = doc.splitTextToSize(data.professional_summary, leftColumnWidth - 4);
            doc.text(summaryLines, leftMargin + 2, leftY);
            leftY += summaryLines.length * 3.2 + 3;
        }

        // Work Experience
        if (leftY < maxLeftY - 15) {
            drawSectionHeader('WORK EXPERIENCE', leftMargin, leftY, leftColumnWidth);
            leftY += 5;

            if (typeof data.work_experience === 'string' && data.work_experience.includes('🔒')) {
                doc.setFontSize(8);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(50, 50, 50);
                doc.text(data.work_experience, leftMargin + 2, leftY);
                leftY += 8;
            } else if (Array.isArray(data.work_experience) && data.work_experience.length > 0) {
                // Dynamically calculate how many experiences we can fit
                data.work_experience.forEach((exp, index) => {
                    if (leftY > maxLeftY - 20) return;
                    
                    doc.setFontSize(9);
                    doc.setFont("helvetica", "bold");
                    doc.setTextColor(40, 40, 40);
                    doc.text(exp.position, leftMargin + 2, leftY);
                    
                    doc.setFontSize(7.5);
                    doc.setFont("helvetica", "italic");
                    doc.setTextColor(60, 60, 60);
                    const companyLine = doc.splitTextToSize(`${exp.company} | ${exp.duration}`, leftColumnWidth - 4);
                    doc.text(companyLine, leftMargin + 2, leftY + 3.5);
                    leftY += 7.5;

                    doc.setFontSize(7.5);
                    doc.setFont("helvetica", "normal");
                    doc.setTextColor(50, 50, 50);
                    
                    // Dynamically fit responsibilities based on available space
                    const availableSpace = calculateAvailableSpace(leftY);
                    const maxResponsibilities = Math.floor(availableSpace / 6);
                    const responsibilitiesToShow = Math.min(exp.responsibilities.length, maxResponsibilities, 5);
                    
                    exp.responsibilities.slice(0, responsibilitiesToShow).forEach((resp) => {
                        if (leftY > maxLeftY - 5) return;
                        const respLines = doc.splitTextToSize(`• ${resp}`, leftColumnWidth - 8);
                        const maxLines = Math.min(respLines.length, 2);
                        doc.text(respLines.slice(0, maxLines), leftMargin + 4, leftY);
                        leftY += maxLines * 3;
                    });
                    leftY += 2;
                });
            }
        }

        // Education
        if (leftY < maxLeftY - 15) {
            drawSectionHeader('EDUCATION', leftMargin, leftY, leftColumnWidth);
            leftY += 5;

            if (typeof data.education === 'string' && data.education.includes('🔒')) {
                doc.setFontSize(8);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(50, 50, 50);
                doc.text(data.education, leftMargin + 2, leftY);
                leftY += 8;
            } else if (Array.isArray(data.education) && data.education.length > 0) {
                // Show all education entries if space permits
                data.education.forEach((edu, index) => {
                    if (leftY > maxLeftY - 15) return;
                    
                    doc.setFontSize(9);
                    doc.setFont("helvetica", "bold");
                    doc.setTextColor(40, 40, 40);
                    const degreeLines = doc.splitTextToSize(edu.degree, leftColumnWidth - 4);
                    doc.text(degreeLines, leftMargin + 2, leftY);
                    leftY += degreeLines.length * 3.5;
                    
                    doc.setFontSize(7.5);
                    doc.setFont("helvetica", "italic");
                    doc.setTextColor(60, 60, 60);
                    doc.text(edu.institution, leftMargin + 2, leftY);
                    leftY += 3;
                    const locationLine = `${edu.location || ''} | ${edu.graduation_year}`;
                    doc.text(locationLine, leftMargin + 2, leftY);
                    leftY += 4;

                    if (edu.relevant_coursework && edu.relevant_coursework.length > 0 && leftY < maxLeftY - 10) {
                        doc.setFontSize(7.5);
                        doc.setFont("helvetica", "normal");
                        doc.setTextColor(50, 50, 50);
                        doc.text('Relevant Coursework:', leftMargin + 2, leftY);
                        leftY += 3;
                        
                        const availableLines = Math.floor(calculateAvailableSpace(leftY) / 3);
                        const coursesToShow = Math.min(edu.relevant_coursework.length, availableLines, 6);
                        edu.relevant_coursework.slice(0, coursesToShow).forEach((course) => {
                            if (leftY < maxLeftY - 3) {
                                doc.text(`• ${course}`, leftMargin + 4, leftY);
                                leftY += 3;
                            }
                        });
                        leftY += 2;
                    }
                });
            }
        }

        // ===== RIGHT COLUMN =====
        
        // Contact Section
        if (rightY < maxRightY) {
            drawSectionHeader('CONTACT ME AT', rightColumnX, rightY, rightColumnWidth);
            rightY += 5;
            
            doc.setFontSize(7.5);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(50, 50, 50);
            
            if (data.phone) {
                doc.text(`Phone: ${data.phone}`, rightColumnX + 2, rightY);
                rightY += 3.5;
            }
            const emailLines = doc.splitTextToSize(`Email: ${data.email}`, rightColumnWidth - 4);
            doc.text(emailLines, rightColumnX + 2, rightY);
            rightY += emailLines.length * 3.5;
            
            if (data.location) {
                const locationLines = doc.splitTextToSize(`Location: ${data.location}`, rightColumnWidth - 4);
                doc.text(locationLines, rightColumnX + 2, rightY);
                rightY += locationLines.length * 3.5;
            }
            rightY += 3;
        }

        // Skills Summary
        if (rightY < maxRightY - 10 && data.skills && data.skills.length > 0) {
            drawSectionHeader('SKILLS SUMMARY', rightColumnX, rightY, rightColumnWidth);
            rightY += 5;
            
            doc.setFontSize(7.5);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(50, 50, 50);
            
            // Dynamically calculate how many skills we can fit
            const availableSkillSpace = calculateAvailableSpace(rightY);
            const maxSkills = Math.floor(availableSkillSpace / 3);
            const skillsToShow = Math.min(data.skills.length, maxSkills);
            
            data.skills.slice(0, skillsToShow).forEach((skill) => {
                if (rightY < maxRightY - 3) {
                    doc.text(`• ${skill}`, rightColumnX + 2, rightY);
                    rightY += 3;
                }
            });
            rightY += 3;
        }

        // Projects (if available and space permits)
        if (Array.isArray(data.projects) && data.projects.length > 0 && rightY < maxRightY - 15) {
            drawSectionHeader('PROJECTS', rightColumnX, rightY, rightColumnWidth);
            rightY += 5;
            
            data.projects.forEach((project, index) => {
                if (rightY > maxRightY - 12) return;
                
                doc.setFontSize(7.5);
                doc.setFont("helvetica", "bold");
                doc.setTextColor(40, 40, 40);
                const titleLines = doc.splitTextToSize(project.title, rightColumnWidth - 4);
                doc.text(titleLines, rightColumnX + 2, rightY);
                rightY += titleLines.length * 3;
                
                doc.setFontSize(7);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(50, 50, 50);
                const descLines = doc.splitTextToSize(project.description, rightColumnWidth - 4);
                const maxDescLines = Math.min(descLines.length, 3);
                doc.text(descLines.slice(0, maxDescLines), rightColumnX + 2, rightY);
                rightY += maxDescLines * 2.8;
                
                if (project.technologies && project.technologies.length > 0) {
                    doc.setFont("helvetica", "italic");
                    doc.setFontSize(6.5);
                    const techText = `Tech: ${project.technologies.slice(0, 5).join(', ')}`;
                    const techLines = doc.splitTextToSize(techText, rightColumnWidth - 4);
                    doc.text(techLines, rightColumnX + 2, rightY);
                    rightY += techLines.length * 2.5 + 3;
                }
            });
        }

        // Certifications (if available and space permits)
        if (Array.isArray(data.certifications) && data.certifications.length > 0 && rightY < maxRightY - 10) {
            drawSectionHeader('CERTIFICATIONS', rightColumnX, rightY, rightColumnWidth);
            rightY += 5;
            
            doc.setFontSize(7.5);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(50, 50, 50);
            
            const availableCertSpace = calculateAvailableSpace(rightY);
            const maxCerts = Math.floor(availableCertSpace / 3);
            const certsToShow = Math.min(data.certifications.length, maxCerts);
            
            data.certifications.slice(0, certsToShow).forEach((cert) => {
                if (rightY < maxRightY - 3) {
                    const certLines = doc.splitTextToSize(`• ${cert}`, rightColumnWidth - 4);
                    doc.text(certLines, rightColumnX + 2, rightY);
                    rightY += certLines.length * 3;
                }
            });
        }

        doc.save('ats-optimized-cv.pdf');

        toast({
            title: "Download started",
            description: "Your ATS-optimized CV is being downloaded",
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-400 via-yellow-300 to-amber-400 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Go to Dashboard Button */}
                <div className="mb-6">
                    <Button
                        onClick={handleGoToDashboard}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-0 max-[425px]:mr-0" />
                        <span className="inline-block max-[425px]:hidden">Go to Dashboard</span>
                    </Button>
                </div>

                {/* Hero Section */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 bg-primary/15 px-4 py-2 rounded-full mb-6">
                        <Target className="h-4 w-4 text-primary" />
                        <span className="text-sm font-large font-bold text-primary">CV Booster</span>
                    </div>
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary bg-clip-text text-transparent mb-4">
                        Get Your ATS Compliant CV Instantly
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Upload your existing CV and job description. Our AI will optimize it for Applicant Tracking
                        Systems to increase your interview chances.
                    </p>
                </div>

                {/* File Upload and Job Description Section */}
                <div className="flex items-center justify-end mb-6">
                    <div className="flex items-center gap-3 bg-yellow-100 border border-yellow-300 rounded-full px-4 py-2">
                        <span className={`text-sm font-medium ${isPaid ? 'text-amber-700' : 'text-yellow-700'}`}>Paid</span>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isPaid}
                                onChange={() => setIsPaid(!isPaid)}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-yellow-200 rounded-full peer peer-checked:bg-yellow-300 transition-colors duration-300"></div>
                            <div className={`absolute left-1 top-1 w-5 h-5 rounded-full bg-amber-700 transition-transform duration-300 ${isPaid ? '' : 'translate-x-7 bg-yellow-700'}`}></div>
                        </label>
                        <span className={`text-sm font-medium ${!isPaid ? 'text-yellow-700' : 'text-amber-700'}`}>Unpaid</span>
                    </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* File Upload */}
                    <Card className="p-6 shadow-elegant bg-gradient-to-br from-orange-50/80 to-yellow-50/80 border-orange-200/50">
                        <div className="flex items-center gap-2 mb-4">
                            <FileText className="h-5 w-5 text-primary" />
                            <h2 className="text-xl font-semibold">Upload Your CV</h2>
                        </div>

                        <div
                            className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center bg-primary/5 hover:bg-primary/10 transition-all duration-300"
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                        >
                            <div className="flex flex-col items-center">
                                <div className="bg-primary rounded-full p-3 mb-4">
                                    <Upload className="h-6 w-6 text-primary-foreground" />
                                </div>
                                <p className="text-sm mb-3 text-muted-foreground">
                                    Drag and drop your file here, or
                                </p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="cursor-pointer"
                                    onClick={() => document.getElementById('file-upload')?.click()}
                                >
                                    Browse Files
                                </Button>
                                <input
                                    id="file-upload"
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <p className="text-xs text-muted-foreground mt-3">
                                    PDF or Word documents • Max 5MB
                                </p>
                            </div>
                        </div>

                        {file && (
                            <div className="mt-4 p-3 bg-cv-success/10 border border-cv-success/20 rounded-lg">
                                <p className="text-cv-success font-medium text-sm">
                                    ✓ File uploaded: {file.name}
                                </p>
                            </div>
                        )}
                    </Card>

                    {/* Job Description */}
                    <Card className="p-6 shadow-elegant bg-gradient-to-br from-orange-50/80 to-yellow-50/80 border-orange-200/50">
                        <div className="flex items-center gap-2 mb-4">
                            <Target className="h-5 w-5 text-primary" />
                            <h2 className="text-xl font-semibold">Job Description</h2>
                        </div>

                        <Textarea
                            placeholder="Paste the job description here to optimize your CV for this specific role..."
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className="min-h-[200px] resize-none"
                        />

                        <p className="text-xs text-muted-foreground mt-3">
                            Include key skills, requirements, and responsibilities to get better ATS optimization
                        </p>
                    </Card>
                </div>

                {/* Generate Button */}
                <div className="flex items-center justify-center gap-4 mb-8">
                    <Button
                        onClick={generateATSCV}
                        disabled={!file || !jobDescription.trim() || isProcessing}
                        size="lg"
                        className="px-8 py-3 text-lg font-semibold"
                    >
                        {isProcessing ? "Processing..." : "Generate ATS Compliant CV"}
                    </Button>
                    
                    {showResults && cvData && cvData.payment_status && (
                        <Button
                            onClick={downloadPDF}
                            size="lg"
                            className="px-8 py-3 text-lg font-semibold"
                        >
                            <Download className="h-5 w-5 mr-2" />
                            Download ATS Compliant CV
                        </Button>
                    )}
                </div>

                {/* Processing Status */}
                {isProcessing && (
                    <Card className="p-6 mb-8 shadow-elegant bg-gradient-to-br from-orange-50/80 to-yellow-50/80 border-orange-200/50">
                        <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                            <span className="text-lg font-medium">{currentStep}</span>
                        </div>
                    </Card>
                )}

                {/* Results Section */}
                {showResults && cvData && (
                    <div className="space-y-8">
                        {/* Payment Status Banner */}
                        {!cvData.payment_status && (
                            <Card className="p-6 mb-8 bg-gradient-to-r from-orange-100/90 to-yellow-100/90 border-orange-300/60 shadow-elegant">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-gradient-to-r from-orange-200 to-yellow-200 rounded-full">
                                            <AlertCircle className="h-6 w-6 text-orange-700" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-orange-800">Limited Access</h3>
                                            <p className="text-orange-700 text-sm">You're viewing a preview with limited content. Upgrade to see the complete optimized resume.</p>
                                        </div>
                                    </div>
                                    <Button 
                                        onClick={handleUpgrade}
                                        className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white shadow-lg"
                                    >
                                        Upgrade Now
                                    </Button>
                                </div>
                            </Card>
                        )}

                        {/* CV Preview Section */}
                        <Card className="p-8 shadow-elegant bg-gradient-to-br from-orange-50/80 to-yellow-50/80 border-orange-200/50">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <div className="w-2 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full"></div>
                                Optimized CV Preview
                            </h2>
                            <div className="bg-gradient-to-br from-orange-100/30 to-yellow-100/30 rounded-xl p-8 min-h-[500px] border border-orange-200/40">
                                {showCVPreview ? (
                                    <div className="bg-gradient-to-br from-orange-50/95 to-yellow-50/95 rounded-xl shadow-lg border-2 border-orange-200/30 p-8 max-w-4xl mx-auto transform hover:scale-[1.01] transition-transform duration-300">
                                        <CVPreview cvData={cvData.data} isPaid={cvData.payment_status} />
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-full min-h-[400px]">
                                        <div className="text-center">
                                            <div className="bg-gradient-to-br from-orange-50/95 to-yellow-50/95 p-8 rounded-xl shadow-lg border-2 border-orange-200/30 mb-6 max-w-md mx-auto transform hover:scale-105 transition-transform duration-300">
                                                <div className="space-y-3 animate-pulse">
                                                    <div className="h-6 bg-gradient-to-r from-primary/20 to-primary/10 rounded"></div>
                                                    <div className="h-3 bg-gradient-to-r from-muted to-muted/50 rounded"></div>
                                                    <div className="h-3 bg-gradient-to-r from-muted to-muted/50 rounded w-4/5"></div>
                                                    <div className="pt-2 space-y-2">
                                                        <div className="h-2 bg-gradient-to-r from-muted/70 to-muted/30 rounded"></div>
                                                        <div className="h-2 bg-gradient-to-r from-muted/70 to-muted/30 rounded w-5/6"></div>
                                                        <div className="h-2 bg-gradient-to-r from-muted/70 to-muted/30 rounded w-3/4"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-muted-foreground text-sm">Click below to view your professionally optimized CV</p>
                                        </div>
                                    </div>
                                )}
                                <div className="text-center mt-8">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowCVPreview(!showCVPreview)}
                                        className="px-6 py-3 font-semibold border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all"
                                        size="lg"
                                    >
                                        <Eye className="h-5 w-5 mr-2" />
                                        {showCVPreview ? "Hide CV Preview" : "View Complete CV"}
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* AI Feedback Section - Full Width */}
                        <Card className="p-8 shadow-elegant bg-gradient-to-br from-orange-50/80 to-yellow-50/80 border-orange-200/50">
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <div className="w-2 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full"></div>
                                AI Feedback & Improvement
                            </h2>
                            <div className="space-y-4 max-h-80 overflow-y-auto custom-scrollbar">
                                {cvData.data.feedback.map((feedback, index) => (
                                    <div key={index} className="p-4 rounded-lg border-l-4 border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                                        <div className="flex items-start space-x-3">
                                            <div className="p-1 rounded-full bg-primary/20">
                                                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm text-foreground leading-relaxed">{feedback}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
};

// CV Preview Component
const CVPreview = ({ cvData, isPaid }: { cvData: CVData['data'], isPaid: boolean }) => {
    const isLocked = (content: any) => typeof content === 'string' && content.includes('🔒');
    
    return (
        <div className="space-y-6 text-sm">
            {/* Header */}
            <div className="text-center border-b pb-4">
                <h1 className="text-2xl font-bold text-foreground">{cvData.name}</h1>
                <p className="text-muted-foreground mt-1">
                    {cvData.email} {cvData.phone && `| ${cvData.phone}`}
                    {cvData.location && ` | ${cvData.location}`}
                </p>
                {!isPaid && cvData.notice && (
                    <div className="mt-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-yellow-800 text-xs">
                        {cvData.notice}
                    </div>
                )}
            </div>

            {/* Professional Summary */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-2 uppercase tracking-wide">
                    Professional Summary
                </h2>
                <p className="text-muted-foreground leading-relaxed">{cvData.professional_summary}</p>
            </div>

            {/* Work Experience */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-3 uppercase tracking-wide">
                    Work Experience
                </h2>
                {isLocked(cvData.work_experience) ? (
                    <div className="p-4 bg-gradient-to-r from-orange-100/80 to-yellow-100/80 border border-orange-200/60 rounded text-orange-800 text-center">
                        <div className="text-2xl mb-2">🔒</div>
                        <p className="text-sm">{cvData.work_experience as string}</p>
                    </div>
                ) : Array.isArray(cvData.work_experience) && cvData.work_experience.length > 0 ? (
                    <div className="space-y-4">
                        {cvData.work_experience.map((exp, index) => (
                            <div key={index}>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-semibold text-foreground">{exp.position}</h3>
                                    <span className="text-sm text-muted-foreground">{exp.duration}</span>
                                </div>
                                <p className="text-muted-foreground mb-2 font-medium">{exp.company}</p>
                                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                    {exp.responsibilities.map((responsibility, i) => (
                                        <li key={i} className="text-sm">{responsibility}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">No work experience listed</p>
                )}
            </div>

            {/* Projects */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-3 uppercase tracking-wide">
                    Projects
                </h2>
                {isLocked(cvData.projects) ? (
                    <div className="p-4 bg-gradient-to-r from-orange-100/80 to-yellow-100/80 border border-orange-200/60 rounded text-orange-800 text-center">
                        <div className="text-2xl mb-2">🔒</div>
                        <p className="text-sm">{cvData.projects as string}</p>
                    </div>
                ) : Array.isArray(cvData.projects) && cvData.projects.length > 0 ? (
                    <div className="space-y-4">
                        {cvData.projects.map((project, index) => (
                            <div key={index}>
                                <h3 className="font-semibold text-foreground mb-1">{project.title}</h3>
                                <p className="text-muted-foreground text-sm mb-2">{project.description}</p>
                                <div className="flex flex-wrap gap-1 mb-1">
                                    <span className="text-xs font-medium text-muted-foreground">Technologies:</span>
                                    {project.technologies.map((tech, i) => (
                                        <span key={i} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">No projects listed</p>
                )}
            </div>

            {/* Skills */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-2 uppercase tracking-wide">
                    Technical Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                    {cvData.skills.map((skill, index) => (
                        <span
                            key={index}
                            className="text-sm bg-secondary text-secondary-foreground px-3 py-1 rounded-full"
                        >
                            {skill}
                        </span>
                    ))}
                </div>
            </div>

            {/* Education */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-2 uppercase tracking-wide">
                    Education
                </h2>
                {isLocked(cvData.education) ? (
                    <div className="p-4 bg-gradient-to-r from-orange-100/80 to-yellow-100/80 border border-orange-200/60 rounded text-orange-800 text-center">
                        <div className="text-2xl mb-2">🔒</div>
                        <p className="text-sm">{cvData.education as string}</p>
                    </div>
                ) : Array.isArray(cvData.education) && cvData.education.length > 0 ? (
                    <div className="space-y-3">
                        {cvData.education.map((edu, index) => (
                            <div key={index}>
                                <p className="font-semibold text-foreground">{edu.degree}</p>
                                <p className="text-muted-foreground">
                                    {edu.institution} | {edu.graduation_year}
                                    {edu.location && ` | ${edu.location}`}
                                </p>
                                {edu.relevant_coursework.length > 0 && (
                                    <p className="text-sm text-muted-foreground">
                                        <span className="font-medium">Relevant Coursework:</span> {edu.relevant_coursework.join(', ')}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">No education listed</p>
                )}
            </div>

            {/* Certifications */}
            <div>
                <h2 className="text-lg font-semibold text-foreground mb-2 uppercase tracking-wide">
                    Certifications
                </h2>
                {isLocked(cvData.certifications) ? (
                    <div className="p-4 bg-gradient-to-r from-orange-100/80 to-yellow-100/80 border border-orange-200/60 rounded text-orange-800 text-center">
                        <div className="text-2xl mb-2">🔒</div>
                        <p className="text-sm">{cvData.certifications as string}</p>
                    </div>
                ) : Array.isArray(cvData.certifications) && cvData.certifications.length > 0 ? (
                    <div className="space-y-2">
                        {cvData.certifications.map((cert, index) => (
                            <div key={index} className="text-muted-foreground">
                                • {cert}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">No certifications listed</p>
                )}
            </div>
        </div>
    );
};

export default CVBoostr;