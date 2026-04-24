# Synapse // Node Feature Tracker

This document serves as a living record of the application's capabilities, architecture, and roadmap. It ensures context is maintained across updates and provides a clear outline of what has been built and what is planned next.

## 🟢 Implemented Features

### Core Interface & Aesthetic (v1 Cyber Bento)
- [x] **Cyberpunk / Matrix Aesthetic:** Deep blacks (`#030303`), neon accents (Cyan, Purple, Emerald), glassmorphism components, and monospace typography.
- [x] **Bento Grid Layouts:** Clean, modular card-based interfaces for the Mission Control dashboard.
- [x] **Interactive Modals:** Framer Motion animated overlays for Quickstart and Node Selection.

### Swarm Orchestration Engine
- [x] **Multi-Agent Sequential Pipeline:** Orchestrates an intelligent loop where multiple AI agents pass task context and history back and forth automatically until the objective is marked `TASK_COMPLETE`.
- [x] **Agent Roster & Registry:** A hardcoded registry of specialized agents showcasing unique skillsets (UI/UX, Backend, QA, Data, DevOps, Strategy).
- [x] **Dynamic Node Subbing (Modal):** Users can click an agent slot and swap in top-tier models (Gemini, GPT-4o, Claude 3.5, Mistral, Llama).
- [x] **Provider & Tier Filtering:** The selection modal allows sorting AIs by their provider (OpenAI, Anthropic, Google) and their Performance Tier (S, A, B).
- [x] **File Context Uploads:** A drag/drop or click-to-upload tool on the task init screen that ingests raw formats (`.txt`, `.md`, `.json`, `.csv`, `.tsx`) directly into the prompt context via `FileReader`.

### Multi-Provider API Integration
- [x] **Native Gemini Fallback:** Base functionality powered by the default AI Studio Gemini API key.
- [x] **Advanced Config Portal:** A terminal-themed settings page to manage external API Keys securely.
- [x] **Local Key Storage:** API keys are encrypted/saved directly to the browser's `localStorage` to never leak to unauthenticated remote servers.
- [x] **OpenAI Integration:** Fully wired `gpt-4o` capabilities via the official `openai` SDK.
- [x] **Anthropic Integration:** Fully wired `claude-3-5-sonnet` capabilities via the official `@anthropic-ai/sdk`.

### Shared Canvas & Collaboration
- [x] **The "Scratchpad":** A dedicated 3rd column in the active swarm view.
- [x] **Artifact Extraction:** Agent responses are regex-parsed for `<scratchpad>...</scratchpad>` tags. If found, the structural artifact is stripped from the chat log and pushed to the live Markdown canvas for real-time collaborative development.

### Nexus Cloudrooms (Multiplayer)
- [x] **Firebase Integration:** Secure Cloud Firestore backend and Google Auth.
- [x] **Persistent Sessions:** Users can spin up "Cloudrooms" that persist state.
- [x] **Room Key Generation:** Generates UUIDs to share access dynamically.
- [x] **Live Agent Sync:** If a swarm task is running while residing in a Firebase Cloudroom, the agents' outputs are immediately pushed to the Firestore DB as system messages, appearing live for everyone logged into the room.
- [x] **Room Termination:** Hard-delete functionality with confirmation modals to drop the namespace.

---

## 🟡 Planned / Yet To Be Implemented

### Agent Upgrades
- [ ] **Agent Tool API (Function Calling):** Give specific agents access to real world tools (e.g., allow the Data Hound to use a "web search" tool or OpsMaster to run terminal formatting).
- [ ] **Parallel Execution:** Instead of purely sequential turns, allow the "Architect" to spawn 3 independent sub-tasks executed in parallel by other agents before merging.
- [ ] **Custom Agent Creator:** Let users define a custom name, prompt, and color in the UI and save their own agents to the roster.

### Execution & Architecture Improvements
- [ ] **Live Code Renderer:** Evolve the Markdown Scratchpad into a functioning iframe/sandbox that auto-compiles the React/HTML code the agents write so you can see it live (like the existing DevLab but automated).
- [ ] **Vector Database & RAG (Memory):** Implement generic document embeddings so projects can maintain thousands of pages of long-term memory across sessions.
- [ ] **Project Branching:** Allow users to "fork" an active conversation or swarm execution at a specific turn.

### UI / UX Enhancements
- [ ] **Cost Tracking Dashboard:** An analytics view showing total token spend per project and per model.
- [ ] **Mobile Responsiveness Pass:** Ensure the complex 3-column swarm active layout gracefully collapses into accordion views or tab-views on mobile displays.
- [ ] **Export to Repo:** One-click output to bundle the shared canvas/scratchpad into a downloadable `.zip` or push it directly to a GitHub repository.
