import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Terminal, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Button, Input, LoadingSpinner, Card } from './ui/UIComponents';
import { generateText } from '../services/geminiService';
import { Message, LatencyMetric } from '../types';

export const ChatView = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: 'System online. Gemini 2.5 initialized. Ready for query.', timestamp: Date.now() }
  ]);
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState<LatencyMetric[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const startTime = performance.now();

    try {
      const responseText = await generateText(input);
      const endTime = performance.now();
      const latency = endTime - startTime;

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || 'No response generated.',
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, modelMsg]);
      setMetrics(prev => {
        const newMetrics = [...prev, { 
          id: prev.length + 1, 
          latencyMs: Math.round(latency), 
          tokenCount: responseText?.length ? Math.round(responseText.length / 4) : 0 
        }];
        return newMetrics.slice(-20); // Keep last 20
      });

    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'Error: Connection interrupted. Unable to process request.',
        timestamp: Date.now(),
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Chat Area */}
      <div className="lg:col-span-2 flex flex-col h-[600px] lg:h-auto relative">
        <div className="flex-1 overflow-y-auto space-y-4 p-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
              <div className={`max-w-[85%] lg:max-w-[75%] rounded-2xl p-4 ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 text-cyan-50 rounded-tr-none' 
                  : 'bg-slate-800/50 border border-slate-700 text-slate-200 rounded-tl-none'
              }`}>
                <div className="flex items-center gap-2 mb-2 opacity-50 text-xs uppercase tracking-wider font-mono">
                  {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                  <span>{msg.role === 'user' ? 'Operator' : 'Gemini 2.5'}</span>
                </div>
                <div className="whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-pulse">
               <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-4 rounded-tl-none">
                 <LoadingSpinner />
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="mt-4 bg-slate-900/50 p-2 rounded-xl border border-slate-800 backdrop-blur sticky bottom-0">
          <div className="flex gap-2">
            <Input 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={handleKeyDown}
              placeholder="Enter command or query..."
              disabled={loading}
              className="font-mono text-sm"
            />
            <Button onClick={handleSend} disabled={loading || !input.trim()}>
              <Send size={18} />
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Sidebar */}
      <div className="hidden lg:flex flex-col gap-4">
        <Card className="flex-1 min-h-[300px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 text-cyan-400 font-mono text-sm uppercase tracking-widest">
            <Activity size={16} />
            <span>Latency Monitor</span>
          </div>
          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="id" hide />
                <YAxis hide domain={[0, 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area type="monotone" dataKey="latencyMs" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLatency)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono text-slate-400">
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="opacity-50">Last Latency</div>
              <div className="text-white text-lg">{metrics.length > 0 ? metrics[metrics.length-1].latencyMs : 0}ms</div>
            </div>
            <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
              <div className="opacity-50">Total Req</div>
              <div className="text-white text-lg">{metrics.length}</div>
            </div>
          </div>
        </Card>

        <Card className="h-auto">
          <div className="flex items-center gap-2 mb-4 text-purple-400 font-mono text-sm uppercase tracking-widest">
            <Terminal size={16} />
            <span>System Status</span>
          </div>
          <div className="space-y-3">
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Model</span>
                <span className="text-green-400 font-mono">gemini-2.5-flash</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">API Connection</span>
                <span className="text-green-400 font-mono">ACTIVE</span>
             </div>
             <div className="w-full bg-slate-800 h-1 mt-2 rounded-full overflow-hidden">
                <div className="bg-green-500 h-full w-full animate-pulse-slow"></div>
             </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
