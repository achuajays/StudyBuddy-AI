
import React, { useState } from 'react';
import { Flashcard } from '../types';

interface FlashcardProps {
  flashcard: Flashcard;
}

export const FlashcardComponent: React.FC<FlashcardProps> = ({ flashcard }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="perspective w-full h-48" onClick={() => setIsFlipped(!isFlipped)}>
      <div className={`relative w-full h-full preserve-3d transition-transform duration-500 ${isFlipped ? 'rotate-y-180' : ''}`}>
        {/* Front */}
        <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-4 bg-white dark:bg-gray-700 rounded-lg shadow-md cursor-pointer border border-slate-200 dark:border-gray-600">
          <p className="text-lg font-semibold text-center">{flashcard.term}</p>
        </div>
        {/* Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center p-4 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg shadow-md cursor-pointer border border-indigo-200 dark:border-indigo-800">
          <p className="text-sm text-center text-slate-700 dark:text-slate-200">{flashcard.definition}</p>
        </div>
      </div>
    </div>
  );
};
