"use client";
import React, { useState, useEffect } from 'react';
import { Mail, Send, Bot, CheckCircle, Users, Brain, Zap, TrendingUp, MessageSquare, Activity } from 'lucide-react';

export default function ContactPage() {
  // Add custom CSS for animations
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const floatingAnimation = {
    animation: 'float 6s ease-in-out infinite'
  };

  // Inject CSS for floating animation
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-20px); }
      }
      .animate-float { animation: float 6s ease-in-out infinite; }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setEmail('');
    }, 1500);
  };

  const handleKeyPress = (e:any) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-violet-600 via-purple-600 to-violet-800 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.1)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.1)_75%,rgba(255,255,255,0.1))] bg-[length:60px_60px]"></div>
      </div>
      
      {/* Modern AI Visual Elements */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div className="w-full max-w-6xl mx-auto px-8">
          
          {/* Neural Network Visualization */}
          <div className="relative">
            
            {/* Central AI Hub */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                {/* Outer pulsing ring */}
                <div className="absolute w-48 h-48 bg-gradient-to-r from-cyan-400/20 to-purple-400/20 rounded-full animate-pulse"></div>
                {/* Middle ring */}
                <div className="absolute top-2 left-2 w-44 h-44 bg-gradient-to-r from-blue-400/30 to-violet-400/30 rounded-full blur-sm"></div>
                {/* Core */}
                <div className="relative w-48 h-48 bg-gradient-to-r from-violet-500/40 to-purple-500/40 rounded-full border-2 border-white/30 flex items-center justify-center backdrop-blur-lg">
                  <div className="w-32 h-32 bg-gradient-to-r from-white/20 to-white/10 rounded-full flex items-center justify-center border border-white/20">
                    <div className="w-20 h-20 bg-gradient-to-r from-cyan-400/50 to-purple-400/50 rounded-full flex items-center justify-center">
                      <Brain className="w-12 h-12 text-white animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Data Nodes */}
            <div className="absolute top-12 left-12 transform -translate-x-1/2 -translate-y-1/2 animate-float">
              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-lg rounded-2xl p-6 border border-blue-400/30 w-56 shadow-2xl">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-white/90 font-semibold">AI Performance</span>
                </div>
                <div className="text-white/70 text-2xl font-bold mb-3">98.7%</div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-400 to-cyan-400 h-2 rounded-full shadow-sm" style={{ width: '98%' }}></div>
                </div>
                <div className="text-white/50 text-xs mt-2">Accuracy Rate</div>
              </div>
            </div>
            
            <div className="absolute top-12 right-12 transform translate-x-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: '0.5s' }}>
              <div className="bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-lg rounded-2xl p-6 border border-emerald-400/30 w-56 shadow-2xl">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-400 to-green-400 rounded-xl flex items-center justify-center shadow-lg">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-white/90 font-semibold">Live Sessions</span>
                </div>
                <div className="text-white/70 text-2xl font-bold mb-3">47</div>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-sm"></div>
                  <span className="text-white/60 text-sm">Active Now</span>
                </div>
              </div>
            </div>
            
            <div className="absolute bottom-12 left-12 transform -translate-x-1/2 translate-y-1/2 animate-float" style={{ animationDelay: '1s' }}>
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-6 border border-purple-400/30 w-56 shadow-2xl">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl flex items-center justify-center shadow-lg">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-white/90 font-semibold">Candidates</span>
                </div>
                <div className="text-white/70 text-2xl font-bold mb-3">2,847</div>
                <div className="text-white/50 text-xs">+127 this week</div>
              </div>
            </div>
            
            <div className="absolute bottom-12 right-12 transform translate-x-1/2 translate-y-1/2 animate-float" style={{ animationDelay: '1.5s' }}>
              <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-lg rounded-2xl p-6 border border-orange-400/30 w-56 shadow-2xl">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-red-400 rounded-xl flex items-center justify-center shadow-lg">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-white/90 font-semibold">AI Insights</span>
                </div>
                <div className="text-white/70 text-2xl font-bold mb-3">Live</div>
                <div className="text-white/50 text-xs">Real-time Analysis</div>
              </div>
            </div>
            
            {/* Advanced Connecting Network */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]">
              <svg className="w-full h-full">
                <defs>
                  <linearGradient id="connectionGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(59, 130, 246, 0.6)' }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(147, 51, 234, 0.6)' }} />
                  </linearGradient>
                  <linearGradient id="connectionGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(16, 185, 129, 0.6)' }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(59, 130, 246, 0.6)' }} />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge> 
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                
                {/* Primary connections */}
                <line x1="300" y1="300" x2="150" y2="150" stroke="url(#connectionGradient1)" strokeWidth="2" filter="url(#glow)" strokeDasharray="8,4">
                  <animate attributeName="stroke-dashoffset" values="0;12" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
                </line>
                <line x1="300" y1="300" x2="450" y2="150" stroke="url(#connectionGradient2)" strokeWidth="2" filter="url(#glow)" strokeDasharray="8,4">
                  <animate attributeName="stroke-dashoffset" values="0;12" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" begin="0.5s" />
                </line>
                <line x1="300" y1="300" x2="150" y2="450" stroke="url(#connectionGradient1)" strokeWidth="2" filter="url(#glow)" strokeDasharray="8,4">
                  <animate attributeName="stroke-dashoffset" values="0;12" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" begin="1s" />
                </line>
                <line x1="300" y1="300" x2="450" y2="450" stroke="url(#connectionGradient2)" strokeWidth="2" filter="url(#glow)" strokeDasharray="8,4">
                  <animate attributeName="stroke-dashoffset" values="0;12" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" begin="1.5s" />
                </line>
                
                {/* Secondary neural paths */}
                <line x1="150" y1="150" x2="450" y2="150" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4,6">
                  <animate attributeName="stroke-dashoffset" values="0;10" dur="4s" repeatCount="indefinite" />
                </line>
                <line x1="150" y1="450" x2="450" y2="450" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4,6">
                  <animate attributeName="stroke-dashoffset" values="0;10" dur="4s" repeatCount="indefinite" />
                </line>
                <line x1="150" y1="150" x2="150" y2="450" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4,6">
                  <animate attributeName="stroke-dashoffset" values="0;10" dur="4s" repeatCount="indefinite" />
                </line>
                <line x1="450" y1="150" x2="450" y2="450" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="4,6">
                  <animate attributeName="stroke-dashoffset" values="0;10" dur="4s" repeatCount="indefinite" />
                </line>
                
                {/* Data pulse points */}
                <circle cx="225" cy="225" r="3" fill="rgba(59, 130, 246, 0.8)">
                  <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="375" cy="225" r="3" fill="rgba(16, 185, 129, 0.8)">
                  <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite" begin="0.5s" />
                  <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" begin="0.5s" />
                </circle>
                <circle cx="225" cy="375" r="3" fill="rgba(147, 51, 234, 0.8)">
                  <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite" begin="1s" />
                  <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" begin="1s" />
                </circle>
                <circle cx="375" cy="375" r="3" fill="rgba(249, 115, 22, 0.8)">
                  <animate attributeName="r" values="3;8;3" dur="2s" repeatCount="indefinite" begin="1.5s" />
                  <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" begin="1.5s" />
                </circle>
              </svg>
            </div>
            
            {/* Floating particles */}
            <div className="absolute inset-0">
              <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400/60 rounded-full animate-ping"></div>
              <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-purple-400/60 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-green-400/60 rounded-full animate-ping" style={{ animationDelay: '2s' }}></div>
              <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-orange-400/60 rounded-full animate-ping" style={{ animationDelay: '3s' }}></div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="relative z-10 container mx-auto px-6">
        <div className="min-h-screen flex items-center">
          <div className="w-full max-w-6xl mx-auto">
            {/* Main Content Row - Headline and Form */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
              
              {/* Left Section - Headline & Features */}
              <div className="flex-1 space-y-8 max-w-2xl">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-lg rounded-xl flex items-center justify-center border border-white/30">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-white/90 font-semibold text-xl">AI Interviewer</span>
                </div>
                
                <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                  Transform Your
                  <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                    Hiring Process
                  </span>
                </h1>
                
                <p className="text-xl text-white/80 leading-relaxed">
                  Streamline recruitment with AI-powered interviews. Find the perfect candidates faster, smarter, and more efficiently than ever before.
                </p>
                
                <div className="grid grid-cols-2 gap-6 pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-green-500/30">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                    </div>
                    <div>
                      <div className="text-white/90 font-medium">24/7 Support</div>
                      <div className="text-white/60 text-sm">Always available</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-blue-500/30">
                      <Zap className="w-5 h-5 text-blue-300" />
                    </div>
                    <div>
                      <div className="text-white/90 font-medium">Quick Setup</div>
                      <div className="text-white/60 text-sm">Ready in minutes</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-purple-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-purple-500/30">
                      <Users className="w-5 h-5 text-purple-300" />
                    </div>
                    <div>
                      <div className="text-white/90 font-medium">Team Collaboration</div>
                      <div className="text-white/60 text-sm">Seamless workflow</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-orange-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-orange-500/30">
                      <Brain className="w-5 h-5 text-orange-300" />
                    </div>
                    <div>
                      <div className="text-white/90 font-medium">Smart Analytics</div>
                      <div className="text-white/60 text-sm">Data-driven insights</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Section - Email Form */}
              <div className="flex-shrink-0 w-full max-w-md">
                <div className="bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
                  <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-violet-400 to-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Mail className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Get Started Today</h2>
                    <p className="text-white/70 leading-relaxed">Join thousands of companies transforming their hiring process with AI interviews</p>
                  </div>

                  {submitted ? (
                    <div className="text-center py-8">
                      <div className="w-20 h-20 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                        <CheckCircle className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">Welcome Aboard!</h3>
                      <p className="text-white/70 leading-relaxed mb-6">We&apos;ll be in touch shortly to get you started with AI interviews.</p>
                      <button 
                        onClick={() => setSubmitted(false)}
                        className="text-violet-200 hover:text-white transition-colors duration-200 text-sm underline"
                      >
                        Send another email
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="relative">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Enter your work email"
                          className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-white/40 transition-all duration-200 backdrop-blur-sm"
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <Mail className="w-5 h-5 text-white/40" />
                        </div>
                      </div>

                      <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-white to-white/90 hover:from-white/90 hover:to-white text-violet-700 font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                      >
                        {isSubmitting ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-violet-700 border-t-transparent rounded-full animate-spin mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <Send className="w-5 h-5 mr-2" />
                            Start Free Trial
                          </div>
                        )}
                      </button>

                      <div className="text-center">
                        <p className="text-white/50 text-sm">
                          No credit card required • Free 14-day trial
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Contact Email */}
                <div className="mt-6 text-center">
                  <p className="text-white/60 text-sm mb-2">Questions? We&apos;re here to help:</p>
                  <a 
                    href="mailto:support@aiinterviewer.com" 
                    className="inline-flex items-center text-white/80 hover:text-white transition-colors duration-200 text-sm font-medium"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    support@aiinterviewer.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}