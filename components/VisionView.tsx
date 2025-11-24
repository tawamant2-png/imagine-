import React, { useState, useRef } from 'react';
import { Upload, Eye, Image as ImageIcon, X } from 'lucide-react';
import { Button, Input, Card, LoadingSpinner } from './ui/UIComponents';
import { analyzeImage } from '../services/geminiService';

export const VisionView = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Extract pure base64 data and mime type
        const matches = base64String.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
          setMimeType(matches[1]);
          // We keep the full string for display, but for API we might need just the data part
          // The service function takes care of the format usually, but let's pass just the data part to service
          // Actually service expects data without prefix.
          setSelectedImage(base64String);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage || loading) return;

    setLoading(true);
    setResult('');
    
    try {
      // Clean base64 for API
      const base64Data = selectedImage.split(',')[1];
      const text = await analyzeImage(base64Data, mimeType, prompt);
      setResult(text || "No analysis returned.");
    } catch (error) {
      setResult("Error analyzing image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setResult('');
    setPrompt('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      <div className="flex-1 flex flex-col gap-6">
        <Card className="flex-1 flex flex-col items-center justify-center border-dashed border-2 border-slate-700 bg-slate-900/20 hover:bg-slate-900/40 transition-colors relative overflow-hidden group">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          
          {selectedImage ? (
            <div className="relative w-full h-full flex items-center justify-center p-4">
              <img src={selectedImage} alt="Analysis Target" className="max-h-full max-w-full object-contain rounded-lg shadow-2xl" />
              <button 
                onClick={(e) => { e.stopPropagation(); clearImage(); }}
                className="absolute top-4 right-4 bg-black/60 hover:bg-red-500/80 p-2 rounded-full text-white transition-colors z-20 backdrop-blur-sm"
              >
                <X size={20} />
              </button>
            </div>
          ) : (
            <div className="text-center p-8 group-hover:scale-105 transition-transform duration-300">
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-cyan-900/30 group-hover:text-cyan-400 transition-colors">
                <Upload size={32} className="text-slate-400 group-hover:text-cyan-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-200 mb-2">Upload Image</h3>
              <p className="text-slate-500 max-w-xs mx-auto">Drag & drop or click to upload an image for multimodal analysis</p>
            </div>
          )}
        </Card>

        <div className="flex gap-2">
          <Input 
            value={prompt} 
            onChange={(e) => setPrompt(e.target.value)} 
            placeholder="Ask something about the image (optional)..."
            disabled={loading}
          />
          <Button onClick={handleAnalyze} disabled={!selectedImage || loading} className="min-w-[120px]">
            {loading ? <LoadingSpinner /> : <><Eye size={18} /> Analyze</>}
          </Button>
        </div>
      </div>

      <div className="flex-1">
        <Card className="h-full min-h-[300px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-pink-400 font-mono text-sm uppercase tracking-widest border-b border-pink-500/20 pb-2">
            <ImageIcon size={16} />
            <span>Analysis Result</span>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-500 flex-col gap-4">
                <LoadingSpinner />
                <span className="animate-pulse text-xs uppercase tracking-widest">Processing Visual Data...</span>
              </div>
            ) : result ? (
              <div className="prose prose-invert prose-cyan max-w-none">
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{result}</p>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-600 italic">
                Awaiting input...
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
