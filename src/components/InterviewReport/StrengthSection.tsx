import { CheckCircle } from "lucide-react";

interface Strength {
  name: string;
  score: number;
  category: string;
}

interface StrengthSectionProps {
  strengths: Strength[];
}

export const StrengthSection = ({ strengths }: StrengthSectionProps) => {
  const getStrengthStatement = (skillName: string) => {
    const statements: { [key: string]: string } = {
      "English Vocabulary": "Your vocabulary demonstrates excellent command of language with precise word selection. This strong foundation enhances your professional communication effectiveness.",
      "English Grammar": "Your grammar usage shows exceptional accuracy and consistency in sentence structure. This linguistic precision reflects your attention to detail and professionalism.",
      "English Pronunciation": "Your pronunciation is clear and articulate, making your speech easily understandable. This clarity significantly improves your communication impact and professional presence.",
      "Diction": "Your word choice and articulation demonstrate sophisticated language skills. This refined diction elevates your professional communication and conveys expertise effectively.",
      "Communication Clarity": "Your message delivery is exceptionally clear and well-structured. This clarity ensures your ideas are conveyed effectively and professionally to any audience.",
      "Voice Intonation": "Your voice intonation shows excellent variation and expressiveness. This dynamic vocal delivery keeps your audience engaged and enhances message impact.",
      "Tone": "Your tone is consistently professional and appropriate for the context. This vocal quality creates a positive impression and builds trust with your audience.",
      "Pitch": "Your pitch control demonstrates excellent vocal management and confidence. This controlled delivery enhances your professional presence and communication effectiveness.",
      "Rhythm": "Your speech rhythm is well-paced and natural, making your delivery engaging. This rhythmic flow improves audience comprehension and maintains attention.",
      "Professional Attire": "Your professional attire demonstrates excellent understanding of workplace standards. This attention to appearance reflects your professionalism and respect for the environment.",
      "Body Posture": "Your body posture conveys confidence and professionalism throughout the interaction. This strong presence enhances your credibility and professional image.",
      "Eye Contact": "Your eye contact is consistent and appropriate, showing confidence and engagement. This non-verbal skill builds trust and demonstrates active listening.",
      "Confidence & Presence": "Your overall presence exudes confidence and professionalism. This strong demeanor creates a positive impression and enhances your leadership potential.",
      "Problem Solving": "Your problem-solving approach demonstrates excellent analytical thinking and creativity. This skill shows your ability to handle complex challenges effectively.",
      "Analytical Thinking": "Your analytical thinking shows exceptional logical reasoning and systematic approach. This cognitive strength enables you to make well-informed decisions.",
      "Cognitive & Composure": "Your cognitive composure under pressure demonstrates excellent mental resilience. This stability allows you to perform consistently in challenging situations.",
      "Domain Knowledge": "Your technical domain expertise shows exceptional depth and breadth of knowledge. This strong foundation enables you to tackle complex technical challenges with confidence and authority.",
      "Practical Application": "Your practical application of theoretical knowledge shows excellent understanding and implementation skills. This ability to bridge theory and practice is essential for technical success.",
      "Industry Standards": "Your understanding of industry practices and standards demonstrates excellent professional awareness. This knowledge ensures your work meets and exceeds industry expectations."
    };
    return statements[skillName] || "You excel in this area with strong performance and professional competence.";
  };

  const getStrengthEmoji = (skillName: string) => {
    const emojis: { [key: string]: string } = {
      "English Vocabulary": "📚",
      "English Grammar": "✍️",
      "English Pronunciation": "🗣️",
      "Diction": "💬",
      "Communication Clarity": "💡",
      "Voice Intonation": "🎵",
      "Tone": "🎭",
      "Pitch": "🎤",
      "Rhythm": "⏰",
      "Professional Attire": "👔",
      "Body Posture": "🧍",
      "Eye Contact": "👁️",
      "Confidence & Presence": "💪",
      "Problem Solving": "🧩",
      "Analytical Thinking": "🧠",
      "Cognitive & Composure": "🧘",
      "Domain Knowledge": "💻",
      "Practical Application": "🔧",
      "Industry Standards": "📋"
    };
    return emojis[skillName] || "⭐";
  };

  if (strengths.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 rounded-2xl p-8 shadow-xl border-2 border-green-200">
      <div className="flex items-center mb-8">
        <div className="bg-gradient-to-br from-green-200 to-emerald-200 p-3 rounded-xl mr-4 shadow-md">
          <CheckCircle className="h-6 w-6 text-green-700" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-green-900 font-professional" style={{textShadow: '0 2px 4px rgba(34, 197, 94, 0.3)'}}>
            Strengths
          </h3>
          <p className="text-green-700 text-sm font-medium">
            Areas where you demonstrate excellent performance 
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {strengths.map((strength, index) => (
          <div 
            key={index}
            className="rounded-xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-white/80 p-2 rounded-lg shadow-md">
                  <span className="text-2xl">{getStrengthEmoji(strength.name)}</span>
                </div>
                <h4 className="font-bold text-green-900 font-professional text-lg">
                  You can excel in {strength.name}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold border-2 bg-green-200 text-green-800 border-green-400">
                EXCELLENT
              </span>
            </div>
            
            <p className="text-green-800 text-sm leading-relaxed mb-4 font-medium">
              {getStrengthStatement(strength.name)}
            </p>
            

          </div>
        ))}
      </div>
    </div>
  );
};
