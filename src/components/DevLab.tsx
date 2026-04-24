import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Network, Globe, Shield, Terminal, ArrowLeft, Zap, Hexagon, Cpu, Play, X, ListChecks } from 'lucide-react';
import { cn } from '../lib/utils';
import Features from './Features';

// --- SHARED: CYBER QUICK START MODAL ---
const CyberQuickStartModal = ({ onClose }: { onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-5xl h-[80vh] bg-[#030303] text-white relative overflow-hidden rounded-3xl border border-accent-primary/30 shadow-[0_0_50px_rgba(0,242,255,0.15)] flex flex-col"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 w-10 h-10 bg-black/50 border border-white/10 rounded-full flex items-center justify-center text-text-dim hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(0,242,255,0.05)_0%,transparent_80%)] pointer-events-none"></div>
        
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
            className="w-20 h-20 bg-accent-primary/20 border-2 border-accent-primary flex items-center justify-center rounded-2xl rotate-45 mb-10 shadow-[0_0_30px_rgba(0,242,255,0.4)]"
          >
            <Hexagon className="w-10 h-10 text-accent-primary -rotate-45" />
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1 }}
            className="text-6xl font-[900] tracking-tighter uppercase mb-6 drop-shadow-[0_0_20px_rgba(0,242,255,0.5)]"
          >
            Synapse <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-primary to-accent-secondary">Core</span>
          </motion.h1>
          
          <p className="text-lg text-[#94a3b8] max-w-2xl mb-12 font-mono">
            Decentralized AI orchestration. Connect specialized neural nodes, forge collaborative workspaces, and deploy swarms.
          </p>
          
          <div className="flex gap-6">
            <button className="bg-accent-primary text-black font-bold uppercase tracking-widest px-10 py-4 skew-x-[-15deg] hover:bg-white transition-colors shadow-[0_0_20px_rgba(0,242,255,0.6)]">
              <span className="block skew-x-[15deg]">Initialize Swarm</span>
            </button>
            <button className="bg-transparent border border-accent-secondary text-accent-secondary font-bold uppercase tracking-widest px-10 py-4 skew-x-[-15deg] hover:bg-accent-secondary/20 transition-colors">
              <span className="block skew-x-[15deg]">Nexus Cloudrooms</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- DEMO 1: CYBER BENTO V1 ---
const DemoCyberBentoV1 = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="w-full h-full bg-[#030303] text-white p-8 overflow-y-auto font-sans relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,242,255,0.03)_0%,transparent_50%)] pointer-events-none"></div>
      
      <div className="max-w-6xl mx-auto pt-10 relative z-10">
        <div className="mb-10 flex items-center justify-between border-b border-accent-primary/20 pb-6">
          <div>
            <h1 className="text-4xl font-[900] tracking-tight text-white mb-2 uppercase drop-shadow-[0_0_10px_rgba(0,242,255,0.3)]">Mission Control</h1>
            <p className="text-[#94a3b8] font-mono text-sm">System status: <span className="text-accent-primary">Online</span></p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-accent-primary/10 border border-accent-primary text-accent-primary hover:bg-accent-primary hover:text-black hover:shadow-[0_0_15px_rgba(0,242,255,0.5)] px-6 py-2 uppercase font-bold text-xs tracking-widest transition-all"
            >
              Quick Start
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[240px]">
          {/* Main Hero Card */}
          <div className="md:col-span-2 bg-[#050505] border border-accent-primary/20 rounded-xl p-8 relative overflow-hidden group hover:border-accent-primary/50 transition-colors shadow-[inset_0_0_20px_rgba(0,242,255,0.02)]">
            <div className="absolute -right-10 -top-10 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
              <Network className="w-64 h-64 text-accent-primary" />
            </div>
            <div className="absolute top-0 left-0 w-1 h-full bg-accent-primary shadow-[0_0_10px_rgba(0,242,255,0.8)]"></div>
            <div className="relative z-10 h-full flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-accent-primary/10 border border-accent-primary/30 rounded flex items-center justify-center mb-6">
                  <Play className="w-5 h-5 text-accent-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-2 uppercase tracking-wide">Thinktank Assembly</h2>
                <p className="text-[#94a3b8] font-mono text-sm max-w-md">Deploy a specialized crew of AI models to structurally dismantle complex tasks.</p>
              </div>
            </div>
          </div>

          {/* Cloudroom Card */}
          <div className="bg-[#050505] border border-[#f472b6]/20 rounded-xl p-8 relative overflow-hidden group hover:border-[#f472b6]/50 transition-colors shadow-[inset_0_0_20px_rgba(244,114,182,0.02)]">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#f472b6] shadow-[0_0_10px_rgba(244,114,182,0.8)]"></div>
            <div className="h-full flex flex-col justify-between relative z-10">
              <div>
                <div className="w-12 h-12 bg-[#f472b6]/10 border border-[#f472b6]/30 rounded flex items-center justify-center mb-6">
                  <Globe className="w-5 h-5 text-[#f472b6]" />
                </div>
                <h2 className="text-xl font-bold mb-2 uppercase tracking-wide">Nexus Cloudrooms</h2>
                <p className="text-[#94a3b8] font-mono text-xs">Persistent real-time workspaces for AI collaboration.</p>
              </div>
            </div>
          </div>

          {/* Agent Roster Card */}
          <div className="bg-[#050505] border border-emerald-500/20 rounded-xl p-8 relative overflow-hidden group hover:border-emerald-500/50 transition-colors shadow-[inset_0_0_20px_rgba(16,185,129,0.02)]">
            <div className="absolute top-0 right-0 w-1 h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
            <div className="h-full flex flex-col justify-between relative z-10">
              <div>
                <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded flex items-center justify-center mb-6">
                  <Bot className="w-5 h-5 text-emerald-500" />
                </div>
                <h2 className="text-xl font-bold mb-2 uppercase tracking-wide">Agent Roster</h2>
                <p className="text-[#94a3b8] font-mono text-xs">Configure and browse active AI nodes.</p>
              </div>
            </div>
          </div>

          {/* Security / System Card */}
          <div className="md:col-span-2 bg-[#050505] border border-accent-secondary/20 rounded-xl p-8 relative overflow-hidden group hover:border-accent-secondary/50">
             <div className="absolute bottom-0 left-0 w-full h-1 bg-accent-secondary shadow-[0_0_10px_rgba(112,0,255,0.8)]"></div>
            <div className="flex items-center gap-6 h-full">
              <div className="w-20 h-20 rounded bg-accent-secondary/10 border border-accent-secondary/30 flex items-center justify-center shrink-0">
                <Terminal className="w-8 h-8 text-accent-secondary" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2 uppercase tracking-wide">Advanced Config</h2>
                <p className="text-[#94a3b8] font-mono text-sm max-w-lg">Terminal logs, API configurations, and custom deployments. Adjust swarm constraints.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && <CyberQuickStartModal onClose={() => setIsModalOpen(false)} />}
      </AnimatePresence>
    </div>
  );
};

