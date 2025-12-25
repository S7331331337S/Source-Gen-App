import React, { useState } from 'react';
import { Wand2, Loader2, Undo, Check } from 'lucide-react';
import { editImage } from '../services/geminiService';

interface Props {
  initialImage: string;
  onSave: (newImage: string) => void;
  onCancel: () => void;
}

const NanoBananaEditor: React.FC<Props> = ({ initialImage, onSave, onCancel }) => {
  const [currentImage, setCurrentImage] = useState(initialImage);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<string[]>([initialImage]);

  const handleEdit = async () => {
    if (!prompt) return;
    setIsProcessing(true);
    try {
      const newImage = await editImage(currentImage, prompt);
      setCurrentImage(newImage);
      setHistory(prev => [...prev, newImage]);
      setPrompt('');
    } catch (e) {
      alert("Failed to edit image. Try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      setHistory(newHistory);
      setCurrentImage(newHistory[newHistory.length - 1]);
    }
  };

  return (
    <div className="fixed inset-0 bg-white/95 z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-charcoal w-full max-w-4xl shadow-2xl flex flex-col md:flex-row h-[80vh]">
        
        {/* Editor Sidebar */}
        <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-charcoal p-6 flex flex-col gap-6 bg-body">
          <div>
            <h3 className="font-serif text-2xl mb-2">Nano Banana Editor</h3>
            <p className="font-sans text-xs text-gray-500">
              Powered by Gemini 2.5 Flash Image. Describe the change you want to see.
            </p>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <div>
              <label className="font-sans text-xs uppercase font-bold tracking-widest mb-2 block">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Change background to minimal concrete studio, remove the tag, make lighting warmer..."
                className="w-full p-3 border border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal bg-white font-sans text-sm h-32 resize-none rounded-none"
              />
            </div>
            
            <button
              onClick={handleEdit}
              disabled={isProcessing || !prompt}
              className="w-full bg-charcoal text-white py-4 px-6 flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:opacity-50 rounded-none"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
              <span className="font-sans text-xs uppercase tracking-widest font-bold">Generate Edit</span>
            </button>

            <button
              onClick={handleUndo}
              disabled={history.length <= 1}
              className="w-full border border-charcoal text-charcoal py-3 px-6 flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors disabled:opacity-30 rounded-none"
            >
              <Undo size={16} />
              <span className="font-sans text-xs uppercase tracking-widest">Undo Last</span>
            </button>
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-300">
             <button
              onClick={onCancel}
              className="flex-1 py-3 text-xs uppercase tracking-widest hover:text-coral transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(currentImage)}
              className="flex-1 bg-charcoal text-white py-3 text-xs uppercase tracking-widest font-bold hover:bg-black rounded-none flex items-center justify-center gap-2"
            >
              <Check size={16} />
              Save Image
            </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-lightGray flex items-center justify-center p-8 overflow-hidden relative">
           <img 
            src={currentImage} 
            alt="Editing" 
            className="max-w-full max-h-full object-contain shadow-xl"
           />
           {/* Branding overlay simulated */}
           <div className="absolute bottom-4 right-4 font-serif text-white/50 text-xl italic pointer-events-none">
             Source.
           </div>
        </div>

      </div>
    </div>
  );
};

export default NanoBananaEditor;
