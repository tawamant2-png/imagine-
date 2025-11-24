import React, { useState } from 'react';
import { Sparkles, Download, RefreshCw } from 'lucide-react';
import { Button, Input, Card, LoadingSpinner } from './ui/UIComponents';
import { generateImage } from '../services/geminiService';
import { PLACEHOLDER_IMAGE } from '../constants';

export const ImageGenView = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImage(prompt);
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error(error);
      // Fallback or error toast could go here
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleGenerate();
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col gap-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
          Neural Canvas
        </h2>
        <p className="text-slate-400">Generate visual assets using Gemini 2.5 Flash Image</p>
      </div>

      <div className="flex gap-2">
        <Input 
          value={prompt} 
          onChange={(e) => setPrompt(e.target.value)} 
          onKeyDown={handleKeyDown}
          placeholder="Describe the image you want to create... e.g. 'Cyberpunk city with neon rain'"
          disabled={loading}
          className="text-lg py-4 px-6"
        />
        <Button 
          onClick={handleGenerate} 
          disabled={!prompt.trim() || loading} 
          variant="primary"
          className="px-8"
        >
          {loading ? <LoadingSpinner /> : <Sparkles size={20} />}
        </Button>
      </div>

      <Card className="flex-1 flex items-center justify-center bg-slate-950/30 min-h-[400px] relative overflow-hidden group">
        {loading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-24 h-24">
                 <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-t-purple-500 border-r-transparent border-b-pink-500 border-l-transparent rounded-full animate-spin"></div>
              </div>
              <div className="text-slate-400 font-mono text-sm animate-pulse">Diffusing Pixels...</div>
            </div>
        ) : generatedImage ? (
          <div className="relative w-full h-full flex items-center justify-center p-2">
            <img 
              src={generatedImage} 
              alt="Generated" 
              className="max-h-[500px] w-auto rounded-lg shadow-[0_0_30px_rgba(192,38,211,0.2)] animate-fade-in" 
            />
            <div className="absolute bottom-6 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <a 
                href={generatedImage} 
                download={`gemini-gen-${Date.now()}.png`}
                className="bg-slate-900/80 backdrop-blur text-white p-3 rounded-full hover:bg-cyan-600 transition-colors"
              >
                <Download size={20} />
              </a>
              <button 
                onClick={handleGenerate}
                className="bg-slate-900/80 backdrop-blur text-white p-3 rounded-full hover:bg-purple-600 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>
        ) : (
           <div className="text-slate-700 flex flex-col items-center gap-4">
             <div className="w-32 h-32 border-2 border-dashed border-slate-800 rounded-xl flex items-center justify-center">
               <Sparkles size={48} className="opacity-20" />
             </div>
             <p>Enter a prompt to start generation</p>
           </div>
        )}
      </Card>
    </div>
  );
};
