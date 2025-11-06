// import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import Image from 'next/image';

const HeroSection = () => {
  return (
    <section id="home" className="pt-24 pb-12 min-h-screen relative overflow-hidden flex items-center justify-center" style={{
      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 25%, #f97316 75%, #ea580c 100%)'
    }}>
      {/* Background Decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/10 via-transparent to-yellow-600/10" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-yellow-200/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />
      
      <div className="w-full max-w-[1400px] mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 transition-colors">
                <Star className="w-4 h-4 mr-1 fill-current" />
                AI-Powered Interviews
              </Badge>
              
              <h1 className="text-4xl md:text-6xl font-bold leading-tight text-slate-900">
              Aivio
              </h1>
              
              <p className="text-lg md:text-xl text-slate-800 leading-relaxed max-w-lg">
                Transform your interview preparation with intelligent video practice, real-time feedback, and data-driven insights
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* <Button 
                size="lg" 
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-8 py-3 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Start Free Trial
                <Play className="ml-2 h-5 w-5" />
              </Button> */}
              {/* <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-white text-white hover:bg-white hover:text-slate-900 font-semibold px-8 py-3 text-lg bg-white/10 backdrop-blur-sm"
              >
                Schedule Demo
              </Button> */}
            </div>
          </div>

          {/* Right Content - Hero Image */}
          <div className="relative">
            <div className="relative z-10">
              <div className="rounded-2xl overflow-hidden shadow-2xl bg-white p-2">
                <Image
                  src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Professional interview conversation between candidates and interviewer" 
                  className="w-full h-[500px] object-cover rounded-xl"
                  width={500}
                  height={500}
                  quality={100}
                  priority
                />
              </div>
            </div>
            
            {/* Background decoration */}
            <div className="absolute -top-4 -left-4 w-full h-full bg-white/20 rounded-2xl blur-sm" />
          </div>
        </div>
      </div>

      {/* Company Logos Slider */}
      

      <style dangerouslySetInnerHTML={{
        __html: `
          .mask-gradient {
            mask: linear-gradient(90deg, transparent, white 20%, white 80%, transparent);
            -webkit-mask: linear-gradient(90deg, transparent, white 20%, white 80%, transparent);
          }
          
          @keyframes scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }
          
          .animate-scroll {
            animation: scroll 30s linear infinite;
          }
        `
      }} />
    </section>
  );
};

export default HeroSection;
