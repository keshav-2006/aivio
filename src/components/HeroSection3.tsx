import React from 'react';
import { ArrowRight, Mic, Brain, CheckCircle, Play } from 'lucide-react';

const HeroSection3 = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      {/* Glassmorphism Background Layers */}
      <div className="absolute inset-0">
        {/* Main gradient base */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-red-950"></div>
        
        {/* Glassmorphism shapes */}
        <div className="absolute top-10 right-10 w-96 h-96 bg-gradient-to-br from-red-500/20 via-red-600/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-tr from-red-400/15 via-pink-500/10 to-transparent rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-bl from-red-600/25 via-red-500/5 to-transparent rounded-full blur-3xl animate-pulse delay-500"></div>
        
        {/* Additional glassmorphism elements */}
        <div className="absolute top-1/4 left-1/2 w-48 h-48 bg-gradient-to-r from-red-500/10 to-red-600/5 rounded-full blur-2xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-1/3 right-1/3 w-52 h-52 bg-gradient-to-l from-red-400/15 to-red-500/8 rounded-full blur-2xl animate-pulse delay-3000"></div>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FF0000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      {/* Main Content with Glassmorphism */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          {/* Badge with glassmorphism */}
          <div className="inline-flex items-center gap-2 bg-red-500/10 backdrop-blur-md border border-red-500/20 rounded-full px-6 py-3 mb-8 text-red-400 text-sm font-medium shadow-lg shadow-red-500/10">
            <Brain className="w-4 h-4" />
            <span>AI-Powered Interview Coaching</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
            Master Your
            <span className="block bg-gradient-to-r from-red-400 via-red-500 to-red-600 bg-clip-text text-transparent">
              Interview Skills
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl sm:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Practice with AI, get instant feedback, and land your dream job with confidence.
          </p>

          {/* CTA Buttons with glassmorphism */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button className="group bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl hover:shadow-red-500/25 flex items-center gap-3 text-lg backdrop-blur-sm">
              <Mic className="w-5 h-5" />
              Start Interview Practice
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button className="group bg-gray-900/40 backdrop-blur-md border border-gray-700/50 hover:border-red-500/30 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-300 hover:bg-gray-800/50 flex items-center gap-3 text-lg shadow-lg shadow-black/20">
              <Play className="w-5 h-5" />
              Watch Demo
            </button>
          </div>

          {/* Feature List with glassmorphism cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
            <div className="bg-gray-900/30 backdrop-blur-md border border-gray-700/30 rounded-2xl p-6 flex items-center justify-center gap-3 text-gray-300 hover:bg-gray-800/40 transition-all duration-300 hover:border-red-500/20 shadow-lg shadow-black/20">
              <CheckCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span>Real-time AI Feedback</span>
            </div>
            <div className="bg-gray-900/30 backdrop-blur-md border border-gray-700/30 rounded-2xl p-6 flex items-center justify-center gap-3 text-gray-300 hover:bg-gray-800/40 transition-all duration-300 hover:border-red-500/20 shadow-lg shadow-black/20">
              <CheckCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span>Industry-Specific Questions</span>
            </div>
            <div className="bg-gray-900/30 backdrop-blur-md border border-gray-700/30 rounded-2xl p-6 flex items-center justify-center gap-3 text-gray-300 hover:bg-gray-800/40 transition-all duration-300 hover:border-red-500/20 shadow-lg shadow-black/20">
              <CheckCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <span>Performance Analytics</span>
            </div>
          </div>

          {/* Stats with glassmorphism */}
          <div className="bg-gray-900/20 backdrop-blur-md border border-gray-700/30 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl shadow-black/30">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">10K+</div>
                <div className="text-gray-400">Interviews Practiced</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-red-400 to-red-500 bg-clip-text text-transparent mb-2">95%</div>
                <div className="text-gray-400">Success Rate</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">500+</div>
                <div className="text-gray-400">Companies Covered</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Glassmorphism Elements */}
      <div className="absolute top-20 left-10 w-4 h-4 bg-red-500/20 backdrop-blur-sm rounded-full animate-pulse border border-red-500/30"></div>
      <div className="absolute top-32 right-20 w-3 h-3 bg-red-400/30 backdrop-blur-sm rounded-full animate-pulse delay-1000 border border-red-400/40"></div>
      <div className="absolute bottom-20 left-20 w-5 h-5 bg-red-500/15 backdrop-blur-sm rounded-full animate-pulse delay-500 border border-red-500/25"></div>
      <div className="absolute bottom-32 right-10 w-4 h-4 bg-red-400/25 backdrop-blur-sm rounded-full animate-pulse delay-1500 border border-red-400/35"></div>
      
      {/* Large glassmorphism corner accents */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-red-500/10 via-red-600/5 to-transparent backdrop-blur-sm rounded-br-full"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-red-500/10 via-red-600/5 to-transparent backdrop-blur-sm rounded-tl-full"></div>
      
      {/* Additional glassmorphism decorative elements */}
      <div className="absolute top-1/4 right-20 w-24 h-24 bg-red-500/5 backdrop-blur-md rounded-full border border-red-500/10 animate-pulse delay-2000"></div>
      <div className="absolute bottom-1/4 left-20 w-20 h-20 bg-red-400/8 backdrop-blur-md rounded-full border border-red-400/15 animate-pulse delay-2500"></div>
    </section>
  );
};

export default HeroSection3;