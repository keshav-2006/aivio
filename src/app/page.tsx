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
    <div className="min-h-screen">
      <NavbarDemo />
      <div className="flex flex-col items-center w-full">
        <div className="w-full max-w-[1400px] px-4">
          <FeaturesSection />
          <AboutUsSection />
          <ProcessSection />
          <HighlightBanner />
          <TestimonialsSection />
          <FeedbackSection />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Home;
