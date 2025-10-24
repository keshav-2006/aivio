"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronDown, Bot, Check, Star } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState('');

  const userTypes = [
    { label: 'Candidate/Student', value: 'candidate' },
    { label: 'Admin', value: 'admin' },
    { label: 'Sub Admin', value: 'sub-admin' },
    { label: 'Recruiter', value: 'recruiter' },
    { label: 'TPO', value: 'tpo' }
  ];

  const handleSmoothScroll = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 w-full bg-slate-900/95 backdrop-blur-md z-50 border-b border-slate-700 shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <Bot className="h-8 w-8 text-yellow-400" />
            <span className="text-2xl font-bold text-yellow-400">
              InterviewAI
            </span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => handleSmoothScroll('home')} 
              className="text-white hover:text-yellow-400 transition-colors font-medium cursor-pointer"
            >
              Home
            </button>
            <button 
              onClick={() => handleSmoothScroll('features')} 
              className="text-white hover:text-yellow-400 transition-colors font-medium cursor-pointer"
            >
              Features
            </button>
            <button 
              onClick={() => handleSmoothScroll('about')} 
              className="text-white hover:text-yellow-400 transition-colors font-medium cursor-pointer"
            >
              About
            </button>
            <button 
              onClick={() => handleSmoothScroll('testimonials')} 
              className="text-white hover:text-yellow-400 transition-colors font-medium cursor-pointer"
            >
              Testimonials
            </button>
            <button 
              onClick={() => handleSmoothScroll('contact')} 
              className="text-white hover:text-yellow-400 transition-colors font-medium cursor-pointer"
            >
              Contact
            </button>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 bg-slate-800 text-yellow-400 hover:bg-yellow-400 hover:text-slate-900">
                  Sign In / Login
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {userTypes.map((type) => (
                  <DropdownMenuItem 
                    key={type.value}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedUserType(type.label);
                      setIsPricingOpen(true);
                    }}
                  >
                    {type.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button 
              className="bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-semibold px-6 shadow-lg hover:shadow-xl transition-all duration-300"
              onClick={() => {
                setSelectedUserType('Free Trial');
                setIsPricingOpen(true);
              }}
            >
              Start Free Trial
            </Button>
          </div>
        </div>
      </div>

      {/* Pricing Popup */}
      <Dialog open={isPricingOpen} onOpenChange={setIsPricingOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              Choose Your Plan - {selectedUserType}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid md:grid-cols-3 gap-6 mt-6">
            {[
              {
                name: 'Free Plan',
                price: '$0',
                period: '/month',
                description: 'Perfect for getting started',
                features: [
                  '3 AI interviews per month',
                  'Basic feedback reports',
                  'Standard templates',
                  'Email support'
                ],
                popular: false
              },
              {
                name: 'Basic Plan',
                price: '$12',
                period: '/month',
                description: 'For regular practice and improvement',
                features: [
                  '10 AI interviews per month',
                  'Detailed analytics',
                  'Custom templates',
                  'Priority support',
                  'Resume optimization'
                ],
                popular: false
              },
              {
                name: 'Pro Plan',
                price: '$29',
                period: '/month',
                description: 'For serious professionals',
                features: [
                  'Unlimited interviews',
                  'Advanced analytics',
                  'All templates',
                  '24/7 support',
                  'API access',
                  'White-label options'
                ],
                popular: true
              }
            ].map((plan, index) => (
              <Card key={index} className={`relative ${plan.popular ? 'border-yellow-400 scale-105' : 'border-gray-200'}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-yellow-400 text-slate-900">
                      <Star className="w-3 h-3 mr-1 fill-current" />
                      Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1 mt-2">
                    <span className="text-3xl font-bold text-yellow-400">{plan.price}</span>
                    <span className="text-gray-500">{plan.period}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{plan.description}</p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button className={`w-full ${plan.popular ? 'bg-yellow-400 text-slate-900 hover:bg-yellow-500' : 'border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-slate-900'}`}>
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
};

export default Header;