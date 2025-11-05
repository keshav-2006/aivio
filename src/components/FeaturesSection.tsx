import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bot, FileText, BarChart3, Sparkles, TrendingUp } from 'lucide-react';
import Image from 'next/image';

const FeaturesSection = () => {
  const features = [
    {
      icon: Bot,
      title: 'AI Interview Avatar',
      description: 'Simulates real interviews with a customizable AI avatar, offering natural dialogue and real time feedback',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
      badge: 'AI Powered',
      gradientFrom: 'from-amber-400',
      gradientTo: 'to-yellow-500'
    },
    {
      icon: BarChart3,
      title: 'Detailed Analytics Report',
      description: 'AI-driven comprehensive analysis featuring behavioural insights, skill assessments, and clear visual performance metrics',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
      badge: 'Analytics',
      gradientFrom: 'from-yellow-400',
      gradientTo: 'to-amber-600'
    },
    {
      icon: FileText,
      title: 'ATS-compliant CV',
      description: 'AI-powered ATS resume optimization with smart suggestions and keyword analysis for maximum visibility',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
      badge: 'Optimization',
      gradientFrom: 'from-amber-500',
      gradientTo: 'to-yellow-600'
    }
  ];

  

  return (
    <section id="features" className="py-20 bg-gradient-to-b from-background via-yellow-50/30 to-amber-50/40">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-900 border-0 hover:from-amber-400 hover:to-yellow-500 transition-all duration-300">
            <Sparkles className="w-3 h-3 mr-1" />
            Powerful Features
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-800">
            Everything You Get with {' '}
            <span className="bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
              Smart Interview
            </span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our AI-powered platform transforms interview preparation with advanced, cutting-edge technology
          </p>
        </div>

        {/* Main Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-elegant transition-all duration-500 border-yellow-200/50 bg-white/80 backdrop-blur-sm hover:bg-white/90 hover:border-yellow-300 hover:-translate-y-2 overflow-hidden">
              <CardHeader className="space-y-4 relative">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradientFrom} ${feature.gradientTo} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-6 h-6 text-brown-600" />
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-amber-700 border-yellow-200 hover:bg-yellow-200 transition-colors">
                    {feature.badge}
                  </Badge>
                </div>
                <CardTitle className="text-xl group-hover:text-amber-600 transition-colors duration-300">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
                <div className="rounded-lg overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow duration-300 relative">
                  <Image 
                    src={feature.image} 
                    alt={feature.title}
                    width={100}
                    height={100}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        

        {/* Bottom CTA Section */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 rounded-2xl p-8 text-white shadow-elegant">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h3 className="text-2xl font-bold mb-2">Ready to Transform Your Interview Preparation?</h3>
            
            <button className="bg-white text-amber-600 px-8 py-3 rounded-lg font-semibold hover:bg-yellow-50 transition-colors duration-300 shadow-lg hover:shadow-xl">
              Get Started Today
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
