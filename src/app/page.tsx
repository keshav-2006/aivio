import Header from '@/components/Header';
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import AboutUsSection from "@/components/AboutUsSection";
import ProcessSection from "@/components/ProcessSection";
import HighlightBanner from "@/components/HighlightBanner";
import TestimonialsSection from "@/components/TestimonialsSection";
import FeedbackSection from "@/components/FeedbackSection";
import Footer from "@/components/Footer";
import { NavbarDemo } from '@/components/Navbardemo';


const Home = () => {
  return (
    <div className="min-h-screen ">
      {/* <Header /> */}
      {/* <NavbarDemo /> */}
      
        {/* <HeroSection /> */}
        <NavbarDemo />
        <FeaturesSection />
        <AboutUsSection />
        <ProcessSection />
        <HighlightBanner />
        <TestimonialsSection />
        <FeedbackSection />
      
      <Footer />
    </div>
  );
};

export default Home;
