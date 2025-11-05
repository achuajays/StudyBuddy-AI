import React, { useState, useRef } from 'react';
import { StudyAids, QuizQuestion } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { FlashcardComponent } from './Flashcard';

// Declare global variables from CDN scripts for TypeScript
declare const html2canvas: any;
declare const jspdf: any;


interface OutputDisplayProps {
  studyAids: StudyAids | null;
  isLoading: boolean;
  error: string | null;
}

// FIX: Changed `JSX.Element` to `React.ReactNode` to resolve namespace error.
const OutputSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode, "data-pdf-section"?: boolean }> = ({ title, icon, children, ...props }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6" {...props}>
        <div className="flex items-center mb-4">
            <div className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-full mr-3">{icon}</div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        </div>
        <div className="prose prose-slate dark:prose-invert max-w-none prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-slate-600 dark:prose-li:text-slate-300">
            {children}
        </div>
    </div>
);

const ExplanationIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-600 dark:text-indigo-400"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>);
const SummaryIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-600 dark:text-indigo-400"><path d="M12 6.252a1 1 0 0 0-1 1v3.5a1 1 0 0 0 1 1h3.5a1 1 0 0 0 0-2H13v-2.5a1 1 0 0 0-1-1zm0 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"></path></svg>);
const ExamplesIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-600 dark:text-indigo-400"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>);
const FlashcardsIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-600 dark:text-indigo-400"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M7 12h4"></path><path d="M15 12h2"></path></svg>);
const QuizIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-600 dark:text-indigo-400"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>);
const DownloadIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>);

const QuizComponent: React.FC<{ questions: QuizQuestion[] }> = ({ questions }) => {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [submitted, setSubmitted] = useState(false);

    const handleAnswer = (qIndex: number, answer: string) => {
        setAnswers(prev => ({ ...prev, [qIndex]: answer }));
    };

    const score = Object.keys(answers).reduce((acc, key) => {
        const qIndex = parseInt(key, 10);
        return questions[qIndex].answer === answers[qIndex] ? acc + 1 : acc;
    }, 0);
    
    return (
        <div>
            {questions.map((q, i) => (
                <div key={i} className="mb-6 last:mb-0">
                    <p className="font-semibold mb-2">{i + 1}. {q.question}</p>
                    {q.type === 'mcq' ? (
                        <div className="space-y-2">
                            {q.options?.map((opt, optIndex) => (
                                <button
                                    key={optIndex}
                                    onClick={() => handleAnswer(i, opt)}
                                    disabled={submitted}
                                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                                        answers[i] === opt ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/50' : 'border-slate-300 dark:border-gray-600 hover:bg-slate-50 dark:hover:bg-gray-700/50'
                                    } ${
                                        submitted && q.answer === opt ? '!bg-green-100 dark:!bg-green-900/50 !border-green-500' : ''
                                    } ${
                                        submitted && answers[i] === opt && q.answer !== opt ? '!bg-red-100 dark:!bg-red-900/50 !border-red-500' : ''
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <input
                            type="text"
                            onChange={e => handleAnswer(i, e.target.value)}
                            disabled={submitted}
                            className="w-full p-2 bg-slate-100 dark:bg-gray-700 border border-slate-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500"
                        />
                    )}
                     {submitted && q.type === 'short' && (
                        <p className="text-sm mt-2 p-2 bg-green-50 dark:bg-green-900/50 rounded">Correct Answer: {q.answer}</p>
                    )}
                </div>
            ))}
            <div className="mt-6 text-center">
                {!submitted ? (
                    <button onClick={() => setSubmitted(true)} className="bg-indigo-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-indigo-700">Submit</button>
                ) : (
                    <div className="font-bold text-lg p-3 bg-slate-100 dark:bg-gray-700 rounded-lg">
                        Your Score: {score} / {questions.length}
                    </div>
                )}
            </div>
        </div>
    );
};

export const OutputDisplay: React.FC<OutputDisplayProps> = ({ studyAids, isLoading, error }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const outputContentRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = async () => {
    const content = outputContentRef.current;
    if (!content) return;

    setIsDownloading(true);
    const printContainer = document.createElement('div');

    try {
      const sectionsToPrint = content.querySelectorAll('[data-pdf-section="true"]');
      if (sectionsToPrint.length === 0) {
        console.warn("No sections marked with 'data-pdf-section' were found to print.");
        setIsDownloading(false);
        return;
      }

      // Prepare a temporary container for html2canvas to render off-screen
      printContainer.style.position = 'absolute';
      printContainer.style.left = '-9999px';
      printContainer.style.top = '0';
      printContainer.style.width = `${content.offsetWidth}px`;
      printContainer.className = 'space-y-8 p-8'; // Mimic original spacing

      sectionsToPrint.forEach(section => {
        printContainer.appendChild(section.cloneNode(true));
      });

      document.body.appendChild(printContainer);

      const canvas = await html2canvas(printContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: document.body.classList.contains('dark') ? '#111827' : '#f8fafc' 
      });

      document.body.removeChild(printContainer); // Clean up immediately after capture

      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = jspdf; // Correctly access jsPDF constructor
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / pdfWidth;
      const scaledImgHeight = canvasHeight / ratio;
      let heightLeft = scaledImgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
        heightLeft -= pdfHeight;
      }
      
      pdf.save('StudyBuddy-Guide.pdf');
    } catch (err) {
      console.error("Error generating PDF:", err);
      if (document.body.contains(printContainer)) {
        document.body.removeChild(printContainer);
      }
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-10 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
        <LoadingSpinner />
        <p className="mt-4 text-lg font-semibold animate-pulse">Your personalized study guide is being created...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded-xl">
        <h3 className="font-bold">An Error Occurred</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!studyAids) {
    return (
        <div className="text-center p-10 border-2 border-dashed border-slate-300 dark:border-gray-600 rounded-xl">
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Your study aids will appear here.</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Fill out the form above to get started!</p>
        </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
          <button
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="flex items-center justify-center bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
              {isDownloading ? (
                  <><div className="w-5 h-5 mr-2 border-2 border-slate-300 border-t-white rounded-full animate-spin"></div> Downloading...</>
              ) : (
                  <><DownloadIcon />Download as PDF</>
              )}
          </button>
      </div>
      <div ref={outputContentRef} className="space-y-8">
        <OutputSection title="Personalized Explanation" icon={<ExplanationIcon/>} data-pdf-section={true}>
          <div dangerouslySetInnerHTML={{ __html: studyAids.explanation.replace(/\n/g, '<br />') }} />
        </OutputSection>
        <OutputSection title="Key Takeaways" icon={<SummaryIcon/>} data-pdf-section={true}>
          <div dangerouslySetInnerHTML={{ __html: studyAids.summary.replace(/\n/g, '<br />') }} />
        </OutputSection>
        <OutputSection title="Real-World Examples" icon={<ExamplesIcon/>} data-pdf-section={true}>
          <ul className="list-disc pl-5">
              {studyAids.examples.map((example, index) => <li key={index}>{example}</li>)}
          </ul>
        </OutputSection>
        <OutputSection title="Flashcards" icon={<FlashcardsIcon/>}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {studyAids.flashcards.map((card, index) => <FlashcardComponent key={index} flashcard={card} />)}
            </div>
        </OutputSection>
        <OutputSection title="Practice Quiz" icon={<QuizIcon/>}>
          <QuizComponent questions={studyAids.quiz} />
        </OutputSection>
      </div>
    </div>
  );
};