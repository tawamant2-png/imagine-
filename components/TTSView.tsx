import React, { useState, useRef, useEffect } from 'react';
import { Mic, Play, Square, Volume2, Radio } from 'lucide-react';
import { Button, Card, LoadingSpinner } from './ui/UIComponents';
import { generateSpeech } from '../services/geminiService';

export const TTSView = () => {
  const [text, setText] = useState("Greetings. I am Gemini, your advanced AI assistant. How can I help you today?");
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (sourceRef.current) {
        sourceRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleSpeak = async () => {
    if (!text.trim() || loading) return;

    // Stop current playback if any
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current = null;
      setIsPlaying(false);
    }

    setLoading(true);

    try {
      // Get AudioBuffer from service
      const audioBuffer = await generateSpeech(text);
      
      // Setup context for playback
      // We must create a new context or reuse one. Since AudioContext policies vary,
      // creating one on user interaction (this click) is safest.
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;

      // The buffer is created with 24000 sample rate in the service using its own temporary context.
      // But we need to make sure this playback context handles it. 
      // Actually, passing the buffer to a new context works fine, the context resamples if needed.
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        sourceRef.current = null;
      };

      source.start(0);
      sourceRef.current = source;
      setIsPlaying(true);

    } catch (error) {
      console.error("Playback failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      setIsPlaying(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col justify-center gap-8">
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500" />
        
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-full ${isPlaying ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-400'}`}>
                <Volume2 size={24} className={isPlaying ? 'animate-pulse' : ''} />
             </div>
             <div>
               <h3 className="text-lg font-semibold text-white">Neural Voice Synthesis</h3>
               <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">Gemini 2.5 TTS • Voice: Kore</p>
             </div>
          </div>
          {isPlaying && (
            <div className="flex gap-1 items-end h-6">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-1 bg-cyan-400 animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDuration: '0.4s' }} />
              ))}
            </div>
          )}
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to synthesize..."
          className="w-full bg-slate-950/50 border border-slate-700 rounded-lg p-4 text-slate-200 focus:outline-none focus:border-cyan-500/50 min-h-[150px] resize-none font-sans text-lg leading-relaxed"
          disabled={loading || isPlaying}
        />

        <div className="flex justify-between items-center mt-6">
          <div className="flex gap-4">
             <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-slate-900 py-1 px-3 rounded-full border border-slate-800">
                <Radio size={12} />
                <span>24kHz</span>
             </div>
             <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-slate-900 py-1 px-3 rounded-full border border-slate-800">
                <Mic size={12} />
                <span>MONO</span>
             </div>
          </div>

          <div className="flex gap-3">
            {isPlaying ? (
              <Button onClick={handleStop} variant="danger" className="min-w-[120px]">
                <Square size={18} className="fill-current" /> Stop
              </Button>
            ) : (
              <Button onClick={handleSpeak} disabled={loading || !text.trim()} className="min-w-[120px]">
                {loading ? <LoadingSpinner /> : <><Play size={18} className="fill-current" /> Synthesize</>}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
