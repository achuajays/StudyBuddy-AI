import React, { useState, useCallback, ChangeEvent } from 'react';
import { LearningLevel, LearningStyle, InputType } from '../types';
import { extractTextFromPDF, generatePdfPreview } from '../services/pdfService';
import { extractTranscriptFromYouTube } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';

interface InputFormProps {
  onContentChange: (content: string) => void;
  onLevelChange: (level: LearningLevel) => void;
  onStyleChange: (style: LearningStyle) => void;
  onTabChange: (tab: InputType) => void;
  level: LearningLevel;
  style: LearningStyle;
  onSubmit: () => void;
  isLoading: boolean;
}

const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
);
const YoutubeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-gray-400 dark:text-gray-500"><path d="M2.5 17a24.12 24.12 0 0 1 0-10C2.5 6 7.5 4 12 4s9.5 2 9.5 3a24.12 24.12 0 0 1 0 10c0 1-4.5 3-9.5 3s-9.5-2-9.5-3Z"></path><path d="m10 15 5-3-5-3z"></path></svg>
);
const TextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-2"><path d="M17 6.1H3"></path><path d="M21 12.1H3"></path><path d="M15.1 18.1H3"></path></svg>
);
const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);


export const InputForm: React.FC<InputFormProps> = ({ onContentChange, onLevelChange, onStyleChange, onTabChange, level, style, onSubmit, isLoading }) => {
  const [activeTab, setActiveTab] = useState<InputType>(InputType.Text);
  const [text, setText] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [isParsingPdf, setIsParsingPdf] = useState<boolean>(false);

  const [isFetchingTranscript, setIsFetchingTranscript] = useState(false);
  const [isTranscriptModalOpen, setIsTranscriptModalOpen] = useState(false);
  const [transcriptPreview, setTranscriptPreview] = useState<string | null>(null);
  const [transcriptError, setTranscriptError] = useState<string | null>(null);

  
  const handleTabChange = (tab: InputType) => {
    setActiveTab(tab);
    onTabChange(tab);
    // Reset content when switching tabs to avoid confusion
    onContentChange('');
    setText('');
    setYoutubeUrl('');
    setPdfFileName(null);
    setPdfPreviewUrl(null);
    setTranscriptPreview(null);
    setTranscriptError(null);
  };
  
  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    onContentChange(e.target.value);
  }

  const handleYoutubeUrlChange = (e: ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setYoutubeUrl(url);
    onContentChange(''); 
    setTranscriptPreview(null);
    setTranscriptError(null);
  };

  const handlePreviewTranscript = async () => {
    if (!youtubeUrl) return;
    setIsFetchingTranscript(true);
    setTranscriptError(null);
    setTranscriptPreview(null);
    onContentChange('');
    try {
      const transcript = await extractTranscriptFromYouTube(youtubeUrl);
      setTranscriptPreview(transcript);
      onContentChange(transcript);
      setIsTranscriptModalOpen(true);
    } catch(err) {
      setTranscriptError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsFetchingTranscript(false);
    }
  };

  const handleFileChange = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsParsingPdf(true);
      setPdfFileName(file.name);
      setPdfPreviewUrl(null);
      try {
        const [extractedText, previewUrl] = await Promise.all([
            extractTextFromPDF(file),
            generatePdfPreview(file)
        ]);
        onContentChange(extractedText);
        setText(`Text extracted from ${file.name}:\n\n${extractedText.substring(0, 500)}...`);
        setPdfPreviewUrl(previewUrl);
      } catch (error) {
        console.error("Failed to parse PDF", error);
        setText("Error extracting text or generating preview from PDF.");
        onContentChange('');
        setPdfPreviewUrl(null);
      } finally {
        setIsParsingPdf(false);
      }
    }
  }, [onContentChange]);
  
  const renderContent = () => {
    switch(activeTab) {
      case InputType.Text:
        return (
          <textarea
            className="w-full h-48 p-3 bg-slate-100 dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
            placeholder="Paste your notes, an article, or any text here..."
            value={text}
            onChange={handleTextChange}
            disabled={isLoading || isParsingPdf}
          ></textarea>
        );
      case InputType.PDF:
        return (
            <div className="flex flex-col items-center justify-center w-full min-h-[12rem] bg-slate-100 dark:bg-gray-800 border-2 border-dashed border-slate-300 dark:border-gray-600 rounded-md p-4 relative">
                {isParsingPdf ? (
                    <div className="flex flex-col items-center">
                        <LoadingSpinner/>
                        <span className="mt-2 font-semibold">Parsing PDF...</span>
                    </div>
                ) : pdfPreviewUrl ? (
                    <div className="w-full h-full text-center">
                        <img src={pdfPreviewUrl} alt="PDF Preview" className="max-w-full max-h-48 object-contain rounded-md shadow-md mx-auto" />
                        <label htmlFor="pdf-upload" className="absolute bottom-4 right-4 cursor-pointer bg-indigo-600 text-white text-sm font-semibold px-3 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg">
                            Change PDF
                        </label>
                    </div>
                ) : (
                    <label htmlFor="pdf-upload" className="cursor-pointer flex flex-col items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-slate-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="12" y2="12"></line><line x1="15" y1="15" x2="12" y2="12"></line></svg>
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold mt-2">
                           Upload a PDF
                        </span>
                         <span className="text-xs text-slate-500 mt-1">and see a preview here</span>
                    </label>
                )}
                 <input id="pdf-upload" type="file" className="hidden" accept=".pdf" onChange={handleFileChange} disabled={isLoading || isParsingPdf} />
          </div>
        );
      case InputType.YouTube:
        return (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
                <div className="relative flex-grow">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <YoutubeIcon />
                    </div>
                    <input
                        type="url"
                        className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                        placeholder="Paste a YouTube video URL..."
                        value={youtubeUrl}
                        onChange={handleYoutubeUrlChange}
                        disabled={isLoading || isFetchingTranscript}
                    />
                </div>
                <button
                    onClick={handlePreviewTranscript}
                    disabled={!youtubeUrl || isLoading || isFetchingTranscript}
                    className="flex items-center justify-center bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:bg-indigo-400 disabled:cursor-not-allowed shrink-0"
                >
                    {isFetchingTranscript ? <div className="w-5 h-5 border-2 border-slate-300 border-t-white rounded-full animate-spin"></div> : 'Preview'}
                </button>
            </div>
            {transcriptError && (
              <div className="p-3 bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200 rounded-md text-sm">
                <strong>Error:</strong> {transcriptError}
              </div>
            )}
            {transcriptPreview && !transcriptError && (
              <div className="p-3 bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200 rounded-md text-sm flex items-center justify-between">
                <span>✅ Transcript loaded successfully!</span>
                <button
                  onClick={() => setIsTranscriptModalOpen(true)}
                  className="font-semibold underline hover:text-green-900 dark:hover:text-green-100"
                >
                  View Transcript
                </button>
              </div>
            )}
            {isTranscriptModalOpen && transcriptPreview && (
              <>
                <div className="fixed inset-0 bg-black bg-opacity-60 z-40 transition-opacity" onClick={() => setIsTranscriptModalOpen(false)}></div>
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[85vh] flex flex-col">
                    <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold">YouTube Transcript Preview</h3>
                      <button onClick={() => setIsTranscriptModalOpen(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors" aria-label="Close modal">
                        <CloseIcon />
                      </button>
                    </div>
                    <div className="p-6 overflow-y-auto">
                      <pre className="whitespace-pre-wrap font-sans text-sm text-slate-600 dark:text-slate-300">{transcriptPreview}</pre>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        );
    }
  };

  const OptionButton = ({ value, selectedValue, onChange, children }: { value: any, selectedValue: any, onChange: (val: any) => void, children: React.ReactNode }) => (
    <button
        onClick={() => onChange(value)}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${selectedValue === value ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-700 hover:bg-slate-100 dark:hover:bg-gray-600'}`}
    >
        {children}
    </button>
  );

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-3">1. Add your study material</h2>
        <div className="flex border-b border-slate-200 dark:border-gray-700 mb-4">
            {(Object.values(InputType)).map(tab => (
                <button key={tab} onClick={() => handleTabChange(tab)} className={`flex items-center px-4 py-2 -mb-px text-sm font-semibold border-b-2 transition-colors duration-200 ${activeTab === tab ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                    {tab === InputType.Text && <TextIcon/>}
                    {tab === InputType.PDF && <FileIcon/>}
                    {tab === InputType.YouTube && <YoutubeIcon/>}
                    {tab}
                </button>
            ))}
        </div>
        {renderContent()}
      </div>

      <div>
          <h2 className="text-lg font-semibold mb-3">2. Choose your learning preferences</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Learning Level</label>
                  <div className="flex space-x-2 p-1 bg-slate-100 dark:bg-gray-900 rounded-lg">
                      {Object.values(LearningLevel).map(val => <OptionButton key={val} value={val} selectedValue={level} onChange={onLevelChange}>{val}</OptionButton>)}
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Learning Style</label>
                  <div className="flex space-x-2 p-1 bg-slate-100 dark:bg-gray-900 rounded-lg">
                      {Object.values(LearningStyle).map(val => <OptionButton key={val} value={val} selectedValue={style} onChange={onStyleChange}>{val}</OptionButton>)}
                  </div>
              </div>
          </div>
      </div>
      
      <button
        onClick={onSubmit}
        disabled={isLoading || isParsingPdf || isFetchingTranscript}
        className="w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:bg-indigo-400 disabled:cursor-not-allowed"
      >
        {isLoading ? <><LoadingSpinner /> Generating...</> : '✨ Generate Study Aids'}
      </button>
    </div>
  );
};