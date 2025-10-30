import { Card, CardContent } from '@/components/ui/card';
import { Quote, Star } from 'lucide-react';

const HighlightBanner = () => {
  const highlights = [
    {
      quote: "InterviewAI helped me land my dream job at Google!",
      author: "Sarah Chen",
      role: "Software Engineer",
      rating: 5
    },
    {
      quote: "Our hiring efficiency improved by 70% using this platform.",
      author: "Michael Rodriguez",
      role: "HR Director",
      rating: 5
    },
    {
      quote: "The AI feedback is incredibly detailed and actionable.",
      author: "Priya Sharma", 
      role: "Student",
      rating: 5
    }
  ];

  return (
    <section className="py-16 bg-gradient-to-r from-yellow-400 to-orange-500 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="w-full h-full bg-repeat" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Cpath d='M20 20c0-11.046-8.954-20-20-20v20h20z'/%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            What Our Community Says
          </h2>
          
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {highlights.map((highlight, index) => (
            <Card key={index} className="bg-white/90 backdrop-blur-sm border-0 hover:bg-white transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <Quote className="w-8 h-8 text-primary mx-auto mb-4 opacity-60" />
                <p className="text-gray-700 mb-4 italic">&quot;{highlight.quote}&quot;</p>
                
                <div className="flex justify-center mb-3">
                  {[...Array(highlight.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                
                <div>
                  <div className="font-semibold text-gray-900">{highlight.author}</div>
                  <div className="text-sm text-gray-600">{highlight.role}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HighlightBanner;
