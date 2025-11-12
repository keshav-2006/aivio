"use client";
import { useState, useEffect } from "react";
import HeroSection from "./HeroSection";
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
        className={`fixed left-1/2 -translate-x-1/2 z-50 rounded-2xl ${
          isScrolled 
            ? 'top-3 w-[70%] max-w-4xl bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 shadow-2xl' 
            : 'top-6 w-[calc(100%-3rem)] bg-slate-900/90 backdrop-blur-md border border-slate-700/40 shadow-xl'
        }`}
        style={{
          transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
        }}
      >
        <div className={`w-full ${
          isScrolled ? 'px-3 sm:px-4 lg:px-4' : 'px-4 sm:px-6 lg:px-6'
        }`}
        style={{
          transition: 'padding 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
        }}>
          <div className={`flex items-center justify-between ${
            isScrolled ? 'h-12' : 'h-16 lg:h-14'
          }`}
          style={{
            transition: 'height 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
          }}>
            
            {/* Enhanced Logo Section */}
            <div className="flex-shrink-0 group">
              <div className="flex items-center cursor-pointer">
                <span className={`font-bold ${
                  isScrolled 
                    ? 'text-lg lg:text-xl text-slate-100' 
                    : 'text-xl lg:text-2xl text-white'
                }`}
                style={{
                  transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                }}>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-400">Aivio</span>
                </span>
              </div>
            </div>

            {/* Enhanced Desktop Navigation Links */}
            <div className={`hidden lg:flex items-center ${
              isScrolled ? 'space-x-0.5' : 'space-x-1'
            }`}
            style={{
              transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
            }}>
              {navItems.map((item, idx) => (
                <a
                  key={`nav-${idx}`}
                  href={item.link}
                  onClick={(e) => handleSmoothScroll(e, item.link)}
                  className={`relative rounded-lg font-medium group ${
                    isScrolled 
                      ? 'px-2 py-1.5 text-xs text-slate-200 hover:text-yellow-400' 
                      : 'px-3 py-2 text-sm text-white hover:text-yellow-400'
                  }`}
                  style={{
                    transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                  }}
                >
                  <span className="relative z-10">{item.name}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-amber-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 scale-95 group-hover:scale-100"></div>
                  <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-yellow-400 to-amber-400 transition-all duration-300 group-hover:w-full group-hover:left-0 rounded-full"></div>
                </a>
              ))}
            </div>

            {/* Interview Mode Toggle */}
            <div className={`hidden lg:flex items-center ${
              isScrolled ? 'mx-2' : 'mx-4'
            }`}
            style={{
              transition: 'margin 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
            }}>
              <div className={`flex items-center rounded-lg bg-slate-800/50 border border-slate-700/50 ${
                isScrolled ? 'gap-1.5 px-2 py-1' : 'gap-2 px-3 py-1.5'
              }`}
              style={{
                transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
              }}>
                <span className={`font-medium ${
                  isScrolled ? 'text-[10px]' : 'text-xs'
                } ${interviewMode === 'free' ? 'text-yellow-400' : 'text-slate-400'}`}
                style={{
                  transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                }}>
                  Free Trial
                </span>
                <button
                  onClick={toggleInterviewMode}
                  className={`relative rounded-full focus:outline-none ${
                    isScrolled ? 'w-9 h-5' : 'w-11 h-6'
                  } ${
                    interviewMode === 'paid' 
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-400' 
                      : 'bg-slate-600'
                  }`}
                  style={{
                    transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                  }}
                  aria-label="Toggle interview mode"
                >
                  <span className={`absolute top-0.5 left-0.5 bg-white rounded-full shadow-md ${
                    isScrolled ? 'w-4 h-4' : 'w-5 h-5'
                  } ${
                    interviewMode === 'paid' ? (isScrolled ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0'
                  }`}
                  style={{
                    transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                  }}></span>
                </button>
                <span className={`font-medium ${
                  isScrolled ? 'text-[10px]' : 'text-xs'
                } ${interviewMode === 'paid' ? 'text-yellow-400' : 'text-slate-400'}`}
                style={{
                  transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                }}>
                  Paid Mode
                </span>
              </div>
            </div>

            {/* Enhanced Desktop Action Buttons */}
            <div className={`hidden lg:flex items-center ${
              isScrolled ? 'space-x-2' : 'space-x-3'
            }`}
            style={{
              transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
            }}>
              <button
                onClick={handlelogin}
                className={`relative rounded-lg font-medium overflow-hidden group ${
                  isScrolled
                    ? 'px-3 py-1.5 text-xs bg-transparent border border-slate-400 text-slate-200 hover:border-yellow-400 hover:text-yellow-400'
                    : 'px-4 py-2 text-sm bg-transparent border border-yellow-400 text-yellow-400 hover:text-slate-900'
                }`}
                style={{
                  transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                }}
              >
                <span className="relative z-10">Login</span>
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-400 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
              </button>
              <button
                onClick={handleregister}
                className={`relative rounded-lg font-semibold overflow-hidden group bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-900 hover:from-yellow-300 hover:to-amber-400 shadow-lg hover:shadow-yellow-400/25 hover:scale-105 ${
                  isScrolled ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
                }`}
                style={{
                  transition: 'all 1200ms cubic-bezier(0.25, 0.1, 0.25, 1)'
                }}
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
