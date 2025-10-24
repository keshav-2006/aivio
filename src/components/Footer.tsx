import { Bot, Mail, Phone, MapPin, Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 pt-16 pb-8 border-t border-slate-700">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Bot className="h-8 w-8 text-yellow-500" />
              <span className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">
                InterviewAI
              </span>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Technology to revolutionize your hiring process with intelligent AI-powered interviews and analytics.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-white rounded-lg flex items-center justify-center transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-white rounded-lg flex items-center justify-center transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-white rounded-lg flex items-center justify-center transition-colors">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white">Quick Links</h4>
            <ul className="space-y-3">
              <li><a href="#home" className="text-gray-300 hover:text-yellow-400 transition-colors">Home</a></li>
              <li><a href="#features" className="text-gray-300 hover:text-yellow-400 transition-colors">Features</a></li>
              <li><a href="#about" className="text-gray-300 hover:text-yellow-400 transition-colors">About</a></li>
              <li><a href="#testimonials" className="text-gray-300 hover:text-yellow-400 transition-colors">Testimonials</a></li>
              <li><a href="#contact" className="text-gray-300 hover:text-yellow-400 transition-colors">Contact</a></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white">Services</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors">AI Interviews</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors">Resume Optimization</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors">Analytics Dashboard</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors">Content Generation</a></li>
              <li><a href="#" className="text-gray-300 hover:text-yellow-400 transition-colors">Job Posting</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-lg mb-4 text-white">Contact Info</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-300">support@interviewai.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-300">+91 (333) 123-4567</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-300">I2PL, Kolkata</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-slate-700">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-400 text-sm">
              © 2025 I2PL. All rights reserved. | Privacy | Cookies | Terms & Conditions
            </div>
            <div className="text-gray-400 text-sm">
              Made with ❤️ for better hiring experiences
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;