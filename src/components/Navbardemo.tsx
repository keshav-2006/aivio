"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import HeroSection from "./HeroSection";
import HeroSection1 from "./HeroSection1";
import HeroSection3 from "./HeroSection3";
// import { AuroraHero } from "./HeroSection4";
import { useRouter } from 'next/navigation';

export function NavbarDemo() {
  const navItems = [
    {
      name: "Home",
      link: "#home",
    },
    {
      name: "Features",
      link: "#features",
    },
    {
      name: "About us",
      link: "#about",
    },
    {
      name: "Testimonials",
      link: "#testimonials",
    },
    {
      name: "Contact",
      link: "#contact",
    },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [interviewMode, setInterviewMode] = useState<'free' | 'paid'>('free');
  const router = useRouter();

  // Load interview mode from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('interviewMode') as 'free' | 'paid' | null;
      if (savedMode) {
        setInterviewMode(savedMode);
      } else {
        // Default to free mode
        localStorage.setItem('interviewMode', 'free');
      }
    }
  }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 100); // Change navbar appearance after 100px scroll
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll function
  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const target = document.querySelector(targetId);
    if (target) {
      const offsetTop = target.getBoundingClientRect().top + window.scrollY - 80; // Account for fixed navbar
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
    setIsMobileMenuOpen(false);
  };

  const handlelogin = () => {
    console.log("Login button clicked");
    router.push('/login');
  };

  const handleregister = () => {
    console.log("Register button clicked");
    router.push('/register');
  };

  // Toggle interview mode between free and paid
  const toggleInterviewMode = () => {
    const newMode = interviewMode === 'free' ? 'paid' : 'free';
    setInterviewMode(newMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('interviewMode', newMode);
    }
    console.log(`Interview mode switched to: ${newMode}`);
  };

  return (
    <div className="relative w-full">
      {/* Enhanced Floating Custom Navbar - Positioned within hero section */}
      <nav 
        className={`fixed top-6 left-6 right-6 z-50 transition-all duration-500 ease-in-out rounded-2xl ${
          isScrolled 
            ? 'bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 shadow-2xl' 
            : 'bg-slate-900/90 backdrop-blur-md border border-slate-700/40 shadow-xl'
        }`}
      >
        <div className="w-full px-4 sm:px-6 lg:px-6">
          <div className="flex items-center justify-between h-16 lg:h-14">
            
            {/* Enhanced Logo Section */}
            <div className="flex-shrink-0 group">
              <div className="flex items-center cursor-pointer">
                <div className="relative">
                  <div className="w-8 h-8 lg:w-9 lg:h-9 bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-400 rounded-lg lg:rounded-xl flex items-center justify-center mr-3 shadow-lg group-hover:shadow-yellow-400/25 transition-all duration-300 group-hover:scale-105">
                    <span className="text-slate-900 font-bold text-lg lg:text-xl">+</span>
                  </div>
                  <div className="absolute -inset-1 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-lg lg:rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                </div>
                <span className={`font-bold text-xl lg:text-2xl transition-colors duration-300 ${
                  isScrolled ? 'text-slate-100' : 'text-white'
                }`}>
                  S<span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-400">A</span>I
                </span>
              </div>
            </div>

            {/* Enhanced Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item, idx) => (
                <a
                  key={`nav-${idx}`}
                  href={item.link}
                  onClick={(e) => handleSmoothScroll(e, item.link)}
                  className={`relative px-3 py-2 rounded-lg font-medium transition-all duration-300 group text-sm ${
                    isScrolled 
                      ? 'text-slate-200 hover:text-yellow-400' 
                      : 'text-white hover:text-yellow-400'
                  }`}
                >
                  <span className="relative z-10">{item.name}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-amber-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 scale-95 group-hover:scale-100"></div>
                  <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-yellow-400 to-amber-400 transition-all duration-300 group-hover:w-full group-hover:left-0 rounded-full"></div>
                </a>
              ))}
            </div>

            {/* Interview Mode Toggle */}
            <div className="hidden lg:flex items-center mx-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <span className={`text-xs font-medium transition-colors ${interviewMode === 'free' ? 'text-yellow-400' : 'text-slate-400'}`}>
                  Free Trial
                </span>
                <button
                  onClick={toggleInterviewMode}
                  className={`relative w-11 h-6 rounded-full transition-all duration-300 focus:outline-none ${
                    interviewMode === 'paid' 
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-400' 
                      : 'bg-slate-600'
                  }`}
                  aria-label="Toggle interview mode"
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                    interviewMode === 'paid' ? 'translate-x-5' : 'translate-x-0'
                  }`}></span>
                </button>
                <span className={`text-xs font-medium transition-colors ${interviewMode === 'paid' ? 'text-yellow-400' : 'text-slate-400'}`}>
                  Paid Mode
                </span>
              </div>
            </div>

            {/* Enhanced Desktop Action Buttons */}
            <div className="hidden lg:flex items-center space-x-3">
              <button
                onClick={handlelogin}
                className={`relative px-4 py-2 rounded-lg font-medium transition-all duration-300 overflow-hidden group text-sm ${
                  isScrolled
                    ? 'bg-transparent border border-slate-400 text-slate-200 hover:border-yellow-400 hover:text-yellow-400'
                    : 'bg-transparent border border-yellow-400 text-yellow-400 hover:text-slate-900'
                }`}
              >
                <span className="relative z-10">Login</span>
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-400 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
              </button>
              <button
                onClick={handleregister}
                className="relative px-4 py-2 rounded-lg font-semibold transition-all duration-300 overflow-hidden group bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-900 hover:from-yellow-300 hover:to-amber-400 shadow-lg hover:shadow-yellow-400/25 hover:scale-105 text-sm"
              >
                <span className="relative z-10">Register</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </div>

            {/* Enhanced Mobile menu button */}
            <div className="lg:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`p-2 rounded-lg transition-all duration-300 focus:outline-none ${
                  isScrolled
                    ? 'text-slate-200 hover:text-yellow-400 hover:bg-slate-800/50'
                    : 'text-white hover:text-yellow-400 hover:bg-slate-700/50'
                }`}
                aria-label="Toggle menu"
              >
                <div className="relative w-6 h-6">
                  <span className={`absolute top-1 left-0 w-6 h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2.5' : ''}`}></span>
                  <span className={`absolute top-3 left-0 w-6 h-0.5 bg-current transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-0' : ''}`}></span>
                  <span className={`absolute top-5 left-0 w-6 h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`}></span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Mobile Navigation Menu */}
        <div className={`lg:hidden overflow-hidden transition-all duration-500 ${isMobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="bg-slate-900/95 backdrop-blur-xl border-t border-slate-700/50">
            <div className="px-4 pt-4 pb-6 space-y-2 max-h-80 overflow-y-auto">
              {navItems.map((item, idx) => (
                <a
                  key={`mobile-nav-${idx}`}
                  href={item.link}
                  onClick={(e) => handleSmoothScroll(e, item.link)}
                  className="block px-4 py-3 rounded-lg text-slate-200 hover:text-yellow-400 hover:bg-slate-800/50 transition-all duration-300 font-medium"
                >
                  {item.name}
                </a>
              ))}
              
              {/* Mobile Interview Mode Toggle */}
              <div className="pt-4 pb-2">
                <div className="flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <span className={`text-sm font-medium transition-colors ${interviewMode === 'free' ? 'text-yellow-400' : 'text-slate-400'}`}>
                    Free Trial
                  </span>
                  <button
                    onClick={toggleInterviewMode}
                    className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none ${
                      interviewMode === 'paid' 
                        ? 'bg-gradient-to-r from-yellow-400 to-amber-400' 
                        : 'bg-slate-600'
                    }`}
                    aria-label="Toggle interview mode"
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                      interviewMode === 'paid' ? 'translate-x-6' : 'translate-x-0'
                    }`}></span>
                  </button>
                  <span className={`text-sm font-medium transition-colors ${interviewMode === 'paid' ? 'text-yellow-400' : 'text-slate-400'}`}>
                    Paid Mode
                  </span>
                </div>
              </div>
              
              {/* Enhanced Mobile Action Buttons */}
              <div className="pt-2 space-y-3">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handlelogin();
                  }}
                  className="w-full bg-transparent border-2 border-slate-400 text-slate-200 hover:border-yellow-400 hover:text-yellow-400 px-6 py-3 rounded-xl font-medium transition-all duration-300"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleregister();
                  }}
                  className="w-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:from-yellow-300 hover:to-amber-400 text-slate-900 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg"
                >
                  Register
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Add smooth scroll CSS */}
      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }
      `}</style>

      {/* Page Content - No padding top so hero section starts from top */}
      <div className="w-full">
        <HeroSection />
      </div>
    </div>
  );
}
