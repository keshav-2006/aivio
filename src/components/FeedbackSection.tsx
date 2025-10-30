"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Send, Star, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FeedbackSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    userType: '',
    subject: '',
    message: ''
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate form submission
    toast({
      title: "Feedback Submitted!",
      description: "Thank you for your feedback. We'll get back to you soon.",
    });
    
    // Reset form
    setFormData({
      name: '',
      email: '',
      userType: '',
      subject: '',
      message: ''
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <section id="contact" className="py-16 bg-gradient-to-br from-orange-400 via-amber-500 to-yellow-500 relative overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.15'%3E%3Cpath d='M40 40c8.837 0 16-7.163 16-16S48.837 8 40 8s-16 7.163-16 16 7.163 16 16 16zm0-4c6.627 0 12-5.373 12-12S46.627 12 40 12s-12 5.373-12 12 5.373 12 12 12z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>
      
      {/* Floating shapes */}
      <div className="absolute top-10 left-10 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
      <div className="absolute top-20 right-20 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute bottom-10 left-1/4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
      
      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-white/20 text-white border-white/30 backdrop-blur-sm hover:bg-white/30 transition-all duration-300">
            Get In Touch
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            We&apos;d Love to{' '}
            <span className="text-orange-100">
              Hear From You
            </span>
          </h2>
          <p className="text-lg text-white/90 max-w-2xl mx-auto">
            Have questions or feedback? Send us a message and we&apos;ll respond quickly.
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Contact Info */}
            <div className="space-y-6">
              <div>
                  <h3 className="text-xl font-bold mb-3 text-white">Let&apos;s Start a Conversation</h3>
                <p className="text-white/90 leading-relaxed text-sm">
                  Whether you&apos;re a student or institution - we&apos;re here to help transform your experience.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-4 h-4 text-white" />
                    <div className="text-xl font-bold text-white">15k+</div>
                  </div>
                  <div className="text-xs text-white/80">Happy Users</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 text-white" />
                    <div className="text-xl font-bold text-white">99.9%</div>
                  </div>
                  <div className="text-xs text-white/80">Uptime</div>
                </div>
              </div>
            </div>

            {/* Feedback Form */}
            <Card className="shadow-2xl border-white/20 bg-white/10 backdrop-blur-md hover:bg-white/15 transition-all duration-300">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-white">
                  <MessageSquare className="w-5 h-5 text-white" />
                  Send us your feedback
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-white">Name *</label>
                      <Input
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:bg-white/30 focus:border-white/50 transition-all duration-300 h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-white">Email *</label>
                      <Input
                        type="email"
                        placeholder="your.email@example.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:bg-white/30 focus:border-white/50 transition-all duration-300 h-9"
                      />
                    </div>
                  </div>

                  

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white">Subject *</label>
                    <Input
                      placeholder="What's this about?"
                      value={formData.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      required
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:bg-white/30 focus:border-white/50 transition-all duration-300 h-9"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-white">Message *</label>
                    <Textarea
                      placeholder="Tell us what's on your mind..."
                      rows={3}
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      required
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:bg-white/30 focus:border-white/50 transition-all duration-300 resize-none"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-white text-orange-600 hover:bg-orange-50 hover:text-orange-700 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 h-10"
                  >
                    Send Message
                    <Send className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeedbackSection;
