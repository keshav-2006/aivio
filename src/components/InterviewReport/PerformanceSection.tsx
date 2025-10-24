import { CircularScore } from "./CircularScore";
import { MessageSquare, Mic, User, Brain } from "lucide-react";

interface SkillCategory {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  skills: {
    name: string;
    score: number;
    description: string;
  }[];
}

interface PerformanceSectionProps {
  categories: SkillCategory[];
  isPaidVersion?: boolean;
}

export const PerformanceSection = ({ categories, isPaidVersion = true }: PerformanceSectionProps) => {
  return (
    <div className="bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 rounded-2xl p-8 shadow-xl border-2 border-orange-200">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-orange-900 font-professional tracking-tight mb-2" style={{textShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'}}>
          Detailed Performance Analysis
        </h2>
        <p className="text-orange-700 text-lg font-medium">
          Comprehensive evaluation across key competency areas
        </p>
      </div>
      
      {categories.map((category, categoryIndex) => {
        const IconComponent = category.icon;
        
        // For free trial, show only first 4 skills total across all categories
        let skillsToShow = category.skills;
        if (!isPaidVersion) {
          // Calculate how many skills were already shown in previous categories
          let skillsShownBefore = 0;
          for (let i = 0; i < categoryIndex; i++) {
            skillsShownBefore += categories[i].skills.length;
          }
          
          // If we've already shown 4 or more skills, don't show this category
          if (skillsShownBefore >= 4) {
            return null;
          }
          
          // Show only remaining skills up to 4 total
          const remainingSlots = 4 - skillsShownBefore;
          skillsToShow = category.skills.slice(0, remainingSlots);
        }
        
        // Don't render category if no skills to show
        if (skillsToShow.length === 0) {
          return null;
        }
        
        return (
          <div key={categoryIndex} className="mb-10 last:mb-0">
            <div className="flex items-center mb-6 pb-4 border-b-2 border-orange-200">
              <div className="bg-gradient-to-br from-orange-200 to-yellow-200 p-3 rounded-xl mr-4 shadow-md">
                <IconComponent className="h-6 w-6 text-orange-700" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-orange-900 font-professional">
                  {category.title}
                </h3>
                <p className="text-orange-600 text-sm font-medium">
                  {!isPaidVersion ? `Showing ${skillsToShow.length} of ${category.skills.length} criteria` : `${category.skills.length} assessment criteria`}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {skillsToShow.map((skill, skillIndex) => (
                <CircularScore
                  key={skillIndex}
                  score={skill.score}
                  title={skill.name}
                  description={skill.description}
                />
              ))}
            </div>
          </div>
        );
      })}
      
      {/* Free trial upgrade notice */}
      {!isPaidVersion && (
        <div className="mt-8 p-6 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl border-2 border-orange-300 text-center">
          <p className="text-orange-800 font-semibold text-lg mb-2">
            ⭐ Free Trial - Showing 4 of {categories.reduce((sum, cat) => sum + cat.skills.length, 0)} skill assessments
          </p>
          <p className="text-orange-700 text-sm">
            Upgrade to view complete performance analysis, technical skills, strengths, improvements, and detailed insights
          </p>
        </div>
      )}
    </div>
  );
};