"use client";
import React from 'react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { apiService } from '@/services/apiService'
import { authStorage } from '@/lib/authStorage'
import {
    Edit,
    CheckCircle,
    Trophy,
    X,
    HelpCircle,
    Menu,
    Home,
    FileText,
    MessageSquare,
    BarChart3,
    LogOut,
    ChevronLeft,
    Calendar,
    Clock,
    Brain,
    Zap,
    Mail,
    Phone,
    MapPin,
    GraduationCap,
    Shield
} from 'lucide-react'

interface TPOAnnouncement {
    _id: string;
    title: string;
    content: string;
    category: string;
    priority: string;
    createdAt: string;
    createdBy: {
        name: string;
        email: string;
    };
}

interface Interview {
    id: string
    type: string
    company: string
    position: string
    date: string
    time: string
}

interface UserProfile {
    name?: string;
    email?: string;
    phone?: string;
    mobileNumber?: string;
    photoUrl?: string;
    location?: string;
    education?: string;
    degree?: string;
    branch?: string;
    graduationYear?: string;
    cgpa?: string;
    college?: string;
    username?: string;
    role?: string;
}

const AIDashboard = () => {
    const [showReportModal, setShowReportModal] = useState(false);
    const [interviewId, setInterviewId] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [tpoJobs, setTpoJobs] = useState<TPOAnnouncement[]>([]);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [userProfile, setUserProfile] = useState<UserProfile>({});
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [profileData, setProfileData] = useState<any>(null);
    const router = useRouter();

    // Load profile data from localStorage on mount
    useEffect(() => {
        try {
            // Load user profile data - try multiple sources
            const userObjectStr = localStorage.getItem('userObject');
            const userDataStr = localStorage.getItem('userData');
            const directPhotoUrl = localStorage.getItem('photoUrl');
            const directMobileNumber = localStorage.getItem('mobileNumber');
            
            console.log('📋 [CandidateDashboard] Loading profile data from:', {
                hasUserObject: !!userObjectStr,
                hasUserData: !!userDataStr,
                directPhotoUrl,
                directMobileNumber
            });
            
            let profile = {
                name: '',
                email: '',
                username: '',
                mobileNumber: '',
                photoUrl: '',
            };
            
            // Priority 1: User object from login response (most complete)
            if (userObjectStr) {
                try {
                    const userObject = JSON.parse(userObjectStr);
                    console.log('📋 [CandidateDashboard] User object from login:', userObject);
                    profile = {
                        name: userObject.name || '',
                        email: userObject.email || '',
                        username: userObject.username || '',
                        mobileNumber: userObject.mobileNumber || '',
                        photoUrl: userObject.photoUrl || '',
                    };
                } catch (e) {
                    console.error('Error parsing userObject:', e);
                }
            }
            
            // Priority 2: Token payload (userData)
            if (userDataStr && (!profile.photoUrl || !profile.mobileNumber)) {
                try {
                    const userData = JSON.parse(userDataStr);
                    console.log('📋 [CandidateDashboard] Token payload data:', userData);
                    profile = {
                        name: profile.name || userData.name || '',
                        email: profile.email || userData.email || '',
                        username: profile.username || userData.username || '',
                        mobileNumber: profile.mobileNumber || userData.mobileNumber || '',
                        photoUrl: profile.photoUrl || userData.photoUrl || '',
                    };
                } catch (e) {
                    console.error('Error parsing userData:', e);
                }
            }
            
            // Priority 3: Direct localStorage items
            profile = {
                name: profile.name || localStorage.getItem('name') || '',
                email: profile.email || localStorage.getItem('email') || '',
                username: profile.username || localStorage.getItem('username') || '',
                mobileNumber: profile.mobileNumber || directMobileNumber || '',
                photoUrl: profile.photoUrl || directPhotoUrl || '',
            };
            
            console.log('📋 [CandidateDashboard] Final profile data:', profile);
            setUserProfile(profile);

            // Also load profile build result if available
            const storedProfile = localStorage.getItem('profileBuildResult');
            if (storedProfile) {
                const parsedProfile = JSON.parse(storedProfile);
                console.log('📋 [CandidateDashboard] Loaded profile data:', parsedProfile);
                setProfileData(parsedProfile.data || parsedProfile);
            }
        } catch (error) {
            console.error('❌ [CandidateDashboard] Error loading profile data:', error);
        } finally {
            setLoadingProfile(false);
        }
    }, []);

    // Fetch user profile data
    // useEffect(() => {
    //     const fetchUserProfile = async () => {
    //         try {
    //             setLoadingProfile(true);
    //             console.log('🔍 Fetching user profile...');
                
    //             const response = await apiService.getUserProfile();
                
    //             if (response.success && response.data) {
    //                 console.log('✅ User profile fetched:', response.data);
    //                 setUserProfile(response.data);
                    
    //                 // Also save email to localStorage for other components
    //                 if (response.data.email) {
    //                     localStorage.setItem('email', response.data.email);
    //                 }
    //             } else {
    //                 console.error('❌ Failed to fetch user profile:', response.error);
    //             }
    //         } catch (error) {
    //             console.error('❌ Error fetching user profile:', error);
    //         } finally {
    //             setLoadingProfile(false);
    //         }
    //     };

    //     fetchUserProfile();
    // }, []);

    // useEffect(() => {
    //     const fetchTPOJobs = async () => {
    //         try {
    //             const token = localStorage.getItem('token');
    //             if (!token) {
    //                 console.warn('⚠️ No token found for TPO jobs');
    //                 return;
    //             }
                
    //             const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/tpo/student/announcements`, {
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                     Authorization: `Bearer ${token}`,
    //                 },
    //             });
    //             const data = await res.json();
    //             // eslint-disable-next-line @typescript-eslint/no-unused-vars
    //             setTpoJobs(data?.data?.docs || []);
    //         } catch (err) {
    //             console.error("Error fetching TPO jobs:", err);
    //         }
    //     };

    //     fetchTPOJobs();
    // }, []);

    const handleLogout = () => {
        // Clear all auth data from both localStorage and sessionStorage
        authStorage.clearAuth();
        // Redirect to login page
        router.push('/login');
    }

    const navigateToPage = (href: string) => {
        router.push(href);
    }

    const sidebarItems = [
        { id: 'dashboard', label: 'Candidate Dashboard', icon: Home, href: '/' },
        { id: 'ats-resume', label: 'ATS Resume', icon: FileText, href: '/atscv' },
        { id: 'content-generation', label: 'Content Generation', icon: MessageSquare, href: '/content-generation' },
        { id: 'ai-interview', label: 'AI Interview', icon: Brain, href: '/welcome' },
    { id: 'interview-reports', label: 'Interview Reports', icon: BarChart3, href: '/reports', modal: true },
    ]

    // Map services to sidebarItems for href
    const servicesUsed = [
        {
            name: 'ATS Resume Builder',
            icon: FileText,
            description: 'Optimized resume for ATS systems',
            // lastUsed: '3 days ago',
            status: 'Active',
            color: 'from-blue-500 to-blue-600',
            href: '/atscv',
        },
        {
            name: 'Content Generation',
            icon: MessageSquare,
            description: 'AI-powered cover letters & emails',
            // lastUsed: '1 week ago',
            status: 'Active',
            color: 'from-green-500 to-green-600',
            href: '/content-generation',
        },
        {
            name: 'AI Interview Practice',
            icon: Brain,
            description: 'Mock interviews with AI feedback',
            // lastUsed: '2 days ago',
            status: 'Active',
            color: 'from-purple-500 to-purple-600',
            href: '/welcome',
        },
        {
            name: 'Interview Analytics',
            icon: BarChart3,
            description: 'Performance tracking & insights',
            // lastUsed: '5 days ago',
            status: 'Active',
            color: 'from-orange-500 to-orange-600',
            href: '/reports',
        }
    ];

    const renderDashboardHome = () => (
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8 px-2 sm:px-4 lg:px-0">
            {/* Profile Header Card */}
            <Card className="bg-white/30 backdrop-blur-xl border-white/40 shadow-2xl overflow-hidden">
                <div className="relative">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-yellow-400/20"></div>
                    
                    <CardContent className="relative p-4 sm:p-6 lg:p-8">
                        <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6 md:gap-8">
                            {/* Profile Image */}
                            <div className="relative flex-shrink-0">
                                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full bg-gradient-to-br from-orange-400 to-yellow-500 p-1 shadow-2xl">
                                    {userProfile?.photoUrl ? (
                                        <img 
                                            src={userProfile.photoUrl} 
                                            alt="Profile" 
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    ) : profileData?.githubProfile?.avatar_url ? (
                                        <img 
                                            src={profileData.githubProfile.avatar_url} 
                                            alt="Profile" 
                                            className="w-full h-full rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl sm:text-3xl lg:text-4xl font-bold text-orange-600 shadow-inner">
                                            {(userProfile?.name || profileData?.githubProfile?.name || profileData?.githubProfile?.login || localStorage.getItem('username') || 'U')
                                                .substring(0, 2)
                                                .toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                                </div>
                            </div>

                            {/* Profile Info */}
                            <div className="flex-1 text-center md:text-left w-full">
                                {loadingProfile ? (
                                    <>
                                        <div className="h-6 sm:h-7 md:h-8 w-40 sm:w-48 bg-orange-200 rounded animate-pulse mb-2 mx-auto md:mx-0"></div>
                                        <div className="h-5 sm:h-6 w-56 sm:w-64 bg-orange-200 rounded animate-pulse mb-4 mx-auto md:mx-0"></div>
                                    </>
                                ) : (
                                    <>
                                        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-900 mb-2 break-words">
                                            {userProfile?.name || 
                                             profileData?.githubProfile?.name || 
                                             profileData?.resumeData?.personal_info?.name || 
                                             profileData?.githubProfile?.login || 
                                             localStorage.getItem('username') || 
                                             'Candidate'}
                                        </h1>
                                        <p className="text-base sm:text-lg md:text-xl text-orange-800 mb-3 sm:mb-4 flex items-center justify-center md:justify-start gap-2 flex-wrap">
                                            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                                            <span className="break-words">
                                                {profileData?.resumeData?.education?.[0]?.degree || 
                                                 profileData?.githubProfile?.bio || 
                                                 'Computer Science'}
                                            </span>
                                        </p>
                                    </>
                                )}
                        
                                
                                {/* Contact Information */}
                                {!loadingProfile && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
                                        <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700 text-xs sm:text-sm">
                                            <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                            <span className="truncate">
                                                {userProfile?.email || 
                                                 profileData?.resumeData?.personal_info?.email || 
                                                 profileData?.githubProfile?.email || 
                                                 localStorage.getItem('email') || 
                                                 'Not provided'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700 text-xs sm:text-sm">
                                            <Phone className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                            <span className="truncate">
                                                {userProfile?.mobileNumber || 
                                                 profileData?.resumeData?.personal_info?.phone || 
                                                 'Not provided'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700 text-xs sm:text-sm sm:col-span-2 md:col-span-1">
                                            <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                            <span className="truncate">
                                                {profileData?.resumeData?.personal_info?.location || 
                                                 profileData?.githubProfile?.location || 
                                                 'Not provided'}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Quick Stats */}
                                {!loadingProfile && (
                                    <div className="flex flex-wrap justify-center md:justify-start gap-2 sm:gap-3 md:gap-4">
                                        {profileData?.resumeData?.education?.[0]?.gpa && (
                                            <Badge variant="secondary" className="bg-orange-100/60 text-orange-800 px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm">
                                                <Trophy className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                                GPA: {profileData.resumeData.education[0].gpa}
                                            </Badge>
                                        )}
                                        {profileData?.resumeData?.education?.[0]?.dates && (
                                            <Badge variant="secondary" className="bg-blue-100/60 text-blue-800 px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm">
                                                <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                                {profileData.resumeData.education[0].dates}
                                            </Badge>
                                        )}
                                        <Badge variant="secondary" className="bg-green-100/60 text-green-800 px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm">
                                            <Shield className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                            Verified Profile
                                        </Badge>
                                    </div>
                                )}
                                
                                {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    {loadingProfile ? (
                                        <>
                                            <div className="h-4 bg-orange-200 rounded animate-pulse"></div>
                                            <div className="h-4 bg-orange-200 rounded animate-pulse"></div>
                                            <div className="h-4 bg-orange-200 rounded animate-pulse"></div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700">
                                                <Mail className="w-4 h-4" />
                                                <span className="text-sm">{userProfile.email || 'Not provided'}</span>
                                            </div>
                                            <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700">
                                                <Phone className="w-4 h-4" />
                                                <span className="text-sm">{userProfile.phone || 'Not provided'}</span>
                                            </div>
                                            <div className="flex items-center justify-center md:justify-start gap-2 text-orange-700">
                                                <MapPin className="w-4 h-4" />
                                                <span className="text-sm">{userProfile.location || userProfile.college || 'Not provided'}</span>
                                            </div>
                                        </>
                                    )}
                                </div> */}

                                {/* Quick Stats */}
                                {/* <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                    {loadingProfile ? (
                                        <>
                                            <div className="h-8 w-24 bg-orange-200 rounded animate-pulse"></div>
                                            <div className="h-8 w-32 bg-blue-200 rounded animate-pulse"></div>
                                            <div className="h-8 w-28 bg-green-200 rounded animate-pulse"></div>
                                        </>
                                    ) : (
                                        <>
                                            {userProfile.cgpa && (
                                                <Badge variant="secondary" className="bg-orange-100/60 text-orange-800 px-3 py-1">
                                                    <Trophy className="w-4 h-4 mr-1" />
                                                    CGPA: {userProfile.cgpa}
                                                </Badge>
                                            )}
                                            {userProfile.graduationYear && (
                                                <Badge variant="secondary" className="bg-blue-100/60 text-blue-800 px-3 py-1">
                                                    <Calendar className="w-4 h-4 mr-1" />
                                                    {userProfile.graduationYear} Graduate
                                                </Badge>
                                            )}
                                            <Badge variant="secondary" className="bg-green-100/60 text-green-800 px-3 py-1">
                                                <Shield className="w-4 h-4 mr-1" />
                                                {userProfile.role === 'candidate' ? 'Verified Candidate' : 'Verified Profile'}
                                            </Badge>
                                        </>
                                    )}
                                </div> */}
                            </div>

                            {/* Action Buttons */}
                            {/* <div className="flex flex-col gap-3">
                                <Button className="bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Profile
                                </Button>
                                <Button variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50/50">
                                    
                                    Download CV
                                </Button>
                            </div> */}
                        </div>
                    </CardContent>
                </div>
            </Card>

            {/* Services Used Section - Tabs */}
            <Card className="bg-white/30 backdrop-blur-xl border-white/40 shadow-2xl">
                <CardHeader className="pb-4 sm:pb-6 px-4 sm:px-6">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
                            <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <CardTitle className="text-lg sm:text-xl md:text-2xl text-orange-900">Services Utilized</CardTitle>
                            <CardDescription className="text-xs sm:text-sm text-orange-700">
                                Track your journey with our AI-powered placement tools
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
                    <ServicesTabs services={servicesUsed} />    
                </CardContent>
            </Card>


            {/* Activity Summary Card */}
            <Card className="bg-white/30 backdrop-blur-xl border-white/40 shadow-2xl">
                <CardHeader className="px-4 sm:px-6 pt-4 sm:pt-6">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
                            {/* <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" /> */}
                        </div>
                        <div className="min-w-0 flex-1">
                            <CardTitle className="text-lg sm:text-xl text-orange-900">Recent Activity</CardTitle>
                            <CardDescription className="text-xs sm:text-sm text-orange-700">
                                Your latest interactions with our platform
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                {/* <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-white/40 rounded-lg border border-white/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <FileText className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-orange-900">Updated ATS Resume</p>
                                <p className="text-sm text-orange-700">3 days ago</p>
                            </div>
                            <Badge variant="secondary" className="bg-blue-100/60 text-blue-800">
                                Completed
                            </Badge>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-white/40 rounded-lg border border-white/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                                <Brain className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-orange-900">Completed AI Interview Practice</p>
                                <p className="text-sm text-orange-700">2 days ago</p>
                            </div>
                            <Badge variant="secondary" className="bg-purple-100/60 text-purple-800">
                                Score: 85%
                            </Badge>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-white/40 rounded-lg border border-white/50">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                                <MessageSquare className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-orange-900">Generated Cover Letter</p>
                                <p className="text-sm text-orange-700">1 week ago</p>
                            </div>
                            <Badge variant="secondary" className="bg-green-100/60 text-green-800">
                                Used
                            </Badge>
                        </div>
                    </div>
                </CardContent> */}
            </Card>
        </div>
    )

// Tabs component for services
function ServicesTabs({ services }: { services: any }, navigateToPage: any) {
    const [activeTab, setActiveTab] = useState(0);
    return (
        <div>
            <div className="flex border-b border-orange-200 mb-3 sm:mb-4 overflow-x-auto no-scrollbar -mx-2 sm:mx-0 px-2 sm:px-0">
                {services.map((service:any, idx:any) => (
                    <button
                        key={service.name}
                        className={`px-3 sm:px-4 md:px-6 py-2 font-medium text-orange-900 transition-all duration-200 focus:outline-none whitespace-nowrap flex-shrink-0 ${activeTab === idx ? 'border-b-4 border-orange-500 bg-white/50' : 'hover:bg-orange-100/40'}`}
                        onClick={() => {
                            setActiveTab(idx);
                            // navigateToPage(service.href);
                        }}
                    >
                        <span className="flex items-center gap-1 sm:gap-2">
                            {React.createElement(service.icon, { className: "w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" })}
                            <span className="text-xs sm:text-sm md:text-base">{service.name}</span>
                        </span>
                    </button>
                ))}
            </div>
            <div className="p-4 sm:p-5 md:p-6 bg-white/40 rounded-xl shadow-lg border border-white/50">
                <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${services[activeTab].color} rounded-lg flex items-center justify-center shadow-lg flex-shrink-0`}>
                        {React.createElement(services[activeTab].icon, { className: "w-5 h-5 sm:w-6 sm:h-6 text-white" })}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-2">
                            <h3 className="font-bold text-orange-900 text-base sm:text-lg break-words">{services[activeTab].name}</h3>
                            <Badge variant="secondary" className="bg-green-100/60 text-green-700 text-xs w-fit">
                                {services[activeTab].status}
                            </Badge>
                        </div>
                        <p className="text-orange-700 text-xs sm:text-sm mb-3 leading-relaxed break-words">
                            {services[activeTab].description}
                        </p>
                        {/* <div className="flex items-center gap-2 text-xs text-orange-600">
                            <Clock className="w-3 h-3" />
                            <span>Last used: {services[activeTab].lastUsed}</span>
                        </div> */}
                    </div>
                </div>
            </div>
        </div>
    );
}

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-300 via-amber-400 to-yellow-500 flex relative">
            {/* Mobile Overlay */}
            {mobileMenuOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed lg:static inset-y-0 left-0 z-50
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                ${sidebarCollapsed && !mobileMenuOpen ? 'w-64 lg:w-16' : 'w-64'}
                bg-white/20 backdrop-blur-xl border-r border-white/30 shadow-lg transition-all duration-300 flex flex-col
            `}>
                {/* Logo & Toggle */}
                <div className="p-3 sm:p-4 border-b border-white/30 flex items-center justify-between">
                    {!sidebarCollapsed && (
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-md flex-shrink-0">
                                <span className="text-white font-bold text-base sm:text-lg">🎓</span>
                            </div>
                            <span className="font-bold text-orange-900 text-sm sm:text-base truncate">Candidate Portal</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        {!sidebarCollapsed && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setMobileMenuOpen(false)}
                                className="lg:hidden hover:bg-white/20 text-orange-900"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSidebarCollapsed(!sidebarCollapsed);
                                setMobileMenuOpen(false);
                            }}
                            className="hidden lg:flex hover:bg-white/20 text-orange-900"
                        >
                            {sidebarCollapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        </Button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-2 sm:p-3 md:p-4 overflow-y-auto">
                    <div className="space-y-1 sm:space-y-2">
                        {sidebarItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setMobileMenuOpen(false);
                                    if (item.id === 'dashboard') {
                                        setCurrentPage('dashboard');
                                    } else if (item.modal) {
                                        setShowReportModal(true);
                                    } else {
                                        navigateToPage(item.href);
                                    }
                                }}
                                className={`w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg transition-all duration-200 hover:bg-white/20 group ${
                                    currentPage === item.id ? 'bg-white/30 border border-white/50 text-orange-900 shadow-md' : 'text-orange-800 hover:text-orange-900'
                                }`}
                            >
                                <item.icon className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 flex-shrink-0 ${
                                    currentPage === item.id ? 'text-orange-700' : 'text-orange-600'
                                }`} />
                                {!sidebarCollapsed && (
                                    <span className="font-medium text-sm sm:text-base truncate">
                                        {item.label}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </nav>

                {/* Logout */}
                <div className="p-2 sm:p-3 md:p-4 border-t border-white/30">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg transition-all duration-200 hover:bg-red-100/30 text-orange-800 hover:text-red-700 group"
                    >
                        <LogOut className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 group-hover:text-red-600 transition-colors duration-200 flex-shrink-0" />
                        {!sidebarCollapsed && (
                            <span className="font-medium text-sm sm:text-base">
                                Logout
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
                {/* Header */}
                <header className="bg-white/20 backdrop-blur-md border-b border-white/30 px-3 sm:px-4 md:px-6 py-3 sm:py-4 shadow-sm sticky top-0 z-30">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setMobileMenuOpen(true)}
                                className="lg:hidden hover:bg-white/20 text-orange-900 flex-shrink-0"
                            >
                                <Menu className="w-5 h-5" />
                            </Button>
                            <div className="min-w-0">
                                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-orange-900 truncate">
                                    Candidate Dashboard
                                </h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                            <Button
                                onClick={handleLogout}
                                className="bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 px-3 sm:px-4 md:px-6 text-xs sm:text-sm md:text-base"
                            >
                                Logout
                            </Button>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-auto">
                    {renderDashboardHome()}
                </main>
                {/* Interview Report Modal */}
                {showReportModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 sm:p-6">
                        <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
                            <button
                                className="absolute top-3 right-3 sm:top-4 sm:right-4 text-orange-600 hover:text-red-600 z-10"
                                onClick={() => setShowReportModal(false)}
                            >
                                <X className="w-5 h-5 sm:w-6 sm:h-6" />
                            </button>
                            <h2 className="text-xl sm:text-2xl font-bold text-orange-900 mb-3 sm:mb-4 flex items-center gap-2 pr-8">
                                <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 flex-shrink-0" /> 
                                <span>Interview Report</span>
                            </h2>
                            <div className="mb-4 sm:mb-6">
                                <label className="block text-orange-800 font-medium mb-2 text-sm sm:text-base">Enter Interview ID</label>
                                <input
                                    type="text"
                                    value={interviewId}
                                    onChange={e => setInterviewId(e.target.value)}
                                    className="w-full border border-orange-300 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-orange-400"
                                    placeholder="Interview ID"
                                />
                            </div>

                            
                            <Button
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-md hover:shadow-xl transition-all duration-300 text-sm sm:text-base py-2 sm:py-2.5"
                            disabled={!interviewId || downloading}
                            // onClick={async () => {
                            //     if (!interviewId) return;
                            //     try {
                            //     setDownloading(true);

                            //     // Get the authorization token
                            //     const token = localStorage.getItem("token");
                            //     if (!token) {
                            //         throw new Error("No authorization token found");
                            //     }

                            //     // Construct the URL with session ID
                            //     const reportUrl = `https://node.skillara.asia/api/users/reports/${interviewId}/download`;
                                
                            //     // Open the PDF in a new tab with authorization header
                            //     const newWindow = window.open('', '_blank');
                            //     if (newWindow) {
                            //         // Create a form to submit with the authorization header
                            //         const form = document.createElement('form');
                            //         form.method = 'GET';
                            //         form.action = reportUrl;
                            //         form.target = '_blank';
                                    
                            //         // Add authorization header via fetch and then open the blob URL
                            //         const response = await fetch(reportUrl, {
                            //             method: 'GET',
                            //             headers: {
                            //                 'Authorization': `Bearer ${token}`,
                            //             },
                            //         });

                            //         if (!response.ok) {
                            //             throw new Error(`Failed to fetch report: ${response.status} ${response.statusText}`);
                            //         }

                            //         // Get the PDF blob and create object URL
                            //         const blob = await response.blob();
                            //         const pdfUrl = window.URL.createObjectURL(blob);
                                    
                            //         // Open the PDF in new tab
                            //         newWindow.location.href = pdfUrl;
                                    
                            //         // Clean up the object URL after a delay
                            //         setTimeout(() => {
                            //             window.URL.revokeObjectURL(pdfUrl);
                            //         }, 1000);
                            //     } else {
                            //         throw new Error("Failed to open new tab. Please check your popup blocker settings.");
                            //     }

                            //     setShowReportModal(false);
                            //     setInterviewId("");
                            //     } catch (error) {
                            //     console.error('Error opening report:', error);
                            //     alert(`Error opening report: ${error instanceof Error ? error.message : 'Unknown error'}`);
                            //     } finally {
                            //     setDownloading(false);
                            //     }
                            // }}
                            // onClick={() => {
                            //     if (!interviewId) return;
                            //     try {
                            //       const token = localStorage.getItem("token");
                            //       if (!token) throw new Error("No authorization token found");
                              
                            //       const reportUrl =
                            //         `https://node.skillara.asia/api/users/reports/${interviewId}/download?token=${token}`;
                            //       window.open(reportUrl, "_blank");
                              
                            //       setShowReportModal(false);
                            //       setInterviewId("");
                            //     } catch (error) {
                            //       console.error("Error opening report:", error);
                            //       alert(`Error opening report: ${error.message}`);
                            //     }
                            //   }}

                            onClick={async () => {
                                if (!interviewId) return;
                              
                                try {
                                  const token = localStorage.getItem("token");
                                  if (!token) throw new Error("No authorization token found");
                              
                                  const reportUrl = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/users/reports/${interviewId}/download`;
                              
                                  // Fetch PDF from backend with Authorization header
                                  const response = await fetch(reportUrl, {
                                    headers: {
                                      Authorization: `Bearer ${token}`,
                                    },
                                  });
                              
                                  if (!response.ok) {
                                    const errorData = await response.json();
                                    throw new Error(errorData.message || "Failed to fetch report");
                                  }
                              
                                  const blob = await response.blob();
                                  const blobUrl = URL.createObjectURL(blob);
                              
                                  // --- OPTION 1: Open PDF in WebView / new tab ---
                                  window.open(blobUrl, "_blank");
                              
                                  // --- OPTION 2: Trigger download ---
                                  const link = document.createElement("a");
                                  link.href = blobUrl;
                              
                                  // Use the original file name from the backend if available
                                  const contentDisposition = response.headers.get("Content-Disposition");
                                  let fileName = "report.pdf";
                                  if (contentDisposition) {
                                    const match = contentDisposition.match(/filename="(.+)"/);
                                    if (match && match[1]) fileName = match[1];
                                  }
                              
                                  link.download = fileName;
                                  document.body.appendChild(link);
                                  link.click();
                                  link.remove();
                              
                                  setShowReportModal(false);
                                  setInterviewId("");
                                } catch (error) {
                                  console.error("Error opening or downloading report:", error);
                                //   alert(`Error: ${error.message}`);
                                console.error("Error opening or downloading report:", error);
                                }
                              }}                 
                            >
                            {downloading ? "Downloading..." : "Download Report PDF"}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Help Button */}
            <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-20">
                <Button className="rounded-full w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/70 hover:bg-blue-600/80 backdrop-blur-sm shadow-xl hover:shadow-2xl hover:scale-110 transition-all duration-300 group border-0">
                    <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                </Button>
            </div>
        </div>
    )
}

export default AIDashboard