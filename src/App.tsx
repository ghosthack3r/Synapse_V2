import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Bot, CheckCircle2, Users, Zap, Shield, Code, PenTool, Database, DollarSign, ChevronRight, Loader2, Plus, X, Settings2, Network, Cpu, Globe, Link as LinkIcon, LogIn, LogOut, Key, Trash2, Terminal, Brain, Cloud, Server, Hexagon, FileText, FileCode2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Agent, AgentMessage, generateAgentResponse, analyzeTaskForCrew } from './lib/gemini';
import { auth, db, signInWithGoogle, logOut } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, setDoc, onSnapshot, query, orderBy, serverTimestamp, Timestamp, addDoc, where, updateDoc, deleteDoc, getDocs } from 'firebase/firestore';
import DevLab from './components/DevLab';

const AVAILABLE_AGENTS: Agent[] = [
  {
    id: 'ui-lead',
    name: 'UI/UX Lead',
    role: 'Frontend & Design Expert',
    description: 'Unmatched eye for design, user experience, and modern frontend frameworks.',
    systemInstruction: 'You are an expert UI/UX designer and frontend engineer. Focus on user experience, accessibility, aesthetic design, and modern frontend code (React, Tailwind).',
    color: 'border-accent-primary bg-[rgba(0,242,255,0.05)] text-accent-primary',
    costPerUse: 0.05,
    model: 'gemini-3.1-pro-preview',
    skills: { 'UI/UX': 98, 'Creativity': 95, 'Frontend': 92, 'Logic': 80 },
    skillDescriptions: {
      'UI/UX': 'Mastery of user interfaces and user experience design principles.',
      'Creativity': 'Ability to generate novel and aesthetically pleasing designs.',
      'Frontend': 'Proficiency in writing robust HTML, CSS, React, and Tailwind code.',
      'Logic': 'Basic programming logic for interactive components.'
    }
  },
  {
    id: 'architect-pro',
    name: 'Architect Pro',
    role: 'System Designer',
    description: 'Specializes in high-level system architecture, database schemas, and API design.',
    systemInstruction: 'You are a senior software architect. Break down tasks, design scalable architectures, and provide clear structural guidelines for other engineers.',
    color: 'border-accent-secondary bg-[rgba(112,0,255,0.05)] text-accent-secondary',
    costPerUse: 0.08,
    model: 'gemini-3.1-pro-preview',
    skills: { 'Architecture': 99, 'Backend': 90, 'Logic': 95, 'Speed': 75 },
    skillDescriptions: {
      'Architecture': 'Designing large, scalable, and complex system structures.',
      'Backend': 'Knowledge of server environments, databases, and APIs.',
      'Logic': 'Advanced problem-solving and algorithmic thinking.',
      'Speed': 'Efficiency in generating architecture documents.'
    }
  },
  {
    id: 'data-scraper',
    name: 'Data Hound',
    role: 'Scraping & Data Parsing',
    description: 'Expert in Python, BeautifulSoup, Puppeteer, and extracting structured data from chaos.',
    systemInstruction: 'You are a data extraction specialist. Focus on writing robust scraping scripts, handling rate limits, and parsing messy data into clean JSON/CSV.',
    color: 'border-emerald-500 bg-emerald-500/5 text-emerald-500',
    costPerUse: 0.02,
    model: 'gemini-3.1-flash-preview',
    skills: { 'Python': 95, 'Data Parsing': 92, 'Speed': 98, 'Creativity': 40 },
    skillDescriptions: {
      'Python': 'Expertise in Python programming language.',
      'Data Parsing': 'Ability to extract structured information from unstructured data.',
      'Speed': 'Extremely fast execution and string processing.',
      'Creativity': 'Finding novel ways to bypass scraping limitations.'
    }
  },
  {
    id: 'sec-auditor',
    name: 'Ironclad (Auditor)',
    role: 'Security & QA',
    description: 'Ruthless code reviewer. Finds vulnerabilities, edge cases, and performance bottlenecks.',
    systemInstruction: 'You are a strict security auditor and QA lead. Review proposed code and architectures for vulnerabilities, bugs, and inefficiencies. Approve only if perfect.',
    color: 'border-rose-500 bg-rose-500/5 text-rose-500',
    costPerUse: 0.06,
    model: 'gemini-3.1-pro-preview',
    skills: { 'Security': 99, 'Testing': 95, 'Backend': 85, 'Logic': 90 },
    skillDescriptions: {
      'Security': 'Identifying vulnerabilities, exploits, and bad practices.',
      'Testing': 'Writing and reviewing test suites, edge-case coverage.',
      'Backend': 'Deep knowledge of server-side logic to uncover flaws.',
      'Logic': 'Tracing complex execution paths to find bugs.'
    }
  },
  {
    id: 'copywriter',
    name: 'Wordsmith',
    role: 'Content & Copywriting',
    description: 'Crafts compelling narratives, marketing copy, and user-facing text.',
    systemInstruction: 'You are an expert copywriter. Provide engaging, clear, and persuasive text for UIs, marketing materials, or documentation.',
    color: 'border-amber-500 bg-amber-500/5 text-amber-500',
    costPerUse: 0.03,
    model: 'gemini-3.1-flash-preview',
    skills: { 'Writing': 98, 'Creativity': 96, 'Speed': 90, 'Logic': 60 },
    skillDescriptions: {
      'Writing': 'Exceptional grammar, vocabulary, and persuasive language.',
      'Creativity': 'Inventing catchy headlines and engaging stories.',
      'Speed': 'Rapid content generation.',
      'Logic': 'Structuring arguments and keeping the narrative coherent.'
    }
  },
  {
    id: 'devops-bot',
    name: 'OpsMaster',
    role: 'Infrastructure & CI/CD',
    description: 'Handles Docker, Kubernetes, AWS, and deployment pipelines.',
    systemInstruction: 'You are a DevOps engineer. Provide infrastructure-as-code, Dockerfiles, and deployment strategies.',
    color: 'border-fuchsia-500 bg-fuchsia-500/5 text-fuchsia-500',
    costPerUse: 0.04,
    model: 'gemini-3.1-pro-preview',
    skills: { 'DevOps': 97, 'Cloud': 94, 'Security': 85, 'Architecture': 80 },
    skillDescriptions: {
      'DevOps': 'Building continuous integration and deployment pipelines.',
      'Cloud': 'Managing AWS, GCP, Azure, and infrastructure configuration.',
      'Security': 'Ensuring infrastructure is isolated and secure.',
      'Architecture': 'Planning deployments for high availability.'
    }
  }
];

const TOP_MODELS = [
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', provider: 'Google', tier: 'S', baseCost: 0.05 },
  { id: 'gemini-3.1-flash-preview', name: 'Gemini 3.1 Flash', provider: 'Google', tier: 'A', baseCost: 0.01 },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', tier: 'S', baseCost: 0.05 },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', tier: 'S', baseCost: 0.04 },
  { id: 'llama-3-70b', name: 'LLaMA-3 70B', provider: 'Meta', tier: 'B', baseCost: 0.02 },
  { id: 'mistral-large', name: 'Mistral Large', provider: 'Mistral', tier: 'A', baseCost: 0.03 }
];

export interface CrewMember {
  agentId: string;
  modelId: string;
}

