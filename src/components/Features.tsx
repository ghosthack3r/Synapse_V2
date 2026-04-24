import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import { ArrowLeft, ListChecks, Terminal, Code, Cpu, Info, Search } from 'lucide-react';
import { cn } from '../lib/utils';

interface FeaturesProps {
  onExit: () => void;
}

export default function Features({ onExit }: FeaturesProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to fetch the live FEATURES.md file
    fetch('/FEATURES.md')
      .then(res => res.text())
      .then(text => {
        if (text.startsWith('<!DOCTYPE')) {
             throw new Error('Served HTML instead of MD');
        }
        setContent(text);
        setLoading(false);
      })
      .catch(() => {
        // Fallback to hardcoded core context if fetch fails
        setContent(`# Synapse // Node Feature Tracker\n\n*(Note: Displaying internal fallback context)*\n\n## 🟢 Implemented Features\n\n- [x] **Cyber Bento UI:** V1/V2 layouts enabled.\n- [x] **Multi-Provider AI:** OpenAI & Anthropic SDKs integrated.\n- [x] **Nexus Cloudrooms:** Firebase real-time collaboration session management.\n- [x] **Shared Canvas:** Real-time artifact extraction from agent logs.\n\n## 🟡 Roadmap\n\n- [ ] **Function Calling:** Tool use for specialized agents.\n- [ ] **Live Iframe:** Auto-rendering of generated components.`);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#030303] text-white overflow-hidden font-sans">
      {/* Header */}
      <header className="h-[60px] border-b border-white/10 flex items-center px-6 justify-between bg-black z-20 shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onExit}
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-text-dim hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-accent-primary" />
            <h1 className="font-bold uppercase tracking-[2px] text-sm">System Manifest // FEATURES.md</h1>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-text-dim">
           <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-pulse" /> MONITORING_ACTIVE</span>
           <span className="opacity-30">|</span>
           <span>VERSION: 1.4.0</span>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Mini-Context */}
        <aside className="w-64 border-r border-white/5 bg-black/50 p-6 hidden md:flex flex-col gap-8 shrink-0">
          <div>
            <h3 className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-4">Core Statistics</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] uppercase text-text-dim">Systems</span>
                    <span className="text-accent-primary font-mono font-bold text-sm">Online</span>
                </div>
                <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] uppercase text-text-dim">Modules</span>
                    <span className="text-accent-secondary font-mono font-bold text-sm">12</span>
                </div>
            </div>
          </div>

          <div>
             <h3 className="text-[10px] font-bold text-text-dim uppercase tracking-widest mb-4">Documentation</h3>
             <ul className="space-y-2">
                <li className="flex items-center gap-2 text-xs text-text-dim hover:text-white cursor-pointer transition-colors">
                    <Terminal className="w-3 h-3" /> README.md
                </li>
                <li className="flex items-center gap-2 text-xs text-accent-primary cursor-default">
                    <Code className="w-3 h-3" /> FEATURES.md
                </li>
                <li className="flex items-center gap-2 text-xs text-text-dim hover:text-white cursor-pointer transition-colors">
                    <Cpu className="w-3 h-3" /> MODULES.json
                </li>
             </ul>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative custom-scrollbar">
          <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-accent-primary/5 to-transparent pointer-events-none"></div>
          
          <div className="max-w-4xl mx-auto p-12 relative z-10">
            {loading ? (
                <div className="h-64 flex flex-col items-center justify-center gap-4 text-text-dim">
                    <Search className="w-10 h-10 animate-bounce" />
                    <p className="font-mono text-xs tracking-widest uppercase">Indexing System Capabilities...</p>
                </div>
            ) : (
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="markdown-body feature-markdown"
                >
                    <ReactMarkdown>{content}</ReactMarkdown>
                </motion.div>
            )}
          </div>
        </main>
      </div>

      {/* Footer Branding */}
      <footer className="h-8 bg-black border-t border-white/5 flex items-center px-4 justify-between font-mono text-[9px] text-text-dim uppercase tracking-[1px]">
        <div>Synapse // Node Management Console</div>
        <div className="flex gap-4">
            <span>Lat: 37.7749 N</span>
            <span>Lng: 122.4194 W</span>
            <span className="text-accent-primary">Status: Encrypted</span>
        </div>
      </footer>
    </div>
  );
}
