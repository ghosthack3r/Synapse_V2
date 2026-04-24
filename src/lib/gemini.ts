import { GoogleGenAI, Type } from '@google/genai';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

// Initialize the Gemini API client
// The API key is injected by the AI Studio environment
const baseGeminiAi = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AgentMessage {
  id: string;
  agentId: string;
  agentName: string;
  text: string;
  timestamp: number;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  systemInstruction: string;
  color: string;
  costPerUse: number;
  model: string;
  skills: Record<string, number>;
  skillDescriptions?: Record<string, string>;
}

export async function analyzeTaskForCrew(task: string, availableAgents: Agent[]): Promise<string[]> {
  const prompt = `
You are an expert project manager and team assembler (like planning a heist).
Analyze the following task and select the best team of agents from the available roster to complete it.
Return a JSON array of agent IDs. Select between 2 and 4 agents that complement each other for this specific task.

TASK:
${task}

AVAILABLE AGENTS:
${JSON.stringify(availableAgents.map(a => ({ 
  id: a.id, 
  name: a.name, 
  role: a.role, 
  description: a.description,
  skills: a.skills 
})), null, 2)}
`;

  try {
    const response = await baseGeminiAi.models.generateContent({
      model: 'gemini-3.1-flash-preview', // Fast model for analysis
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
          },
        },
      },
    });

    const result = JSON.parse(response.text || '[]');
    return Array.isArray(result) ? result : [];
  } catch (error) {
    console.error('Error analyzing task for crew:', error);
    return [];
  }
}

export async function generateAgentResponse(
  agent: Agent,
  task: string,
  history: AgentMessage[],
  apiKeys: Record<string, string> = {}
): Promise<string> {
  // Format the history for the agent to read
  const historyText = history
    .map((msg) => `[${msg.agentName}]: ${msg.text}`)
    .join('\n\n');

  const systemInstructionText = `${agent.systemInstruction}

You are participating in a collaborative task with other AI agents.
Your Name: ${agent.name}
Your Role: ${agent.role}

If the task requires outputting code, structural diagrams, or markdown content, you can optionally wrap it in <scratchpad>...</scratchpad> to write to the shared team canvas.

If the task is fully complete and no further action is needed from anyone, end your response with "TASK_COMPLETE".`;

  const prompt = `
--- OVERALL TASK ---
${task}

--- CONVERSATION HISTORY ---
${historyText || '(No messages yet. You are the first to speak.)'}

--- INSTRUCTIONS ---
Based on your specific role and the conversation history, provide your next contribution to the task.
Do not output your own name in brackets, just provide your response.
`;

  try {
    const requestedModel = agent.model || 'gemini-3.1-pro-preview';
    
    // --- OPENAI INTEGRATION ---
    if (requestedModel.startsWith('gpt')) {
      if (!apiKeys.openai) {
         throw new Error("OpenAI API key is missing. Please add it in Advanced Config.");
      }
      const openai = new OpenAI({ apiKey: apiKeys.openai, dangerouslyAllowBrowser: true });
      const completion = await openai.chat.completions.create({
        model: requestedModel,
        messages: [
          { role: 'system', content: systemInstructionText },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
      });
      return completion.choices[0].message.content || '';
    }
    
    // --- ANTHROPIC INTEGRATION ---
    if (requestedModel.startsWith('claude')) {
      if (!apiKeys.anthropic) {
         throw new Error("Anthropic API key is missing. Please add it in Advanced Config.");
      }
      const anthropic = new Anthropic({ apiKey: apiKeys.anthropic, dangerouslyAllowBrowser: true, defaultHeaders: { 'anthropic-dangerous-direct-browser-access': 'true' } });
      const msg = await anthropic.messages.create({
        model: requestedModel.replace('claude-3-5', 'claude-3-5'), // e.g. claude-3-5-sonnet-20241022
        max_tokens: 4096,
        system: systemInstructionText,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7
      });
      return ('text' in msg.content[0]) ? msg.content[0].text : '';
    }

    // --- FALLBACK METAS/MISTRALS (Needs API, but we'll fallback to Gemini if no specific provider handling exists yet, or use Groq)
    let aiToUse = baseGeminiAi;
    let safeModel = requestedModel;
    
    if (requestedModel.startsWith('gemini')) {
       safeModel = requestedModel.replace('gemini-3.1-pro', 'gemini-3.1-pro-preview').replace('gemini-3.1-flash', 'gemini-3.1-flash-preview');
       if (apiKeys.google) {
          aiToUse = new GoogleGenAI({ apiKey: apiKeys.google });
       }
    } else {
       // Since Mistral/Llama weren't explicitly wired to api keys, fallback to Gemini API internally as simulation, OR we can just throw. Let's fallback to Gemini for now to avoid crashing if they click them.
       safeModel = 'gemini-3.1-pro-preview';
    }
    
    const response = await aiToUse.models.generateContent({
      model: safeModel,
      contents: prompt,
      config: {
        systemInstruction: systemInstructionText,
        temperature: 0.7,
      },
    });

    return response.text || '';
  } catch (error) {
    console.error('Error generating agent response:', error);
    throw error;
  }
}
