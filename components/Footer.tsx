
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="py-4 mt-8">
      <div className="container mx-auto px-4 md:px-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>Powered by AI. Generated content may require verification.</p>
        <p>&copy; {new Date().getFullYear()} StudyBuddy AI. All Rights Reserved.</p>
      </div>
    </footer>
  );
};
