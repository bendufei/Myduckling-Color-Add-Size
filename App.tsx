import React, { useState, useRef } from 'react';
import { Dimension, EditorTab } from './types';
import { DimensionOverlay } from './components/DimensionOverlay';
import { ToolsPanel } from './components/ToolsPanel';
import { editImageWithGemini } from './services/gemini';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTab>(EditorTab.UPLOAD);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<Dimension[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        setOriginalImage(result);
        setCurrentImage(result);
        setActiveTab(EditorTab.AI_EDIT);
        setDimensions([]); // Reset dimensions on new image
        setError(null);

        // Auto background change
        setIsProcessing(true);
        try {
          const processedImage = await editImageWithGemini(
            result, 
            "Change the background to solid color #f6f2e9. Preserve the main product perfectly."
          );
          setCurrentImage(processedImage);
        } catch (err: any) {
           console.error("Auto background failed", err);
           setError("Auto-background change failed. You can try editing manually.");
           // We keep the original image as currentImage if it fails, which is already set above
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiEdit = async (prompt: string) => {
    if (!currentImage) return;

    setIsProcessing(true);
    setError(null);
    try {
      // We always edit based on the CURRENT image to allow stacking edits
      // Or we could edit original. For this use case, editing the current state allows 
      // "Change background" then "Add filter" sequentially.
      const result = await editImageWithGemini(currentImage, prompt);
      setCurrentImage(result);
    } catch (err: any) {
      setError(err.message || "Failed to edit image");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (originalImage) {
      setCurrentImage(originalImage);
      setDimensions([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-primary">
      {/* Header */}
      <header className="bg-white border-b border-wood/10 py-4 px-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-wood rounded-lg flex items-center justify-center text-white font-bold">
              M
            </div>
            <h1 className="text-xl font-bold tracking-tight text-primary">
              Myduckling<span className="text-wood/60 font-medium">2.0</span>
            </h1>
          </div>
          {currentImage && (
            <Button 
              variant="ghost" 
              onClick={() => {
                setOriginalImage(null);
                setCurrentImage(null);
                setDimensions([]);
                setActiveTab(EditorTab.UPLOAD);
              }}
              className="text-sm"
            >
              Start Over
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8">
        {!currentImage ? (
          // Upload State
          <div className="flex flex-col items-center justify-center h-[60vh] border-2 border-dashed border-wood/20 rounded-3xl bg-white hover:bg-wood/5 transition-colors cursor-pointer"
               onClick={() => fileInputRef.current?.click()}>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
            <div className="w-20 h-20 bg-wood/10 rounded-full flex items-center justify-center mb-6 text-wood">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Upload Product Image</h2>
            <p className="text-gray-500">Click to browse or drop file here</p>
          </div>
        ) : (
          // Editor State
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-[600px]">
            {/* Editor Controls */}
            <div className="lg:col-span-4 xl:col-span-3 h-full">
               <ToolsPanel 
                 activeTab={activeTab}
                 setActiveTab={setActiveTab}
                 dimensions={dimensions}
                 setDimensions={setDimensions}
                 onAiEdit={handleAiEdit}
                 isProcessing={isProcessing}
                 onResetImage={handleReset}
               />
            </div>

            {/* Image Preview */}
            <div className="lg:col-span-8 xl:col-span-9 bg-[#F5F5F0] rounded-xl flex items-center justify-center relative overflow-hidden shadow-inner border border-wood/10 p-8">
              
              {/* Image Container */}
              <div className="relative shadow-2xl rounded-lg overflow-hidden max-h-full max-w-full">
                {isProcessing && (
                   <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                     <div className="animate-spin rounded-full h-12 w-12 border-4 border-wood border-t-transparent mb-4"></div>
                     <p className="font-medium text-wood animate-pulse">Designing with Gemini...</p>
                   </div>
                )}
                
                <img 
                  src={currentImage} 
                  alt="Product" 
                  className="max-h-[70vh] object-contain block"
                />
                
                {/* Dimensions Layer */}
                <DimensionOverlay dimensions={dimensions} />
              </div>
              
              {/* Error Toast */}
              {error && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded-lg shadow-lg text-sm flex items-center">
                   <span className="mr-2">⚠️</span> {error}
                   <button onClick={() => setError(null)} className="ml-4 font-bold hover:text-red-900">&times;</button>
                </div>
              )}

            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-400 text-sm">
        Powered by Gemini 2.5 Flash Image &bull; Made for Creators
      </footer>
    </div>
  );
};

export default App;