import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { UserPlus, Bot, BarChart3, Trophy } from 'lucide-react';

const ProcessSection = () => {
  const steps = [
    {
      icon: UserPlus,
      title: 'Sign Up ',
      description: 'Register as a student and access role-specific features',
      color: 'bg-blue-500'
    },
    {
      icon: Bot,
      title: 'AI Interview Practice',
      description: 'Practice with our AI avatars in realistic interview scenarios',
      color: 'bg-green-500'
    },
    {
      icon: BarChart3,
      title: 'Get Detailed Analytics',
      description: 'Receive comprehensive reports on performance and areas for improvement',
      color: 'bg-purple-500'
    },
    {
      icon: Trophy,
      title: 'Land Your Dream Job',
      description: 'Apply your improved skills and confidence to secure your ideal position',
      color: 'bg-yellow-500'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            How It Works
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Your Journey to{' '}
            <span className="bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
              Interview Success
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Follow our simple 4-step process to transform your interview skills and career prospects
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <Card key={index} className="relative group hover:shadow-hover transition-all duration-300 border-primary/10">
              <CardContent className="p-6 text-center">
                {/* Step Number */}
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                </div>

                {/* Icon */}
                <div className={`w-16 h-16 ${step.color} rounded-full flex items-center justify-center mx-auto mb-4 mt-4 group-hover:scale-110 transition-transform`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Connection Lines s(hidden on mobile) */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none">
          <div className="relative h-full">
            {/* Add curved connecting lines between steps */}
            <svg className="absolute top-1/2 left-1/4 w-1/2 h-2" viewBox="0 0 100 20">
              <path d="M0 10 Q50 0 100 10" stroke="#E5E7EB" strokeWidth="2" fill="none" strokeDasharray="5,5" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
