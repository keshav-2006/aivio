import { Lightbulb } from "lucide-react";

interface ImprovementArea {
  name: string;
  score: number;
  category: string;
}

interface ImprovementSuggestionsProps {
  improvementAreas: ImprovementArea[];
}

export const ImprovementSuggestions = ({ improvementAreas }: ImprovementSuggestionsProps) => {
  const getImprovementStatement = (skillName: string) => {
    const statements: { [key: string]: string } = {
      "English Vocabulary": "Your vocabulary needs expansion to enhance professional communication. Focus on learning industry-specific terms and advanced vocabulary to improve your expression.",
      "English Grammar": "Grammar accuracy requires attention to improve professional communication. Practice sentence structure and grammar rules to enhance clarity and professionalism.",
      "English Pronunciation": "Pronunciation clarity needs improvement for better communication. Practice speaking exercises and consider pronunciation training to enhance understanding.",
      "Diction": "Word choice and articulation need refinement for professional communication. Focus on selecting precise words and improving articulation for better impact.",
      "Communication Clarity": "Message clarity requires improvement for effective communication. Practice structuring your thoughts and delivering clear, concise messages.",
      "Voice Intonation": "Voice intonation needs variation to maintain audience engagement. Practice dynamic vocal delivery to enhance message impact and interest.",
      "Tone": "Tone consistency needs improvement for professional communication. Work on maintaining appropriate tone throughout your interactions.",
      "Pitch": "Pitch control requires development for better vocal presence. Practice pitch variation and control to enhance your professional delivery.",
      "Rhythm": "Speech rhythm needs improvement for better flow and engagement. Practice pacing and rhythm to maintain audience attention and comprehension.",
      "Professional Attire": "Professional attire needs attention to meet workplace standards. Focus on appropriate dressing to reflect professionalism and respect.",
      "Body Posture": "Body posture requires improvement to convey confidence. Practice maintaining upright posture and professional body language.",
      "Eye Contact": "Eye contact consistency needs development for better engagement. Practice maintaining appropriate eye contact to build trust and show active listening.",
      "Confidence & Presence": "Overall presence needs strengthening to project confidence. Work on body language, voice projection, and professional demeanor.",
      "Problem Solving": "Problem-solving approach needs development for better analytical thinking. Practice structured problem-solving methods and creative thinking techniques.",
      "Analytical Thinking": "Analytical thinking requires improvement for better decision-making. Focus on logical reasoning and systematic analysis approaches.",
      "Cognitive & Composure": "Cognitive composure under pressure needs development. Practice stress management and maintaining focus in challenging situations.",
      "Domain Knowledge": "Technical domain expertise needs expansion to enhance professional competence. Focus on deepening your knowledge in core areas and staying updated with industry trends.",
      "Practical Application": "Application of theoretical knowledge in practice needs improvement for better implementation. Focus on bridging the gap between theory and real-world application.",
      "Industry Standards": "Understanding of industry practices and standards needs improvement for professional awareness. Study industry best practices and stay updated with current standards."
    };
    return statements[skillName] || "This area requires focused improvement to enhance your professional performance.";
  };

  const getImprovementEmoji = (skillName: string) => {
    const emojis: { [key: string]: string } = {
      "English Vocabulary": "📖",
      "English Grammar": "✏️",
      "English Pronunciation": "🎯",
      "Diction": "💭",
      "Communication Clarity": "🔍",
      "Voice Intonation": "🎼",
      "Tone": "🎪",
      "Pitch": "🎙️",
      "Rhythm": "⏱️",
      "Professional Attire": "👕",
      "Body Posture": "🧍‍♂️",
      "Eye Contact": "👀",
      "Confidence & Presence": "💪",
      "Problem Solving": "🧩",
      "Analytical Thinking": "🧠",
      "Cognitive & Composure": "🧘‍♂️",
      "Domain Knowledge": "💻",
      "Practical Application": "🔧",
      "Industry Standards": "📋"
    };
    return emojis[skillName] || "⚠️";
  };



  if (improvementAreas.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-red-50 via-orange-50 to-red-100 rounded-2xl p-8 shadow-xl border-2 border-red-200">
      <div className="flex items-center mb-8">
        <div className="bg-gradient-to-br from-red-200 to-orange-200 p-3 rounded-xl mr-4 shadow-md">
          <Lightbulb className="h-6 w-6 text-red-700" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-red-900 font-professional" style={{textShadow: '0 2px 4px rgba(239, 68, 68, 0.3)'}}>
            Improvement Recommendations
          </h3>
          <p className="text-red-700 text-sm font-medium">
            Areas requiring focused improvement 
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Show improvement areas first (0-4 scores) */}
        {improvementAreas.map((area, index) => (
          <div 
            key={`improvement-${index}`}
            className="rounded-xl p-6 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group bg-gradient-to-br from-red-100 to-orange-100 border-2 border-red-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-white/80 p-2 rounded-lg shadow-md">
                  <span className="text-2xl">{getImprovementEmoji(area.name)}</span>
                </div>
                <h4 className="font-bold text-red-900 font-professional text-lg">
                  Focus on {area.name}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold border-2 bg-red-200 text-red-800 border-red-400">
                NEEDS IMPROVEMENT
              </span>
            </div>
            
            <p className="text-red-800 text-sm leading-relaxed mb-4 font-medium">
              {getImprovementStatement(area.name)}
            </p>
            

          </div>
        ))}
        

      </div>
    </div>
  );
};