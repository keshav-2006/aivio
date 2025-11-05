"use client";
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote } from 'lucide-react';
import Image from 'next/image';

const TestimonialsSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'HR Director',
      company: 'TechCorp Solutions',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612ef86?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'InterviewAI revolutionized our hiring process. The AI insights are incredibly accurate and have helped us identify top talent 60% faster than traditional methods.',
      type: 'recruiter'
    },
    {
      name: 'Michael Chen',
      role: 'Computer Science Student',
      company: 'Stanford University',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'The AI interview practice helped me land my dream job at Google. The detailed feedback and analytics gave me confidence and clarity on areas to improve.',
      type: 'student'
    },
    {
      name: 'Dr. Emily Rodriguez',
      role: 'Training & Placement Officer',
      company: 'MIT',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'As a TPO, this platform streamlined our entire placement process. Companies love the detailed candidate reports, and students appreciate the practice opportunities.',
      type: 'tpo'
    },
    {
      name: 'James Wilson',
      role: 'Senior Recruiter',
      company: 'Amazon',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'The resume optimization feature is a game-changer. Candidates come in much better prepared, and our ATS compatibility has improved significantly.',
      type: 'recruiter'
    },
    {
      name: 'Priya Sharma',
      role: 'Final Year Student',
      company: 'IIT Delhi',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'The AI avatar interviews felt so real! It helped me overcome my interview anxiety and practice multiple scenarios. Highly recommend to all students.',
      type: 'student'
    },
    {
      name: 'Robert Kim',
      role: 'Talent Acquisition Manager',
      company: 'Microsoft',
      image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'The analytics dashboard provides insights we never had before. We can now make data-driven hiring decisions and reduce bias in our process.',
      type: 'recruiter'
    },
    {
      name: 'Lisa Wang',
      role: 'Software Engineer',
      company: 'Apple',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'The platform helped me transition from a non-tech background to landing my dream job in tech. The personalized feedback was incredibly valuable.',
      type: 'student'
    },
    {
      name: 'David Brown',
      role: 'VP of Engineering',
      company: 'Netflix',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      rating: 5,
      text: 'We reduced our time-to-hire by 40% and improved candidate quality significantly. The AI-powered insights are game-changing.',
      type: 'recruiter'
    }
  ];

  // Continuous auto-slide effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    }, 3000); // Slide every 3 seconds

    return () => clearInterval(timer);
  }, [testimonials.length]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getVisibleTestimonials = () => {
    const visible = [];
    for (let i = 0; i < 3; i++) {
      visible.push(testimonials[(currentSlide + i) % testimonials.length]);
    }
    return visible;
  };

  return (
    <section id="testimonials" className="py-16 bg-gradient-to-b from-background to-secondary/20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            Testimonials
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Stories from {' '}
            <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 bg-clip-text text-transparent">
              Our Community
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of satisfied candidates who trusted  Aivio
          </p>
        </div>

        {/* Full width continuous sliding testimonials */}
        <div className="relative w-full overflow-hidden">
          <div className="relative h-[350px] overflow-hidden">
            <div 
              className="flex transition-transform duration-1000 ease-in-out absolute"
              style={{ 
                transform: `translateX(-${(currentSlide * 100) / 3}%)`,
                width: `${(testimonials.length * 100) / 3}%`
              }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="w-1/3 px-2 flex-shrink-0">
                  <Card className="group hover:shadow-xl hover:-translate-y-2 transition-all duration-500 border-primary/10 bg-gradient-to-br from-white to-gray-50 relative overflow-hidden h-full">
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-400/5 via-amber-400/5 to-yellow-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <CardContent className="p-6 relative h-full flex flex-col">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative">
                          <Image
                            src={testimonial.image} 
                            alt={testimonial.name}
                            width={100}
                            height={100}
                            className="w-16 h-16 rounded-full object-cover border-2 border-orange-200 group-hover:border-orange-400 transition-colors duration-300"
                          />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg group-hover:text-orange-600 transition-colors">{testimonial.name}</h4>
                          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                          <p className="text-xs text-orange-600 font-medium">{testimonial.company}</p>
                        </div>
                        <Badge 
                          variant="secondary" 
                          className={`
                            transition-all duration-300 group-hover:scale-110
                            ${testimonial.type === 'student' ? 'bg-blue-100 text-blue-700 group-hover:bg-blue-200' : ''}
                            ${testimonial.type === 'recruiter' ? 'bg-orange-100 text-orange-700 group-hover:bg-orange-200' : ''}
                            ${testimonial.type === 'tpo' ? 'bg-amber-100 text-amber-700 group-hover:bg-amber-200' : ''}
                          `}
                        >
                          {testimonial.type === 'student' ? 'Student' : testimonial.type === 'recruiter' ? 'Recruiter' : 'TPO'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-orange-400 text-orange-400" />
                        ))}
                      </div>

                      <div className="relative flex-1">
                        <Quote className="absolute -top-2 -left-2 w-6 h-6 text-orange-200" />
                        <p className="text-muted-foreground leading-relaxed pl-4">
                          {testimonial.text}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Slide Indicators */}
          <div className="flex justify-center mt-6 gap-2">
            {testimonials.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  Math.floor(currentSlide) === index ? 'bg-orange-400 w-8' : 'bg-orange-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
