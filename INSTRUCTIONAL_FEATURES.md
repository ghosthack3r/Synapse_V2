# Instructional: Integrating System Manifest (FEATURES.md)

This guide explains how to add a "System Manifest" or "Feature Tracker" view to your project, similar to the one implemented in Synapse // Node. This allows you to maintain a living record of project progress directly within the application UI.

## Step 1: Create the Manifest File
Create a `FEATURES.md` file in the root of your project or in the `public/` directory.

```markdown
# My App Feature Tracker

## 🟢 Implemented Features
- [x] Feature A
- [x] Feature B

## 🟡 Roadmap
- [ ] Feature C
- [ ] Feature D
```

## Step 2: Create the Features Component
Create a reusable React component to fetch and render the markdown.

**File:** `src/components/Features.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion'; // or 'motion/react'
import { ArrowLeft, ListChecks } from 'lucide-react';

export default function Features({ onExit }) {
  const [content, setContent] = useState('');

  useEffect(() => {
    fetch('/FEATURES.md')
      .then(res => res.text())
      .then(text => setContent(text))
      .catch(() => setContent('# Error\nCould not load manifest.'));
  }, []);

  return (
    <div className="flex flex-col h-full bg-black text-white">
      <header className="h-16 border-b border-white/10 flex items-center px-6">
        <button onClick={onExit}><ArrowLeft /></button>
        <h1 className="ml-4 font-bold uppercase">System Manifest</h1>
      </header>
      <main className="flex-1 overflow-y-auto p-12">
        <ReactMarkdown className="prose prose-invert">{content}</ReactMarkdown>
      </main>
    </div>
  );
}
```

## Step 3: Update Main Application State
Add a state or route to toggle the Features view.

**File:** `src/App.tsx`

```tsx
type View = 'home' | 'features';

function App() {
  const [view, setView] = useState<View>('home');

  return (
    <div className="app">
      {view === 'home' && (
        <button onClick={() => setView('features')}>View Manifest</button>
      )}
      {view === 'features' && (
        <Features onExit={() => setView('home')} />
      )}
    </div>
  );
}
```

## Best Practices
1. **Live Sync:** Always fetch the file in `useEffect` so that updating the file on disk instantly updates the UI in the next reload.
2. **Fallback:** provide a hardcoded string fallback in the component in case the user deletes the file.
3. **Aesthetic Consistency:** Match the typography and borders of the manifest view to your project's primary design language.
4. **Task Extraction:** (Optional) You can use Regex to pull the percentage of completed checkboxes to show a progress bar on the dashboard.
