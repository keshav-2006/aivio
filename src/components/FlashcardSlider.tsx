import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import ReactMarkdown from "react-markdown";

interface FlashcardData {
  front: string;
  back: string;
}

interface FlashcardSliderProps {
  flashcards: FlashcardData[];
}

const FlashcardSlider: React.FC<FlashcardSliderProps> = ({ flashcards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const nextCard = () => {
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
    setIsFlipped(false);
  };

  const prevCard = () => {
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    setIsFlipped(false);
  };

  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  if (flashcards.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Badge variant="outline">
          Card {currentIndex + 1} of {flashcards.length}
        </Badge>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={prevCard}
            disabled={flashcards.length <= 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={nextCard}
            disabled={flashcards.length <= 1}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="perspective-1000">
        <Card 
          className={`w-full h-64 cursor-pointer transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          onClick={flipCard}
        >
          <div className="relative w-full h-full">
            {/* Front of card */}
            <CardContent className={`absolute inset-0 p-6 flex flex-col justify-center items-center backface-hidden ${
              isFlipped ? 'opacity-0' : 'opacity-100'
            } bg-primary text-primary-foreground transition-opacity duration-300`}>
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Key Concept</h3>
                <p className="text-base leading-relaxed"><ReactMarkdown>{flashcards[currentIndex].front}</ReactMarkdown></p>
                <div className="mt-6">
                  <Button variant="secondary" size="sm" className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" />
                    Click to flip
                  </Button>
                </div>
              </div>
            </CardContent>

            {/* Back of card */}
            <CardContent className={`absolute inset-0 p-6 flex flex-col justify-center items-center backface-hidden ${
              isFlipped ? 'opacity-100' : 'opacity-0'
            } bg-secondary text-secondary-foreground transition-opacity duration-300`}>
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Explanation</h3>
                <p className="text-base leading-relaxed">{flashcards[currentIndex].back}</p>
                <div className="mt-6">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" />
                    Click to flip back
                  </Button>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      <div className="text-center text-sm text-muted-foreground">
        Click the card to flip between concept and explanation
      </div>
    </div>
  );
};

export default FlashcardSlider;