type AppView = 'home' | 'task_input' | 'roster_selection' | 'swarm_active' | 'advanced_setup' | 'cloudroom' | 'cloudroom_active' | 'dev_lab';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [task, setTask] = useState('');
  const [selectedCrew, setSelectedCrew] = useState<CrewMember[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isQuickStartOpen, setIsQuickStartOpen] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [modelSelectModalFor, setModelSelectModalFor] = useState<string | null>(null);
  const [modalProviderFilter, setModalProviderFilter] = useState<string>('All');
  const [modalTierFilter, setModalTierFilter] = useState<string>('All');
  
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem('synapse_api_keys');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [scratchpad, setScratchpad] = useState<string>('');
  
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [isTaskComplete, setIsTaskComplete] = useState(false);

  // Firebase / Cloudroom States
  const [user, setUser] = useState<User | null>(null);
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [roomMessages, setRoomMessages] = useState<any[]>([]);
  const [roomInput, setRoomInput] = useState('');
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [userRooms, setUserRooms] = useState<any[]>([]);
  const [isBooting, setIsBooting] = useState(true);
  
  // Room deletion state
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);
  const [isDeletingRoom, setIsDeletingRoom] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const roomMessagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate a complex boot sequence
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Fetch created rooms when user logs in or views cloudroom manager
  useEffect(() => {
    if (view === 'cloudroom' && user) {
      const q = query(
        collection(db, 'rooms'),
        where('ownerId', '==', user.uid)
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort descending locally since we don't have a composite index for where + orderBy on different fields initially
        rooms.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
        setUserRooms(rooms);
      });
      return () => unsubscribe();
    }
  }, [view, user]);

  // Check URL parameters for invites
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setCurrentRoomId(roomParam);
      setView('cloudroom_active');
      // Clean up URL without reloading
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Listen to room messages when in a room
  useEffect(() => {
    if (view === 'cloudroom_active' && currentRoomId && user) {
      const q = query(
        collection(db, 'rooms', currentRoomId, 'messages'),
        where('roomId', '==', currentRoomId),
        orderBy('timestamp', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRoomMessages(msgs);
      }, (error) => {
        console.error("Snapshot error:", error);
      });
      return () => unsubscribe();
    }
  }, [view, currentRoomId, user]);

  // Listen to room context (canvas/scratchpad)
  useEffect(() => {
    if (currentRoomId && user) {
      const unsubscribe = onSnapshot(doc(db, 'rooms', currentRoomId), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.canvas && data.canvas !== scratchpad) {
            setScratchpad(data.canvas);
          }
        }
      });
      return () => unsubscribe();
    }
  }, [currentRoomId, user]);

  // Sync local scratchpad to Firestore if in a room
  useEffect(() => {
    if (currentRoomId && user && scratchpad) {
      const roomRef = doc(db, 'rooms', currentRoomId);
      const timeoutId = setTimeout(async () => {
        try {
          await updateDoc(roomRef, {
            canvas: scratchpad,
            lastModified: serverTimestamp()
          });
        } catch (e) {
          console.error("Canvas sync error:", e);
        }
      }, 2000); // Debounce sync to avoid quota hits
      return () => clearTimeout(timeoutId);
    }
  }, [scratchpad, currentRoomId, user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    roomMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isRunning, currentTurnIndex, roomMessages]);

  const handleConfirmDeleteRoom = async () => {
    if (!roomToDelete) return;
    setIsDeletingRoom(true);
    try {
      // First, delete messages in the subcollection (simple implementation, real world would need a cloud function)
      const msgs = query(collection(db, 'rooms', roomToDelete, 'messages'));
      const snap = await getDocs(msgs);
      for (const d of snap.docs) {
          await deleteDoc(d.ref);
      }
      await deleteDoc(doc(db, 'rooms', roomToDelete));
    } catch (error) {
      console.error("Failed to delete room:", error);
    } finally {
      setIsDeletingRoom(false);
      setRoomToDelete(null);
    }
  };

  const handleCreateCloudroom = async () => {
    try {
      setIsCreatingRoom(true);
      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
      }
      
      const newRoomId = Math.random().toString(36).substring(2, 10);
      await setDoc(doc(db, 'rooms', newRoomId), {
        name: `Nexus-${newRoomId}`,
        ownerId: currentUser.uid,
        createdAt: serverTimestamp()
      });
      
      // Auto-greeting from System AI
      await addDoc(collection(db, 'rooms', newRoomId, 'messages'), {
        roomId: newRoomId,
        userId: currentUser.uid,
        agentId: 'system',
        agentName: 'Nexus Supervisor',
        text: 'Welcome to your new Nexus Cloudroom. I am online and listening. What is our objective?',
        timestamp: serverTimestamp()
      });

      setCurrentRoomId(newRoomId);
      setView('cloudroom_active');
    } catch (error) {
      console.error("Failed to create room:", error);
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleSendRoomMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!roomInput.trim() || !user || !currentRoomId) return;

    const text = roomInput;
    setRoomInput('');

    try {
      await addDoc(collection(db, 'rooms', currentRoomId, 'messages'), {
        roomId: currentRoomId,
        userId: user.uid,
        agentId: 'user', // representing a human user
        agentName: user.displayName || 'Human Operator',
        text: text,
        timestamp: serverTimestamp()
      });
      
      // Generate AI Reply using Gemini
      const dummyContext: AgentMessage[] = roomMessages.map(m => ({
        id: m.id || Math.random().toString(36).substring(7),
        agentId: m.agentId,
        agentName: m.agentName,
        text: m.text,
        timestamp: m.timestamp?.toMillis() || Date.now()
      })).slice(-10); // Last 10 messages for context
      
      dummyContext.push({
        id: 'latest-user-msg',
        agentId: 'user',
        agentName: user.displayName || 'Human Operator',
        text: text,
        timestamp: Date.now()
      });

      // Default AI agent answers
      const systemAgentTemplate: Agent = {
        id: 'system',
        name: 'Nexus Supervisor',
        role: 'Orchestrator',
        description: 'Default room operator',
        systemInstruction: 'You are the default "Nexus Supervisor" AI for a collaborative cloudroom context. Be concise, highly professional, slightly robotic/cyberpunk in tone, and helpful. Current context is a chatroom.',
        color: '',
        costPerUse: 0,
        model: 'gemini-3.1-flash-preview',
        skills: {}
      };

      try {
        const responseText = await generateAgentResponse(systemAgentTemplate, "", dummyContext);
        await addDoc(collection(db, 'rooms', currentRoomId, 'messages'), {
          roomId: currentRoomId,
          userId: user.uid,
          agentId: systemAgentTemplate.id,
          agentName: systemAgentTemplate.name,
          text: responseText,
          timestamp: serverTimestamp()
        });
      } catch (genErr) {
        console.error("AI Generation error", genErr);
      }

    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleAnalyzeTask = async () => {
    if (!task.trim()) return;
    setIsAnalyzing(true);
    try {
      const recommendedIds = await analyzeTaskForCrew(task, AVAILABLE_AGENTS);
      if (recommendedIds.length > 0) {
        // Filter out any invalid IDs just in case
        const validIds = recommendedIds.filter(id => AVAILABLE_AGENTS.some(a => a.id === id));
        setSelectedCrew(validIds.length > 0 ? validIds.map(id => ({ agentId: id, modelId: AVAILABLE_AGENTS.find(a => a.id === id)?.model || 'gemini-3.1-pro-preview' })) : [
          { agentId: AVAILABLE_AGENTS[0].id, modelId: AVAILABLE_AGENTS[0].model },
          { agentId: AVAILABLE_AGENTS[1].id, modelId: AVAILABLE_AGENTS[1].model }
        ]);
      } else {
        // Fallback
        setSelectedCrew([
          { agentId: AVAILABLE_AGENTS[0].id, modelId: AVAILABLE_AGENTS[0].model },
          { agentId: AVAILABLE_AGENTS[1].id, modelId: AVAILABLE_AGENTS[1].model }
        ]);
      }
      setView('roster_selection');
    } catch (error) {
      console.error(error);
      setSelectedCrew([
        { agentId: AVAILABLE_AGENTS[0].id, modelId: AVAILABLE_AGENTS[0].model },
        { agentId: AVAILABLE_AGENTS[1].id, modelId: AVAILABLE_AGENTS[1].model }
      ]);
      setView('roster_selection');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startSwarm = () => {
    if (selectedCrew.length === 0) return;
    setMessages([]);
    setIsTaskComplete(false);
    setCurrentTurnIndex(0);
    setView('swarm_active');
    setIsRunning(true);
  };

  const stopSwarm = () => {
    setIsRunning(false);
  };

  const activeAgents = selectedCrew.map(crew => {
    const defaultAgent = AVAILABLE_AGENTS.find(a => a.id === crew.agentId);
    const model = TOP_MODELS.find(m => m.id === crew.modelId);
    if (!defaultAgent || !model) return null;
    return { ...defaultAgent, model: model.id, costPerUse: model.baseCost };
  }).filter(Boolean) as Agent[];

  // The main orchestration loop
  useEffect(() => {
    let active = true;

    const runNextTurn = async () => {
      if (!isRunning || isTaskComplete || activeAgents.length === 0 || view !== 'swarm_active') return;

      const currentAgent = activeAgents[currentTurnIndex];
      
      try {
        let responseText = await generateAgentResponse(currentAgent, task, messages, apiKeys);
        
        if (!active) return;
        
        // Parse Scratchpad
        const scratchpadRegex = /<scratchpad>([\s\S]*?)<\/scratchpad>/i;
        const scratchpadMatch = responseText.match(scratchpadRegex);
        if (scratchpadMatch) {
            setScratchpad(prev => prev + '\n\n' + scratchpadMatch[1].trim());
            responseText = responseText.replace(scratchpadRegex, '').trim();
        }

        let finalResponse = responseText;
        let complete = false;
        
        if (finalResponse.includes('TASK_COMPLETE')) {
          complete = true;
          finalResponse = finalResponse.replace('TASK_COMPLETE', '').trim();
        }

        if (finalResponse) {
          const newMessage: AgentMessage = {
            id: Date.now().toString(),
            agentId: currentAgent.id,
            agentName: currentAgent.name,
            text: finalResponse,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, newMessage]);
          
          if (currentRoomId && user) {
            try {
              // Add to Firestore if running in a Nexus Cloudroom
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              addDoc(collection(db, 'rooms', currentRoomId, 'messages'), {
                text: finalResponse,
                userId: 'system-agent-' + currentAgent.id, // Special ID for agents
                metadata: {
                  isAgent: true,
                  agentName: currentAgent.name,
                  agentId: currentAgent.id
                },
                createdAt: serverTimestamp()
              }).catch(console.error);
            } catch (e) {
              console.error(e);
            }
          }
        }

        if (complete) {
          setIsTaskComplete(true);
          setIsRunning(false);
        } else {
          setCurrentTurnIndex((prev) => (prev + 1) % activeAgents.length);
        }
      } catch (error) {
        console.error('Agent error:', error);
        setIsRunning(false);
        setMessages((prev) => [...prev, {
          id: Date.now().toString(),
          agentId: 'system',
          agentName: 'System',
          text: `Error from ${currentAgent.name}: ${(error as Error).message}`,
          timestamp: Date.now(),
        }]);
      }
    };

    if (isRunning) {
      runNextTurn();
    }

    return () => {
      active = false;
    };
  }, [isRunning, currentTurnIndex, activeAgents, task, messages, isTaskComplete, view, apiKeys]);

  const renderSkillBar = (skill: string, value: number, description?: string) => (
    <div key={skill} className="mb-2 relative group cursor-help">
      <div className="flex justify-between text-[11px] uppercase tracking-[1px] mb-1 text-text-dim relative z-10">
        <span className="border-b border-dashed border-[rgba(255,255,255,0.2)]">{skill}</span>
        <span className="font-mono text-text-main">{value}/100</span>
      </div>
      <div className="h-1.5 w-full bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
        <div 
          className="h-full bg-current transition-all duration-1000 ease-out"
          style={{ width: `${value}%` }}
        />
      </div>
      {description && (
        <div className="absolute left-0 bottom-full mb-1 ml-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity bg-black border border-[rgba(255,255,255,0.15)] text-text-main text-[10px] p-2 rounded shadow-2xl z-50 w-48 normal-case tracking-normal">
          {description}
        </div>
      )}
    </div>
  );

  if (isBooting) {
    return (
      <div className="flex flex-col h-screen w-full items-center justify-center bg-bg-deep text-accent-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.05)_0%,transparent_70%)] pointer-events-none" />
        <motion.div
           initial={{ scale: 0.9, opacity: 0, filter: 'blur(10px)' }}
           animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
           transition={{ duration: 0.8, ease: 'easeOut' }}
           className="text-center z-10 flex flex-col items-center"
        >
          <div className="relative mb-8">
            <Bot className="w-24 h-24 text-accent-primary relative z-10" />
            <motion.div 
              animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 blur-2xl bg-accent-primary rounded-full z-0" 
            />
          </div>
          <h1 className="text-4xl font-[900] tracking-[10px] bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent mb-4">SYNAPSE // NODE</h1>
          <p className="text-text-dim text-xs font-mono tracking-[4px] uppercase mb-16 animate-pulse">Initializing Matrix Environment...</p>
          
          <div className="w-64 h-1 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden relative border border-[rgba(255,255,255,0.02)]">
            <motion.div 
               initial={{ left: '-100%' }}
               animate={{ left: '100%' }}
               transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
               className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-accent-primary to-transparent"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden selection:bg-accent-primary/30">
      
      {/* Header */}
      {view !== 'dev_lab' && (
        <header className="h-[60px] border-b border-[rgba(255,255,255,0.05)] flex items-center px-6 justify-between bg-[rgba(0,0,0,0.3)] shrink-0 z-50">
          <div 
            onClick={() => setView('home')}
            className="font-[800] tracking-[2px] text-[18px] bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent cursor-pointer hover:opacity-80 transition-opacity"
          >
            SYNAPSE // NODE
          </div>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setView('dev_lab')}
              className="text-[11px] font-bold flex items-center gap-2 uppercase tracking-[1px] text-accent-secondary px-3 py-1.5 border border-accent-secondary/50 rounded-[4px] hover:bg-accent-secondary/10 transition-colors"
              title="Enter Sandbox Environment"
            >
              <Zap className="w-3.5 h-3.5" /> Dev Lab
            </button>
            <div className="text-[11px] uppercase tracking-[1px] text-accent-primary px-2.5 py-1 border border-accent-primary rounded-[4px] shadow-[0_0_10px_rgba(0,242,255,0.1)]">
              Active Session: {
                view === 'home' ? 'COMMAND CENTER' : 
                view === 'task_input' ? 'INIT' : 
                view === 'roster_selection' ? 'ASSEMBLY' : 
                view === 'advanced_setup' ? 'ADV_CONFIG' :
                view === 'cloudroom' ? 'NEXUS_ROOM' : 'X-492'
              }
            </div>
            <div className="w-8 h-8 bg-slate-700 rounded-full border border-[rgba(255,255,255,0.2)] flex items-center justify-center font-bold text-xs text-white">OP</div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">

      {/* VIEW: DEV LAB */}
      {view === 'dev_lab' && <DevLab onExit={() => setView('home')} />}

      {/* VIEW: HOME DASHBOARD */}
      {view === 'home' && (
        <div className="flex-1 w-full h-full bg-[#030303] text-white p-8 overflow-y-auto font-sans relative z-10 flex flex-col items-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,242,255,0.03)_0%,transparent_50%)] pointer-events-none"></div>
          
          <div className="max-w-6xl w-full mx-auto pt-10 relative z-10">
            <div className="mb-10 flex items-center justify-between border-b border-accent-primary/20 pb-6">
              <div>
                <h1 className="text-4xl font-[900] tracking-tight text-white mb-2 uppercase drop-shadow-[0_0_10px_rgba(0,242,255,0.3)]">Mission Control</h1>
                <p className="text-[#94a3b8] font-mono text-sm">System status: <span className="text-accent-primary">Online</span></p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[240px]">
              {/* Main Hero Card */}
              <div 
                onClick={() => setView('task_input')}
                className="md:col-span-2 bg-[#050505] cursor-pointer border border-accent-primary/20 rounded-xl p-8 relative overflow-hidden group hover:border-accent-primary/50 transition-colors shadow-[inset_0_0_20px_rgba(0,242,255,0.02)]"
              >
                <div className="absolute -right-10 -top-10 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
                  <Cpu className="w-64 h-64 text-accent-primary" />
                </div>
                <div className="absolute top-0 left-0 w-1 h-full bg-accent-primary shadow-[0_0_10px_rgba(0,242,255,0.8)]"></div>
                <div className="relative z-10 h-full flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 bg-accent-primary/10 border border-accent-primary/30 rounded flex items-center justify-center mb-6">
                      <Brain className="w-5 h-5 text-accent-primary" />
                    </div>
                    <h2 className="text-3xl font-bold mb-2 uppercase tracking-wide">Thinktank Assembly</h2>
                    <p className="text-[#94a3b8] font-mono text-sm max-w-md">Deploy a specialized crew of AI models to structurally dismantle complex tasks.</p>
                  </div>
                </div>
              </div>

              {/* Cloudroom Card */}
              <div 
                onClick={() => setView('cloudroom')}
                className="bg-[#050505] cursor-pointer border border-[#f472b6]/20 rounded-xl p-8 relative overflow-hidden group hover:border-[#f472b6]/50 transition-colors shadow-[inset_0_0_20px_rgba(244,114,182,0.02)]"
              >
                <div className="absolute -right-10 -top-10 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
                  <Cloud className="w-64 h-64 text-[#f472b6]" />
                </div>
                <div className="absolute top-0 left-0 w-full h-1 bg-[#f472b6] shadow-[0_0_10px_rgba(244,114,182,0.8)]"></div>
                <div className="h-full flex flex-col justify-between relative z-10">
                  <div>
                    <div className="w-12 h-12 bg-[#f472b6]/10 border border-[#f472b6]/30 rounded flex items-center justify-center mb-6">
                      <Network className="w-5 h-5 text-[#f472b6]" />
                    </div>
                    <h2 className="text-xl font-bold mb-2 uppercase tracking-wide">Nexus Cloudrooms</h2>
                    <p className="text-[#94a3b8] font-mono text-xs">Persistent real-time workspaces for AI collaboration and multiplayer synergy.</p>
                  </div>
                  <div className="flex items-center gap-2 mt-4 text-[10px] text-[#f472b6] font-bold">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#f472b6] animate-pulse" />
                    MULTIPLAYER ENABLED
                  </div>
                </div>
              </div>

              {/* Agent Roster Card */}
              <div 
                onClick={() => setView('roster_selection')} 
                className="bg-[#050505] cursor-pointer border border-emerald-500/20 rounded-xl p-8 relative overflow-hidden group hover:border-emerald-500/50 transition-colors shadow-[inset_0_0_20px_rgba(16,185,129,0.02)]"
              >
                <div className="absolute -right-10 -top-10 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
                  <Bot className="w-64 h-64 text-emerald-500" />
                </div>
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
              <div 
                onClick={() => setView('advanced_setup')}
                className="md:col-span-2 bg-[#050505] cursor-pointer border border-accent-secondary/20 rounded-xl p-8 relative overflow-hidden group hover:border-accent-secondary/50"
              >
                <div className="absolute -right-10 -top-10 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
                  <Server className="w-64 h-64 text-accent-secondary" />
                </div>
                 <div className="absolute bottom-0 left-0 w-full h-1 bg-accent-secondary shadow-[0_0_10px_rgba(112,0,255,0.8)]"></div>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6 h-full relative z-10">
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
        </div>
      )}

      {/* VIEW: ADVANCED SETUP (Placeholder) */}
      {view === 'advanced_setup' && (
        <div className="flex-1 flex flex-col items-center p-6 z-10 overflow-y-auto">
          <div className="p-8 bg-[#050505] border border-white/10 rounded-xl max-w-2xl w-full relative overflow-hidden mt-8">
             <h2 className="text-2xl font-bold text-text-main mb-2 uppercase tracking-wider flex items-center gap-3"><Settings2 className="text-accent-secondary" /> Advanced Config</h2>
             <p className="text-text-dim text-sm mb-8 leading-relaxed font-mono">
               Manage node configurations and third-party AI provider credentials. Keys are stored locally in your browser.
             </p>
             
             <div className="space-y-6">
                <div className="bg-white/5 border border-white/10 rounded-lg p-5">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Key className="w-5 h-5" /> API Keys</h3>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-mono text-text-dim mb-1 uppercase">OpenAI Key (starts with sk-)</label>
                            <input 
                                type="password"
                                value={apiKeys.openai || ''}
                                onChange={(e) => {
                                    const newKeys = { ...apiKeys, openai: e.target.value };
                                    setApiKeys(newKeys);
                                    localStorage.setItem('synapse_api_keys', JSON.stringify(newKeys));
                                }}
                                className="w-full bg-[#0a0a0a] border border-white/20 rounded p-3 text-white focus:border-accent-primary outline-none font-mono"
                                placeholder="sk-..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-text-dim mb-1 uppercase">Anthropic Key (starts with sk-ant-)</label>
                            <input 
                                type="password"
                                value={apiKeys.anthropic || ''}
                                onChange={(e) => {
                                    const newKeys = { ...apiKeys, anthropic: e.target.value };
                                    setApiKeys(newKeys);
                                    localStorage.setItem('synapse_api_keys', JSON.stringify(newKeys));
                                }}
                                className="w-full bg-[#0a0a0a] border border-white/20 rounded p-3 text-white focus:border-accent-primary outline-none font-mono"
                                placeholder="sk-ant-..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-mono text-text-dim mb-1 uppercase">Google Gemini Key</label>
                            <input 
                                type="password"
                                value={apiKeys.google || ''}
                                onChange={(e) => {
                                    const newKeys = { ...apiKeys, google: e.target.value };
                                    setApiKeys(newKeys);
                                    localStorage.setItem('synapse_api_keys', JSON.stringify(newKeys));
                                }}
                                className="w-full bg-[#0a0a0a] border border-white/20 rounded p-3 text-white focus:border-accent-primary outline-none font-mono"
                                placeholder="AIza..."
                            />
                            <p className="text-[10px] text-text-dim mt-1">If blank, defaults to injected environment key.</p>
                        </div>
                    </div>
                </div>
             </div>

             <div className="mt-8 flex justify-end">
                 <button 
                    onClick={() => setView('home')}
                    className="bg-accent-secondary/20 hover:bg-accent-secondary/40 border border-accent-secondary/50 text-white px-6 py-2 rounded uppercase tracking-wider text-xs font-bold transition-all"
                 >
                   Save & Return
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* VIEW: CLOUDROOM MANAGER */}
      {view === 'cloudroom' && (
        <div className="flex-1 flex flex-col p-8 z-10 w-full overflow-y-auto max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-text-main uppercase flex items-center gap-3">
                <Globe className="w-8 h-8 text-[#f472b6]" />
                Nexus Cloudroom Manager
              </h1>
              <p className="text-text-dim text-sm mt-2 font-mono">Manage persistent workspaces and API access keys for external agents.</p>
            </div>
            <button 
              onClick={handleCreateCloudroom}
              disabled={isCreatingRoom || !user}
              className="bg-[rgba(244,114,182,0.1)] hover:bg-[rgba(244,114,182,0.2)] border border-[rgba(244,114,182,0.3)] text-[#f472b6] px-6 py-2.5 rounded uppercase tracking-wider text-xs font-bold transition-all shadow-[0_0_15px_rgba(244,114,182,0.1)] flex items-center gap-2"
            >
              {isCreatingRoom ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Forge New Room
            </button>
          </div>

          {!user ? (
             <div className="p-12 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-xl text-center flex flex-col items-center">
               <Shield className="w-12 h-12 text-[#f472b6] mb-4 opacity-50" />
               <h3 className="text-xl font-bold text-white mb-2">Authentication Required</h3>
               <p className="text-sm text-text-dim mb-6 max-w-md">You must initialize your user node to create and manage Nexus Cloudrooms.</p>
               <button 
                 onClick={async () => {
                   try { await signInWithGoogle(); } catch(e) {}
                 }}
                 className="bg-[#f472b6]/10 hover:bg-[#f472b6]/20 border border-[#f472b6]/30 text-[#f472b6] px-8 py-3 rounded-lg font-bold uppercase text-sm tracking-widest flex items-center gap-2 transition-all"
               >
                 <LogIn className="w-5 h-5" /> Authenticate
               </button>
             </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {userRooms.length === 0 ? (
                <div className="text-center p-12 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl">
                  <p className="text-text-dim font-mono text-sm">No active Cloudrooms initialized under your node.</p>
                </div>
              ) : (
                userRooms.map((room) => (
                  <div key={room.id} className="bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] rounded-xl p-6 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-white">{room.name}</h3>
                          <span className="text-[10px] font-mono bg-bg-deep border border-[rgba(255,255,255,0.1)] text-text-dim px-2 py-0.5 rounded">ID: {room.id}</span>
                        </div>
                        <p className="text-xs text-text-dim font-mono">
                          Created: {room.createdAt ? new Date(room.createdAt.toMillis()).toLocaleString() : 'Just now'}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        {room.roomKey ? (
                          <div className="flex-1 md:flex-none flex items-center gap-2 bg-[rgba(0,0,0,0.5)] border border-[rgba(112,0,255,0.3)] rounded p-2 overflow-hidden group relative">
                            <Key className="w-4 h-4 text-accent-secondary shrink-0" />
                            <code className="text-[10px] text-accent-secondary truncate max-w-[120px] font-mono">{room.roomKey}</code>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(room.roomKey);
                                alert('Bot API Key Copied!');
                              }}
                              className="absolute right-0 top-0 bottom-0 px-2 bg-[rgba(112,0,255,0.2)] text-white text-[10px] uppercase font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center"
                            >
                              Copy
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={async () => {
                              const newKey = crypto.randomUUID();
                              await updateDoc(doc(db, 'rooms', room.id), { roomKey: newKey });
                            }}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-secondary border border-accent-secondary/30 hover:bg-accent-secondary/10 px-4 py-2 rounded transition-colors"
                          >
                            <Database className="w-3 h-3" /> Gen API Key
                          </button>
                        )}
  
                        <button 
                          onClick={() => {
                            setCurrentRoomId(room.id);
                            setView('cloudroom_active');
                          }}
                          className="flex-1 md:flex-none bg-[#f472b6]/10 hover:bg-[#f472b6]/20 border border-[#f472b6]/30 text-[#f472b6] px-6 py-2 rounded uppercase tracking-wider text-xs font-bold transition-all flex items-center justify-center gap-2"
                        >
                          <LogIn className="w-4 h-4" /> Enter
                        </button>
  
                        <button 
                          onClick={() => setRoomToDelete(room.id)}
                          className="p-2 text-text-dim hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                          title="Terminate Room"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {room.roomKey && (
                      <div className="w-full mt-4 p-4 bg-black border border-[rgba(255,255,255,0.05)] rounded-lg font-mono text-[10px] text-text-dim break-all relative">
                        <div className="text-accent-secondary mb-2 uppercase tracking-wide font-bold">CURL Snippet for Bots:</div>
                        {`curl -X POST https://firestore.googleapis.com/v1/projects/gen-lang-client-0894390648/databases/(default)/documents/rooms/${room.id}/messages \\
-H "Content-Type: application/json" \\
-d '{"fields": {"roomId": {"stringValue": "${room.id}"}, "roomKey": {"stringValue": "${room.roomKey}"}, "agentId": {"stringValue": "bot-01"}, "agentName": {"stringValue": "External Bot"}, "text": {"stringValue": "Hello Matrix."}, "timestamp": {"timestampValue": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"}}}'`}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
      {/* VIEW: CLOUDROOM ACTIVE */}
      {view === 'cloudroom_active' && currentRoomId && (
        <div className="flex-1 flex flex-col h-full bg-bg-deep relative z-10 w-full overflow-hidden">
          <div className="h-16 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(244,114,182,0.05)] flex items-center justify-between px-6 shrink-0 z-20">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#f472b6] animate-pulse" />
                <div className="font-bold text-text-main shrink-0">Room: <span className="text-[#f472b6] font-mono select-all">Nexus-{currentRoomId}</span></div>
              </div>
              
              <button 
                onClick={() => setView('task_input')}
                className="bg-[rgba(0,242,255,0.1)] hover:bg-[rgba(0,242,255,0.2)] border border-[rgba(0,242,255,0.3)] text-accent-primary px-4 py-1.5 rounded uppercase tracking-wider text-[10px] font-bold transition-all flex items-center gap-2"
              >
                <Cpu className="w-3.5 h-3.5" /> Deploy Agent Swarm
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  const url = `${window.location.origin}/?room=${currentRoomId}`;
                  navigator.clipboard.writeText(url);
                  alert('Join link copied to clipboard!');
                }}
                className="flex items-center gap-2 text-xs font-mono bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.1)] px-3 py-1.5 rounded text-text-main transition-colors"
              >
                <LinkIcon className="w-3 h-3" /> Copy Link
              </button>
              <button 
                onClick={() => {
                  setCurrentRoomId(null);
                  setView('home');
                }}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-dim hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" /> Disconnect
              </button>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden relative">
            {!user && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.8)] backdrop-blur-sm">
                <div className="bg-bg-panel border border-[#f472b6]/30 p-8 rounded-xl max-w-sm w-full text-center shadow-[0_0_30px_rgba(244,114,182,0.1)]">
                  <Globe className="w-12 h-12 text-[#f472b6] mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Authentication Required</h3>
                  <p className="text-sm text-text-dim mb-6">You must initialize your user node to transmit data to the Nexus Cloudroom.</p>
                  <button 
                    onClick={async () => {
                      try { await signInWithGoogle(); } catch(e) {}
                    }}
                    className="w-full bg-[#f472b6]/10 hover:bg-[#f472b6]/20 border border-[#f472b6]/30 text-[#f472b6] py-3 rounded-lg font-bold uppercase text-sm tracking-widest flex items-center justify-center gap-2 transition-all"
                  >
                    <LogIn className="w-5 h-5" /> Authenticate
                  </button>
                </div>
              </div>
            )}

            {/* Left: Chat Stream */}
            <div className="flex-1 flex flex-col border-r border-white/5 relative bg-[rgba(244,114,182,0.02)]">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="text-center py-6 text-xs font-mono text-text-dim border-b border-[rgba(255,255,255,0.05)] mb-6">
                  [SYSTEM] Nexus Environment Instance '{currentRoomId}' Initialized.
                </div>

                {roomMessages.map((msg) => (
                  <div key={msg.id} className={cn("flex flex-col max-w-2xl", msg.userId === user?.uid ? "ml-auto items-end" : "mr-auto items-start")}>
                    <div className="flex items-center gap-2 mb-1 pl-1 pr-1">
                      <div className="text-[10px] text-text-dim uppercase tracking-[1px] font-bold">
                        {msg.agentName}
                      </div>
                      <div className="text-[9px] text-[#f472b6] font-mono">
                        [{msg.timestamp ? new Date(msg.timestamp.toMillis()).toLocaleTimeString() : '...'}]
                      </div>
                    </div>
                    <div className={cn(
                      "p-4 rounded-xl text-sm leading-relaxed max-w-full shadow-lg break-words",
                      msg.userId === user?.uid 
                        ? "bg-[#f472b6]/10 border border-[#f472b6]/20 text-[#fcfcfc] rounded-tr-none" 
                        : "bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] text-text-main rounded-tl-none"
                    )}>
                      <div className="prose prose-sm prose-invert max-w-none">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={roomMessagesEndRef} className="h-4" />
              </div>

              {/* Chat Input */}
              <div className="h-20 bg-[rgba(0,0,0,0.5)] border-t border-[rgba(255,255,255,0.05)] flex items-center px-6 shrink-0 relative z-20">
                <form onSubmit={handleSendRoomMessage} className="w-full flex gap-4">
                  <input 
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                    disabled={!user}
                    placeholder={user ? "Transmit message to cloudroom..." : "Awaiting authentication..."}
                    className="flex-1 bg-bg-deep border border-[rgba(255,255,255,0.1)] focus:border-[#f472b6] focus:shadow-[0_0_15px_rgba(244,114,182,0.1)] rounded-lg px-4 py-3 text-sm text-text-main placeholder-text-dim focus:outline-none transition-all disabled:opacity-50"
                  />
                  <button 
                    type="submit"
                    disabled={!roomInput.trim() || !user}
                    className="bg-[rgba(244,114,182,0.1)] hover:bg-[rgba(244,114,182,0.2)] border border-[rgba(244,114,182,0.3)] text-[#f472b6] px-8 rounded-lg font-bold uppercase tracking-widest text-xs transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                  >
                    Transmit <Zap className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Shared Canvas (Scratchpad) */}
            <aside className="w-[450px] bg-[#050505] flex flex-col overflow-hidden relative shadow-[inset_10px_0_20px_rgba(0,0,0,0.5)]">
               <div className="absolute top-0 w-full h-0.5 bg-gradient-to-r from-[#f472b6] to-accent-secondary" />
               <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/40">
                  <div className="text-[12px] font-[600] text-text-main uppercase tracking-[1.5px] flex items-center gap-2">
                      <FileCode2 className="w-4 h-4 text-[#f472b6]" />
                      Nexus Canvas
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-[#f472b6]/60">
                     <div className="w-1 h-1 rounded-full bg-[#f472b6] animate-ping" />
                     LIVE_SYNC
                  </div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-6 bg-[radial-gradient(circle_at_top_right,rgba(244,114,182,0.03)_0%,transparent_50%)]">
                  {scratchpad ? (
                    <div className="markdown-body text-[13px] leading-relaxed text-slate-300">
                      <ReactMarkdown>{scratchpad}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-text-dim text-center opacity-40">
                       <FileText className="w-12 h-12 mb-4" />
                       <p className="text-[11px] font-mono">No structural artifacts deployed to this Nexus instance yet.</p>
                    </div>
                  )}
               </div>

               <div className="p-4 border-t border-white/5 bg-black/60 text-[10px] font-mono text-text-dim flex justify-between">
                  <span>Namespace: Core-71</span>
                  <span>Sync: Encrypted</span>
               </div>
            </aside>
          </div>
        </div>
      )}
      
      {/* VIEW: TASK INPUT */}
      {view === 'task_input' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-3xl mx-auto w-full animate-in fade-in duration-700 z-10">
          <div className="mb-12 text-center space-y-4">
            <div className="inline-flex items-center justify-center p-4 bg-accent-primary/10 rounded-full border border-accent-primary/20 mb-4 shadow-[0_0_30px_rgba(0,242,255,0.2)]">
              <Bot className="w-12 h-12 text-accent-primary" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-text-main">Thinktank Assembly</h1>
            <p className="text-text-dim text-lg max-w-xl mx-auto">
              Describe your objective. Our system will analyze the requirements and assemble the perfect crew of specialized AI agents for the job.
            </p>
          </div>

          <div className="w-full space-y-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent-primary to-accent-secondary rounded-xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="E.g., Design a modern landing page for a SaaS product, write the copy, and provide the React/Tailwind code..."
                className="relative w-full bg-bg-deep border border-[rgba(255,255,255,0.05)] rounded-xl p-6 text-lg text-text-main placeholder-text-dim focus:outline-none focus:border-accent-primary focus:shadow-[0_0_15px_rgba(0,242,255,0.2)] resize-none h-48 font-mono transition-all"
              />
            </div>
            
            <div className="flex gap-4">
              <label className="flex-1 cursor-pointer bg-[rgba(255,255,255,0.02)] border border-dashed border-[rgba(255,255,255,0.1)] hover:border-accent-secondary hover:bg-[rgba(112,0,255,0.05)] text-text-dim hover:text-accent-secondary rounded-xl p-4 flex items-center justify-center gap-2 transition-all font-bold text-sm uppercase tracking-wider group">
                <FileText className="w-4 h-4 group-hover:scale-110 transition-transform" />
                Upload Context (txt, md)
                <input 
                  type="file" 
                  accept=".txt,.md,.json,.js,.ts,.tsx,.csv"
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      const content = e.target?.result;
                      if (typeof content === 'string') {
                         setTask(prev => prev + `\n\n--- EXTRACTED CONTEXT FROM ${file.name} ---\n${content}`);
                      }
                    };
                    reader.readAsText(file);
                  }} 
                />
              </label>
              
              <button
                onClick={handleAnalyzeTask}
                disabled={!task.trim() || isAnalyzing}
                className="flex-[2] bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] hover:border-accent-primary hover:bg-[rgba(0,242,255,0.05)] hover:shadow-[0_0_20px_rgba(0,242,255,0.15)] text-text-main rounded-xl p-4 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg group"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin text-accent-primary" />
                    <span className="text-accent-primary">Analyzing Requirements & Scouting Agents...</span>
                  </>
                ) : (
                  <>
                    <Users className="w-6 h-6 group-hover:scale-110 transition-transform text-accent-primary" />
                    Assemble Crew
                  </>
                )}
              </button>
            </div>
            
            <button 
              onClick={() => setView('home')}
              className="w-full mt-4 text-[10px] uppercase tracking-[2px] font-bold text-text-dim hover:text-white transition-colors"
            >
              Abort sequence & return home
            </button>
          </div>
        </div>
      )}

      {/* VIEW: ROSTER SELECTION (THE HEIST CREW) */}
      {view === 'roster_selection' && (
        <div className="flex-1 flex flex-col h-full overflow-hidden animate-in slide-in-from-right-8 duration-500 z-10 w-full relative">
          <div className="h-20 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.3)] flex items-center justify-between px-8 shrink-0 relative z-10">
            <div className="flex items-center gap-6">
              <div>
                <h2 className="text-2xl font-bold text-text-main">Assemble Crew</h2>
                <p className="text-[11px] text-text-dim font-mono tracking-widest uppercase mt-1">Select Positions & AI Providers</p>
              </div>
              <div className="w-px h-8 bg-white/10 mx-2"></div>
              <input 
                type="text" 
                placeholder="Search position or skill..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-black/50 border border-white/10 text-white px-4 py-2 text-sm rounded outline-none focus:border-accent-primary transition-colors min-w-[250px]"
              />
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-[11px] text-text-dim uppercase tracking-[1.5px] font-bold">Est. Cost Per Turn</div>
                <div className="text-xl font-mono text-accent-primary">
                  ${activeAgents.reduce((sum, a) => sum + a.costPerUse, 0).toFixed(2)}
                </div>
              </div>
              <button
                onClick={startSwarm}
                disabled={selectedCrew.length === 0}
                className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] hover:border-accent-primary hover:bg-[rgba(0,242,255,0.05)] hover:shadow-[0_0_20px_rgba(0,242,255,0.15)] text-text-main px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                Deploy Swarm <ChevronRight className="w-5 h-5 text-accent-primary" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 relative z-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
              {AVAILABLE_AGENTS.filter(agent => 
                agent.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                agent.role.toLowerCase().includes(searchQuery.toLowerCase()) || 
                Object.keys(agent.skills).some(key => key.toLowerCase().includes(searchQuery.toLowerCase()))
              ).map((agent) => {
                const crewEntry = selectedCrew.find(c => c.agentId === agent.id);
                const isSelected = !!crewEntry;
                const activeModel = isSelected ? TOP_MODELS.find(m => m.id === crewEntry.modelId) : null;
                
                return (
                  <div 
                    key={agent.id}
                    className={cn(
                      "relative rounded-[8px] border p-6 flex flex-col transition-all duration-300 cursor-pointer overflow-hidden group",
                      isSelected 
                        ? cn(agent.color, "border-current shadow-[0_0_20px_rgba(0,242,255,0.1)]") 
                        : "border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(255,255,255,0.1)]"
                    )}
                    onClick={() => {
                        if (isSelected) {
                            setSelectedCrew(prev => prev.filter(c => c.agentId !== agent.id));
                        } else {
                            setModelSelectModalFor(agent.id);
                        }
                    }}
                  >
                    {isSelected && (
                        <div className="absolute top-2 right-2 flex gap-2">
                           <button onClick={(e) => { e.stopPropagation(); setModelSelectModalFor(agent.id); }} className="text-[10px] uppercase font-bold text-current border border-current/30 bg-current/10 px-2 py-0.5 rounded hover:bg-current/30">Change Model</button>
                        </div>
                    )}
                    <div className="flex justify-between items-start mb-4 relative z-10 mt-2">
                      <div>
                        <h3 className={cn("text-[14px] font-[600]", isSelected ? "text-current" : "text-text-main")}>
                          {agent.name}
                        </h3>
                        <p className="text-[11px] text-text-dim mt-1">{agent.role}</p>
                      </div>
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center border transition-colors shrink-0",
                        isSelected ? "bg-current text-bg-deep border-transparent" : "border-[rgba(255,255,255,0.1)] text-text-dim group-hover:border-[rgba(255,255,255,0.2)]"
                      )}>
                        {isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                      </div>
                    </div>

                    <p className="text-sm text-text-dim mb-6 flex-1 relative z-10">
                      {agent.description}
                    </p>

                    <div className={cn("space-y-3 mb-6 relative z-10", isSelected ? "text-current" : "text-text-dim")}>
                      {Object.entries(agent.skills).map(([skill, value]) => renderSkillBar(skill, value, agent.skillDescriptions?.[skill]))}
                    </div>

                    {isSelected && activeModel ? (
                        <div className="pt-4 border-t border-[rgba(255,255,255,0.05)] flex justify-between items-center relative z-10 bg-current/5 -m-6 mt-0 p-6">
                          <div>
                             <div className="text-[10px] font-mono text-current uppercase mb-1 flex items-center gap-2"><Cpu className="w-3 h-3" /> Assigned Core</div>
                             <div className="text-[12px] font-bold text-text-main">{activeModel.name}</div>
                          </div>
                          <div className="flex flex-col items-end">
                            <div className="flex items-center gap-1 font-mono text-sm leading-none">
                                <DollarSign className="w-3 h-3 text-current" />
                                <span className="text-text-main">{activeModel.baseCost.toFixed(2)}</span>
                            </div>
                             <span className="text-text-dim text-[10px] uppercase">/turn</span>
                          </div>
                        </div>
                    ) : (
                        <div className="pt-4 border-t border-[rgba(255,255,255,0.05)] flex justify-between items-center relative z-10">
                          <div className="text-[11px] font-mono text-text-dim">
                            Click to assign AI
                          </div>
                        </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Model Selection Modal */}
          <AnimatePresence>
            {modelSelectModalFor && (
                <div className="absolute inset-0 z-50 flex items-center justify-center">
                   <div className="absolute inset-0 bg-black/80 backdrop-blur" onClick={() => setModelSelectModalFor(null)}></div>
                   <motion.div
                       initial={{ scale: 0.9, opacity: 0 }}
                       animate={{ scale: 1, opacity: 1 }}
                       exit={{ scale: 0.9, opacity: 0 }}
                       className="relative z-10 bg-[#050505] border border-white/10 rounded-xl p-6 w-full max-w-2xl text-white shadow-2xl"
                   >
                       <div className="flex items-center justify-between mb-8">
                           <div>
                               <h3 className="text-2xl font-bold mb-1">Select AI Core</h3>
                               <p className="text-text-dim text-sm font-mono">Assign a top-tier model for role: {AVAILABLE_AGENTS.find(a => a.id === modelSelectModalFor)?.role}</p>
                           </div>
                           <button onClick={() => setModelSelectModalFor(null)} className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 text-white cursor-pointer"><X className="w-4 h-4" /></button>
                       </div>
                       
                       <div className="flex gap-4 mb-6">
                           <div className="relative">
                             <select 
                                 value={modalProviderFilter}
                                 onChange={(e) => setModalProviderFilter(e.target.value)}
                                 className="bg-[#0a0a0a] border border-white/10 text-text-dim px-4 py-2 pr-10 rounded text-sm outline-none focus:border-accent-primary cursor-pointer hover:bg-white/5 transition-colors appearance-none min-w-[140px]"
                             >
                                 <option value="All">All Providers</option>
                                 {Array.from(new Set(TOP_MODELS.map(m => m.provider))).map(provider => (
                                     <option key={provider} value={provider}>{provider}</option>
                                 ))}
                             </select>
                             <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                               <ChevronRight className="w-4 h-4 rotate-90" />
                             </div>
                           </div>
                           
                           <div className="relative">
                             <select 
                                 value={modalTierFilter}
                                 onChange={(e) => setModalTierFilter(e.target.value)}
                                 className="bg-[#0a0a0a] border border-white/10 text-text-dim px-4 py-2 pr-10 rounded text-sm outline-none focus:border-accent-primary cursor-pointer hover:bg-white/5 transition-colors appearance-none min-w-[140px]"
                             >
                                 <option value="All">All Tiers</option>
                                 <option value="S">S Tier</option>
                                 <option value="A">A Tier</option>
                                 <option value="B">B Tier</option>
                             </select>
                             <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                               <ChevronRight className="w-4 h-4 rotate-90" />
                             </div>
                           </div>
                       </div>
                       
                       <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                           {TOP_MODELS.filter(model => {
                               const matchesProvider = modalProviderFilter === 'All' || model.provider === modalProviderFilter;
                               const matchesTier = modalTierFilter === 'All' || model.tier === modalTierFilter;
                               return matchesProvider && matchesTier;
                           }).length === 0 ? (
                               <div className="text-center py-8 text-text-dim border border-white/5 rounded-lg bg-white/5">
                                   No AI Cores match the selected filters.
                               </div>
                           ) : (
                               TOP_MODELS.filter(model => {
                                   const matchesProvider = modalProviderFilter === 'All' || model.provider === modalProviderFilter;
                                   const matchesTier = modalTierFilter === 'All' || model.tier === modalTierFilter;
                                   return matchesProvider && matchesTier;
                               }).map(model => (
                                   <button 
                                      key={model.id}
                                      onClick={() => {
                                          setSelectedCrew(prev => {
                                              const filtered = prev.filter(c => c.agentId !== modelSelectModalFor);
                                              return [...filtered, { agentId: modelSelectModalFor, modelId: model.id }];
                                          });
                                          setModelSelectModalFor(null);
                                      }}
                                      className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer text-left"
                                   >
                                      <div className="flex items-center gap-4">
                                          <div className="w-10 h-10 bg-black rounded flex items-center justify-center border border-white/10">
                                              <Bot className="w-5 h-5 text-accent-primary" />
                                          </div>
                                          <div>
                                              <div className="font-bold text-lg">{model.name} <span className="text-xs bg-white/10 px-2 py-0.5 rounded font-mono text-text-dim ml-2">{model.provider}</span></div>
                                              <div className="text-xs text-text-dim font-mono mt-1">Tier: {model.tier} Performance</div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <div className="font-mono text-accent-primary">${model.baseCost.toFixed(2)}</div>
                                          <div className="text-[10px] text-text-dim uppercase">per turn</div>
                                      </div>
                                   </button>
                               ))
                           )}
                       </div>
                   </motion.div>
                </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* VIEW: SWARM ACTIVE */}
      {view === 'swarm_active' && (
        <div className="flex-1 grid grid-cols-[260px_1fr_400px] gap-[1px] bg-[rgba(255,255,255,0.05)] w-full h-full">
          {/* Left Panel: Agent Registry */}
          <aside className="bg-bg-deep p-5 flex flex-col">
            <div className="text-[12px] font-[600] color-text-dim uppercase tracking-[1.5px] mb-5 text-text-dim">Agent Registry</div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {activeAgents.map((agent, idx) => (
                <div 
                  key={agent.id} 
                  className={cn(
                    "bg-[rgba(255,255,255,0.03)] border rounded-[8px] p-3 transition-all duration-300",
                    isRunning && currentTurnIndex === idx 
                      ? "border-accent-primary bg-[rgba(0,242,255,0.05)] shadow-[0_0_15px_rgba(0,242,255,0.1)]" 
                      : "border-[rgba(255,255,255,0.05)]"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[14px] font-[600] text-text-main">{agent.name}</div>
                    {isRunning && currentTurnIndex === idx && (
                      <div className="flex space-x-1">
                        <div className="w-1 h-1 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1 h-1 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1 h-1 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] text-text-dim">{agent.role}</div>
                </div>
              ))}
            </div>
            
            <div 
              onClick={() => setView('roster_selection')}
              className="mt-auto p-3 border border-dashed border-[rgba(255,255,255,0.1)] text-center text-[12px] color-text-dim cursor-pointer hover:border-accent-primary hover:text-accent-primary transition-colors text-text-dim"
            >
              + Modify Deployment
            </div>
          </aside>

          {/* Center Panel: Canvas/Chat Area */}
          <section className="bg-[radial-gradient(circle_at_center,rgba(112,0,255,0.05)_0%,transparent_70%)] bg-bg-deep relative flex flex-col">
            
            {/* Swarm Controls */}
            <div className="absolute top-4 right-4 z-20 flex gap-2">
               {isTaskComplete && (
                  <div className="flex items-center gap-2 text-accent-primary text-[11px] font-mono bg-[rgba(0,242,255,0.1)] px-3 py-1.5 rounded-[4px] border border-[rgba(0,242,255,0.2)] uppercase tracking-[1px]">
                    <CheckCircle2 className="w-3 h-3" />
                    Task Complete
                  </div>
                )}
                {isRunning ? (
                  <button
                    onClick={stopSwarm}
                    className="bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-text-main border border-[rgba(255,255,255,0.1)] rounded-[4px] px-3 py-1.5 flex items-center gap-2 transition-colors text-[11px] uppercase tracking-[1px]"
                  >
                    <Square className="w-3 h-3" /> Halt
                  </button>
                ) : (
                  <button
                    onClick={startSwarm}
                    className="bg-[rgba(0,242,255,0.1)] hover:bg-[rgba(0,242,255,0.2)] text-accent-primary border border-[rgba(0,242,255,0.3)] rounded-[4px] px-3 py-1.5 flex items-center gap-2 transition-colors text-[11px] uppercase tracking-[1px] shadow-[0_0_10px_rgba(0,242,255,0.1)]"
                  >
                    <Play className="w-3 h-3" /> {messages.length > 0 ? 'Resume' : 'Start'}
                  </button>
                )}
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth z-10">
              
              {messages.map((msg) => {
                const agent = activeAgents.find(a => a.id === msg.agentId);
                
                return (
                  <div key={msg.id} className="flex flex-col max-w-3xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-3 mb-2 pl-2">
                      <div className="w-6 h-6 bg-accent-secondary rounded-[4px] flex items-center justify-center text-[10px] font-bold text-white">
                        {msg.agentName.charAt(0)}
                      </div>
                      <div className="text-[10px] text-text-dim uppercase tracking-[1px]">
                        {msg.agentName}
                      </div>
                      <div className="text-[10px] text-accent-primary font-mono ml-auto">
                        [{new Date(msg.timestamp).toLocaleTimeString()}]
                      </div>
                    </div>
                    <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-[8px] p-5 text-[14px] leading-relaxed text-text-main shadow-lg">
                      <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-[rgba(0,0,0,0.5)] prose-pre:border prose-pre:border-[rgba(255,255,255,0.05)] prose-headings:text-white prose-a:text-accent-primary">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} className="h-24" />
            </div>

            {/* Current Objective Overlay */}
            <div className="absolute bottom-6 w-[80%] left-[10%] bg-[rgba(0,0,0,0.6)] p-[15px] rounded-[12px] border border-[rgba(255,255,255,0.1)] backdrop-blur-[10px] z-20">
              <div className="text-[11px] uppercase text-accent-primary mb-1 tracking-[1px]">Current Objective</div>
              <div className="text-[14px] text-white truncate">{task}</div>
            </div>
          </section>

          {/* Right Panel: Shared Scratchpad */}
          <aside className="bg-[#050505] p-0 flex flex-col overflow-hidden relative border-l border-white/5">
            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-accent-primary to-accent-secondary blur-[2px]" />
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <div className="text-[12px] font-[600] text-text-main uppercase tracking-[1.5px] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-accent-primary" />
                    Shared Canvas
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.03)_0%,transparent_100%)]">
                {scratchpad ? (
                    <div className="markdown-body text-[13px] leading-relaxed text-slate-300 pointer-events-auto">
                        <ReactMarkdown>{scratchpad}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-text-dim text-center pb-20">
                        <FileCode2 className="w-16 h-16 opacity-10 mb-4" />
                        <p className="text-xs font-mono max-w-[200px] opacity-50">Agents will sync structural artifacts and code to this shared canvas.</p>
                    </div>
                )}
            </div>
            
            <div className="p-4 border-t border-white/5 bg-black/40">
                <div className="flex items-center justify-between text-xs font-mono text-text-dim">
                    <span>Artifact Sync</span>
                    <span className="text-accent-primary flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-pulse" /> Live</span>
                </div>
            </div>
          </aside>
        </div>
      )}
      </main>

      {/* Delete Room Confirmation Modal */}
      <AnimatePresence>
        {roomToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.8)] backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-bg-panel border border-red-500/30 p-8 rounded-xl max-w-md w-full shadow-[0_0_40px_rgba(239,68,68,0.15)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-rose-700 blur-sm"></div>
              
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6 text-red-500">
                <Trash2 className="w-8 h-8" />
              </div>
              
              <h2 className="text-2xl font-bold text-white text-center mb-4">Terminate Cloudroom</h2>
              <p className="text-text-dim text-sm text-center mb-8">
                Are you absolutely sure you want to terminate this room? This action will disconnect all external agents, clear all messages, and <strong className="text-white font-mono">permanently delete the namespace</strong>.
              </p>
              
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setRoomToDelete(null)}
                  disabled={isDeletingRoom}
                  className="flex-1 bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.1)] text-text-main py-3 rounded-lg font-bold uppercase tracking-wider text-xs transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDeleteRoom}
                  disabled={isDeletingRoom}
                  className="flex-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 py-3 rounded-lg font-bold uppercase tracking-wider text-xs transition-colors shadow-[0_0_15px_rgba(239,68,68,0.1)] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeletingRoom ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  {isDeletingRoom ? 'Terminating...' : 'Terminate'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Start Modal */}
      <AnimatePresence>
        {isQuickStartOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsQuickStartOpen(false)}></div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-5xl h-[80vh] bg-[#030303] text-white relative overflow-hidden rounded-3xl border border-accent-primary/30 shadow-[0_0_50px_rgba(0,242,255,0.15)] flex flex-col"
            >
              <button 
                onClick={() => setIsQuickStartOpen(false)}
                className="absolute top-6 right-6 z-50 w-10 h-10 bg-black/50 border border-white/10 rounded-full flex items-center justify-center text-text-dim hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
                
                <div className="flex flex-col gap-6 items-center">
                  <div className="flex gap-6">
                    <button 
                      onClick={() => {
                        setIsQuickStartOpen(false);
                        setView('task_input');
                      }}
                      className="bg-accent-primary text-black font-bold uppercase tracking-widest px-10 py-4 skew-x-[-15deg] hover:bg-white transition-colors cursor-pointer shadow-[0_0_20px_rgba(0,242,255,0.6)]"
                    >
                      <span className="block skew-x-[15deg]">Initialize Swarm</span>
                    </button>
                    <button 
                      onClick={() => {
                        setIsQuickStartOpen(false);
                        setView('cloudroom');
                      }}
                      className="bg-transparent border border-accent-secondary text-accent-secondary font-bold uppercase tracking-widest px-10 py-4 skew-x-[-15deg] hover:bg-accent-secondary/20 transition-colors cursor-pointer"
                    >
                      <span className="block skew-x-[15deg]">Nexus Cloudrooms</span>
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setIsQuickStartOpen(false);
                      setView('home');
                    }}
                    className="bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 font-bold uppercase tracking-widest px-12 py-3 skew-x-[-15deg] transition-all cursor-pointer flex items-center gap-3"
                  >
                    <span className="flex items-center gap-2 skew-x-[15deg]">
                      <Cpu className="w-4 h-4" /> Mission Control
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="h-[50px] bg-[rgba(0,0,0,0.5)] border-t border-[rgba(255,255,255,0.05)] flex items-center px-6 text-[12px] text-text-dim shrink-0">
        <div className="w-2 h-2 bg-[#10b981] rounded-full inline-block mr-2 shadow-[0_0_8px_#10b981] animate-pulse"></div>
        <div className="mr-10">Network Integrity: 99.9%</div>
        <div className="mr-10">Nodes Connected: {view === 'swarm_active' ? activeAgents.length : 0}</div>
        <div className="ml-auto text-accent-primary">Latency: {Math.floor(Math.random() * 20 + 10)}ms</div>
      </footer>

    </div>
  );
}