// --- DEMO 2: CYBER BENTO V2 (AGGRESSIVE) ---
const DemoCyberBentoV2 = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="w-full h-full bg-[#000000] text-accent-primary p-8 overflow-y-auto font-mono relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none"></div>
      
      <div className="max-w-6xl mx-auto pt-6 relative z-10">
        
        <div className="w-full flex justify-between items-end mb-8 border-b-2 border-accent-primary/40 pb-2">
          <div>
            <div className="text-[10px] tracking-[4px] uppercase text-accent-secondary mb-1">System 2.0</div>
            <h1 className="text-3xl font-[900] tracking-tighter uppercase drop-shadow-[0_0_15px_rgba(0,242,255,0.6)]">Ops Dashboard</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-red-600 text-white px-8 py-2 font-bold uppercase tracking-widest skew-x-[-10deg] hover:bg-white hover:text-red-600 transition-colors shadow-[0_0_15px_rgba(220,38,38,0.5)]"
          >
            <span className="block skew-x-[10deg]">Initiate Core</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {/* Main Card */}
          <div className="md:col-span-3 bg-black border border-accent-primary/40 p-6 relative overflow-hidden group">
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent-primary"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent-primary"></div>
            
            <div className="h-full flex flex-col justify-between">
              <div className="flex justify-between w-full">
                <Network className="w-8 h-8 text-accent-primary" />
                <div className="text-[10px] text-accent-primary/50">SEC: ALPHA</div>
              </div>
              <div>
                <h2 className="text-2xl font-bold uppercase mb-1">Assemble Swarm</h2>
                <p className="text-xs text-accent-primary/70">Deploy specialized neural nodes into collaborative environment.</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-1 bg-black border border-[#f472b6]/40 p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-8 h-8 bg-[#f472b6]/20"></div>
            <div className="h-full flex flex-col justify-between text-[#f472b6]">
              <Globe className="w-8 h-8" />
              <div>
                <h2 className="text-lg font-bold uppercase mb-1">Nexus</h2>
                <p className="text-[10px] opacity-70">Cloudrooms</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-black border border-emerald-500/40 p-6 relative overflow-hidden">
             <div className="h-full flex flex-col justify-between text-emerald-500">
              <div className="flex justify-between items-start">
                <Bot className="w-8 h-8" />
                <div className="text-[10px]">Nodes: 6 Active</div>
              </div>
              <h2 className="text-xl font-bold uppercase">Agent Roster</h2>
            </div>
          </div>

          <div className="md:col-span-2 bg-black border border-accent-secondary/40 p-6 relative overflow-hidden">
             <div className="h-full flex flex-col justify-between text-accent-secondary">
              <Terminal className="w-8 h-8" />
              <h2 className="text-xl font-bold uppercase">Terminal & Config</h2>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && <CyberQuickStartModal onClose={() => setIsModalOpen(false)} />}
      </AnimatePresence>
    </div>
  );
};

