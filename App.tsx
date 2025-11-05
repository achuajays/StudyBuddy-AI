import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { OutputDisplay } from './components/OutputDisplay';
import { Footer } from './components/Footer';
import { generateStudyAids } from './services/geminiService';
import { LearningLevel, LearningStyle, StudyAids, InputType } from './types';

const App: React.FC = () => {
  const [learningLevel, setLearningLevel] = useState<LearningLevel>(LearningLevel.Beginner);
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(LearningStyle.Visual);
  const [studyContent, setStudyContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [studyAids, setStudyAids] = useState<StudyAids | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!studyContent.trim()) {
      setError('Please provide some study material first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setStudyAids(null);

    try {
      // The logic is now the same for all input types, as the transcript is pre-fetched.
      const result = await generateStudyAids(studyContent, learningLevel, learningStyle);
      setStudyAids(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [studyContent, learningLevel, learningStyle]);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 w-full max-w-4xl">
        <div className="space-y-8">
          <InputForm
            onContentChange={setStudyContent}
            onLevelChange={setLearningLevel}
            onStyleChange={setLearningStyle}
            onTabChange={() => { /* No longer need to track tab in App state for generation */ }}
            level={learningLevel}
            style={learningStyle}
            onSubmit={handleGenerate}
            isLoading={isLoading}
          />
          <OutputDisplay
            studyAids={studyAids}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;