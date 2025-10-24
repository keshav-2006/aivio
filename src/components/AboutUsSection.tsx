import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Users, Target, Award, Lightbulb, Rocket, Star, Heart } from 'lucide-react';

const AboutUsSection = () => {
  const values = [
    {
      icon: Target,
      title: 'Mission Driven',
      description: 'Empowering students and organizations with AI-powered interview technology',
      gradient: 'from-orange-400 to-amber-500'
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'Building a supportive ecosystem for candidates',
      gradient: 'from-amber-400 to-yellow-500'
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'Delivering world-class AI technology with proven results and reliability',
      gradient: 'from-yellow-400 to-orange-500'
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      description: 'Continuously evolving our platform with cutting-edge AI capabilities',
      gradient: 'from-orange-500 to-amber-500'
    }
  ];

  const achievements = [
    {
      icon: Users,
      number: "15K+",
      label: "Students Empowered",
      color: "text-orange-200"
    },

    {
      icon: Star,
      number: "98%",
      label: "Success Rate",
      color: "text-amber-200"
    }
  ];

  return (
    <section id="about" className="py-20 bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 text-white relative overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.15'%3E%3Cpath d='M40 40c8.837 0 16-7.163 16-16S48.837 8 40 8s-16 7.163-16 16 7.163 16 16 16zm0-4c6.627 0 12-5.373 12-12S46.627 12 40 12s-12 5.373-12 12 5.373 12 12 12z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      {/* Floating geometric shapes */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-br from-orange-300/20 to-amber-400/20 rounded-full blur-xl"></div>
      <div className="absolute top-40 right-20 w-32 h-32 bg-gradient-to-br from-yellow-300/15 to-orange-400/15 rounded-full blur-2xl"></div>
      <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-gradient-to-br from-amber-300/20 to-yellow-400/20 rounded-full blur-xl"></div>
      
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-gradient-to-r from-orange-300/20 to-yellow-300/20 text-orange-100 border-orange-300/30 backdrop-blur-sm hover:bg-orange-300/30 transition-all duration-300">
            <Heart className="w-3 h-3 mr-1" />
            About InterviewAI
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Smart interview preparation with world-class {' '}
            <span className="bg-gradient-to-r from-orange-200 via-yellow-200 to-amber-200 bg-clip-text text-transparent">
              AI tools and personalized feedback
            </span>
          </h2>
          <p className="text-lg text-orange-50 max-w-3xl mx-auto leading-relaxed">
            We're on a mission to transform how organizations hire and how candidates prepare for interviews. 
            Our AI-powered platform bridges the gap between talent and opportunity, making the hiring process 
            more efficient, fair, and insightful for everyone involved.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {values.map((value, index) => (
            <Card key={index} className="bg-gradient-to-br from-orange-900/80 to-amber-900/80 backdrop-blur-md border-orange-400/40 hover:bg-gradient-to-br hover:from-orange-800/90 hover:to-amber-800/90 hover:border-yellow-400/50 transition-all duration-300 group hover:scale-105 hover:shadow-2xl">
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 bg-gradient-to-br ${value.gradient} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-yellow-100 drop-shadow-sm group-hover:text-white transition-colors">{value.title}</h3>
                <p className="text-orange-100 text-sm leading-relaxed font-semibold drop-shadow-sm group-hover:text-yellow-50 transition-colors">{value.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enhanced Achievement Stats */}
        <div className="bg-gradient-to-r from-orange-400/20 to-yellow-400/20 rounded-3xl p-8 backdrop-blur-sm border border-orange-300/30 shadow-2xl">
          <div className="grid md:grid-cols-3 gap-8">
            {achievements.map((achievement, index) => (
              <div key={index} className="text-center group">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-300 to-yellow-400 rounded-full flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
                    <achievement.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`text-4xl md:text-5xl font-bold ${achievement.color} group-hover:text-white transition-colors`}>
                    {achievement.number}
                  </div>
                </div>
                <div className="text-orange-100 font-medium group-hover:text-white transition-colors">{achievement.label}</div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-orange-100/90 text-sm max-w-2xl mx-auto">
              Join our growing community of candidates transforming their careers with our AI-powered Smart Interview platform
            </p>
          </div>
        </div>

        {/* Additional decorative elements */}
        
      </div>
    </section>
  );
};

export default AboutUsSection;
