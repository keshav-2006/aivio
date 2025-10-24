import React from 'react';
import { ArrowRight, Sparkles, Users, Trophy, ChevronDown, Mic, Brain, Target, Star } from 'lucide-react';

const HeroSection1 = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Main Gradient Background - flowing from right like reference */}
      <div className="absolute inset-0 bg-gradient-to-l from-amber-400 via-orange-500 via-pink-500 to-purple-600"></div>
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-stone-800/60 to-transparent"></div>
      
      {/* Soft overlay to blend with your color palette */}
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/40 via-transparent to-amber-500/20"></div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-amber-300/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-1/2 w-72 h-72 bg-orange-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFFFFF' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}></div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8 text-white text-sm font-medium hover:bg-white/15 transition-all duration-300">
              <Brain className="w-4 h-4" />
              <span>AI-Powered Interview Mastery</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Ace Your
              <span className="block bg-gradient-to-r from-white via-amber-200 to-orange-300 bg-clip-text text-transparent">
                Dream Interview
              </span>
              <span className="block text-4xl sm:text-5xl lg:text-6xl text-white/80 mt-2">
                with AI Confidence
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-xl sm:text-2xl text-white/80 mb-12 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Transform your interview skills with personalized AI coaching and real-time feedback that guarantees success.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center mb-12">
              <button className="group bg-white/90 hover:bg-white text-slate-900 font-semibold px-10 py-5 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl flex items-center gap-3 text-lg backdrop-blur-sm">
                <Mic className="w-6 h-6" />
                Start AI Interview
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button className="group bg-white/10 backdrop-blur-sm border border-white/30 hover:border-white/50 text-white font-semibold px-10 py-5 rounded-2xl transition-all duration-300 hover:bg-white/20 text-lg">
                Watch Demo
              </button>
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white/90 text-sm">
                ✨ Real-time Feedback
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white/90 text-sm">
                🎯 Industry-Specific
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white/90 text-sm">
                📈 Progress Tracking
              </div>
            </div>
          </div>

          {/* Right Content - Stats Cards */}
          <div className="flex-1 lg:flex-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 max-w-md mx-auto">
              
              {/* Stat Card 1 */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-6 text-center hover:bg-white/15 transition-all duration-300 hover:transform hover:scale-105">
                <div className="flex justify-center mb-4">
                  <div className="bg-white/20 p-3 rounded-2xl">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2">150K+</div>
                <div className="text-white/80">Interviews Practiced</div>
              </div>
              
              {/* Stat Card 2 */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-6 text-center hover:bg-white/15 transition-all duration-300 hover:transform hover:scale-105">
                <div className="flex justify-center mb-4">
                  <div className="bg-white/20 p-3 rounded-2xl">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2">94%</div>
                <div className="text-white/80">Success Rate</div>
              </div>
              
              {/* Stat Card 3 */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-3xl p-6 text-center hover:bg-white/15 transition-all duration-300 hover:transform hover:scale-105 sm:col-span-2 lg:col-span-1">
                <div className="flex justify-center mb-4">
                  <div className="bg-white/20 p-3 rounded-2xl">
                    <Target className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-2">2.5M+</div>
                <div className="text-white/80">Job Offers Secured</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="text-center mt-20">
          {/* Trust Indicators */}
          <div className="flex justify-center items-center gap-2 mb-8">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-amber-300 fill-current" />
              ))}
            </div>
            <span className="text-white/80 ml-2">Trusted by 50,000+ professionals</span>
          </div>

          {/* Scroll Indicator */}
          <div className="animate-bounce">
            <ChevronDown className="w-8 h-8 text-white/60 mx-auto" />
          </div>
        </div>
      </div>

      {/* Floating Decorative Elements */}
      <div className="absolute top-20 left-10 animate-float">
        <div className="w-3 h-3 bg-white/40 rounded-full opacity-60 animate-pulse"></div>
      </div>
      <div className="absolute top-32 left-20 animate-float delay-1000">
        <div className="w-2 h-2 bg-white/30 rounded-full opacity-40 animate-pulse"></div>
      </div>
      <div className="absolute bottom-32 left-20 animate-float delay-500">
        <div className="w-4 h-4 bg-white/20 rounded-full opacity-30 animate-pulse"></div>
      </div>
      <div className="absolute bottom-20 left-10 animate-float delay-1500">
        <div className="w-1 h-1 bg-white/50 rounded-full opacity-80 animate-pulse"></div>
      </div>

      {/* Right side floating elements */}
      <div className="absolute top-1/3 right-10 animate-float delay-2000">
        <div className="w-2 h-2 bg-white/30 rounded-full opacity-50"></div>
      </div>
      <div className="absolute bottom-1/3 right-20 animate-float delay-3000">
        <div className="w-3 h-3 bg-white/20 rounded-full opacity-40"></div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
};

export default HeroSection1;