import React, { useState } from 'react';
import { MessageSquare, Eye, Image as ImageIcon, Mic2, Cpu } from 'lucide-react';
import { ChatView } from './components/ChatView';
import { VisionView } from './components/VisionView';
import { ImageGenView } from './components/ImageGenView';
import { TTSView } from './components/TTSView';
import { AppMode } from './types';

const App = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.CHAT);

  const renderContent = () => {
    switch (activeMode) {
      case AppMode.CHAT: return <ChatView />;
      case AppMode.VISION: return <VisionView />;
      case AppMode.IMAGE_GEN: return <ImageGenView />;
      case AppMode.TTS: return <TTSView />;
      default: return <ChatView />;
    }
  };

  const NavItem = ({ mode, icon: Icon, label }: { mode: AppMode, icon: any, label: string }) => {
    const isActive = activeMode === mode;
    return (
      <button
        onClick={() => setActiveMode(mode)}
        className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 ${
          isActive 
            ? 'bg-slate-800 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)] border border-cyan-500/20' 
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
        }`}
      >
        <Icon size={18} className={isActive ? 'text-cyan-400' : ''} />
        <span className="font-semibold text-sm">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#05060a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#05060a] to-[#05060a] text-slate-200 font-sans selection:bg-cyan-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-800/50 bg-[#05060a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Cpu size={20} className="text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              NEON<span className="text-cyan-400">GENESIS</span>
            </h1>
          </div>
          
          <div className="hidden md:flex items-center gap-1 bg-slate-900/50 p-1 rounded-2xl border border-slate-800/50">
            <NavItem mode={AppMode.CHAT} icon={MessageSquare} label="Chat" />
            <NavItem mode={AppMode.VISION} icon={Eye} label="Vision" />
            <NavItem mode={AppMode.IMAGE_GEN} icon={ImageIcon} label="Imagine" />
            <NavItem mode={AppMode.TTS} icon={Mic2} label="Speech" />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-500">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              API ONLINE
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden flex overflow-x-auto p-2 gap-2 border-t border-slate-800/50 scrollbar-hide">
            <NavItem mode={AppMode.CHAT} icon={MessageSquare} label="Chat" />
            <NavItem mode={AppMode.VISION} icon={Eye} label="Vision" />
            <NavItem mode={AppMode.IMAGE_GEN} icon={ImageIcon} label="Imagine" />
            <NavItem mode={AppMode.TTS} icon={Mic2} label="Speech" />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 lg:h-[calc(100vh-4rem)]">
        <div className="h-full animate-fade-in">
          {renderContent()}
        </div>
      </main>

    </div>
  );
};

export default App;
