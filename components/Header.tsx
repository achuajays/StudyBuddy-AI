
import React from 'react';

const BookOpenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-indigo-400">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
);

export const Header: React.FC = () => {
  return (
    <header className="bg-white/75 dark:bg-gray-900/75 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-200 dark:border-gray-700">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-center h-16">
          <div className="flex items-center space-x-3">
            <BookOpenIcon />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              StudyBuddy AI
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};