// --- DATA STRUCTURES ---
type PreviewKey = 'home' | 'cyber_bento_v1' | 'cyber_bento_v2' | 'bento' | 'features';

export default function DevLab({ onExit }: { onExit: () => void }) {
  const [currentPreview, setCurrentPreview] = useState<PreviewKey>('home');

  const renderPreviewBox = () => {
    switch (currentPreview) {
      case 'cyber_bento_v1':
        return <DemoCyberBentoV1 />;
      case 'cyber_bento_v2':
        return <DemoCyberBentoV2 />;
      case 'features':
        return <Features onExit={() => setCurrentPreview('home')} />;
      case 'bento':
        // Keeping original bento minimal for reference
        return (
          <div className="flex w-full h-full items-center justify-center text-text-dim">
            <p>Original Minimal Bento removed for brevity. View Cyber variations.</p>
          </div>
        );
      case 'home':
      default:
        return (
          <div className="w-full h-full flex flex-col items-center justify-center text-text-dim bg-bg-deep border-l border-[rgba(255,255,255,0.05)]">
            <Zap className="w-16 h-16 mb-4 text-accent-secondary opacity-50" />
            <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-widest">Select a Draft</h2>
            <p className="max-w-md text-center text-sm font-mono">Use the navigation panel on the left to preview experimental UI layouts and components.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex w-full h-[100dvh] bg-[#050608] text-white overflow-hidden">
      {/* LEFT NAVIGATION (15%) */}
      <div className="w-[15%] min-w-[240px] max-w-[300px] h-full bg-[#0a0c10] border-r border-[#1a1c23] flex flex-col pt-6 pb-4 px-4 z-20 shrink-0">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-8 h-8 rounded bg-accent-secondary/20 flex flex-col items-center justify-center border border-accent-secondary/50">
            <Zap className="w-4 h-4 text-accent-secondary" />
          </div>
          <h1 className="text-[13px] font-bold uppercase tracking-[2px] text-white">Dev Lab</h1>
        </div>

        {/* Menu Items */}
        <div className="flex flex-col gap-1 flex-1">
          <div className="text-[10px] font-bold uppercase text-text-dim tracking-wider px-2 mb-3 mt-4">Draft Homepages</div>
          
          <button 
            onClick={() => setCurrentPreview('cyber_bento_v1')}
            className={cn(
              "text-left px-4 py-3 rounded-lg text-sm font-medium transition-all group flex items-center justify-between",
              currentPreview === 'cyber_bento_v1' ? "bg-accent-primary/10 text-accent-primary border border-accent-primary/20" : "text-text-dim hover:bg-[rgba(255,255,255,0.03)] hover:text-white border border-transparent"
            )}
          >
            <span>Cyber Bento V1</span>
            {currentPreview === 'cyber_bento_v1' && <div className="w-1.5 h-1.5 rounded-full bg-accent-primary shadow-[0_0_5px_rgba(0,242,255,0.8)]" />}
          </button>

          <button 
            onClick={() => setCurrentPreview('cyber_bento_v2')}
            className={cn(
              "text-left px-4 py-3 rounded-lg text-sm font-medium transition-all group flex items-center justify-between",
              currentPreview === 'cyber_bento_v2' ? "bg-red-600/10 text-red-500 border border-red-500/20" : "text-text-dim hover:bg-[rgba(255,255,255,0.03)] hover:text-white border border-transparent"
            )}
          >
            <span>Cyber Bento V2</span>
            {currentPreview === 'cyber_bento_v2' && <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]" />}
          </button>

          <div className="text-[10px] font-bold uppercase text-text-dim tracking-wider px-2 mb-3 mt-6">System Documentation</div>

          <button 
            onClick={() => setCurrentPreview('features')}
            className={cn(
              "text-left px-4 py-3 rounded-lg text-sm font-medium transition-all group flex items-center justify-between",
              currentPreview === 'features' ? "bg-accent-primary/10 text-accent-primary border border-accent-primary/20" : "text-text-dim hover:bg-[rgba(255,255,255,0.03)] hover:text-white border border-transparent"
            )}
          >
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4" />
              <span>System Manifest</span>
            </div>
            {currentPreview === 'features' && <div className="w-1.5 h-1.5 rounded-full bg-accent-primary shadow-[0_0_5px_rgba(0,242,255,0.8)]" />}
          </button>
        </div>

        {/* Exit Button */}
        <div className="pt-4 mt-auto border-t border-[rgba(255,255,255,0.05)]">
          <button 
            onClick={onExit}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-dim hover:text-red-400 p-2 rounded transition-colors w-full"
          >
            <ArrowLeft className="w-4 h-4" /> Exit Dev Lab
          </button>
        </div>
      </div>

      {/* RIGHT PREVIEW CANVAS (85%) */}
      <div className="flex-1 w-[85%] relative bg-bg-deep overflow-hidden">
        {/* Mock browser wrap to make it feel like a "preview" */}
        <div className="absolute top-0 w-full h-[40px] bg-[#1a1c23] border-b border-[rgba(255,255,255,0.05)] flex items-center px-4 gap-2 z-30">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
          </div>
          <div className="mx-auto bg-[#0a0c10] text-[#788394] text-[11px] font-mono py-1 px-4 rounded-md border border-[rgba(255,255,255,0.05)] w-[300px] text-center flex items-center justify-center gap-2">
            <Shield className="w-3 h-3" /> localhost:3000/{currentPreview !== 'home' ? currentPreview : ''}
          </div>
        </div>
        
        {/* Actual Preview Content window */}
        <div className="mt-[40px] h-[calc(100%-40px)] w-full overflow-hidden relative shadow-inner">
           <AnimatePresence mode="wait">
             <motion.div
               key={currentPreview}
               initial={{ opacity: 0, y: 10, scale: 0.98 }}
               animate={{ opacity: 1, y: 0, scale: 1 }}
               exit={{ opacity: 0, scale: 0.98 }}
               transition={{ duration: 0.3 }}
               className="h-full w-full"
             >
               {renderPreviewBox()}
             </motion.div>
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
