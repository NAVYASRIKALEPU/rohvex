# 🧠 NeuroFlow - Futuristic AI-Powered Study Workspace

NeuroFlow is an immersive, desktop-grade AI learning workspace that empowers students to learn faster and study smarter. Featuring a high-fidelity glassmorphic dark theme, glowing neon accents, and responsive microinteractions, it integrates conversational tutoring, automated study tools, flashcards, quizzes, roadmaps, and pomodoro timers into one sleek, locally run application.

---

## 🌌 Core Features

### 1. Conversational AI Tutor
- Implements real-time dialogues powered by **Google Generative AI (Gemini API)**.
- Full Markdown support (syntax highlighting, academic tables, checklists, bold markers).
- Clipboard copy utilities, auto-scrolling, and speech synthesis typing animations.

### 2. Manual Study Tools System (Agentic Interception)
An automated parser analyzes user intents during chat dialogues. If a study request is identified, it executes localized services, injecting beautiful interactive widgets directly inside the conversation:
- 📝 **Summarizer (`summarizeText`)**: Extracts complex articles or notes into clean, bulleted summaries.
- 🗂️ **Flashcard Generator (`generateFlashcards`)**: Creates CSS 3D swipeable, flippable memory card decks.
- ✏️ **Quiz Creator (`createQuiz`)**: Generates interactive multiple-choice quizzes with real-time grading and conceptual explanations.
- 🧭 **Study Roadmap (`generateRoadmap`)**: Drafts progressive learning paths with milestone descriptors and resources.
- 🔍 **Facts Lookup (`knowledgeLookup`)**: Grabs verified grounding facts on complex academic terms.

### 3. Productivity Deck
- 🔥 **Daily Streak Tracker**: Monitors consecutive study days in browser storage, celebrating new day loads with confetti cascades.
- ⏱️ **Focus Chrono (Pomodoro)**: Visual glowing ring timer that plays synth chimes (Web Audio API) on completion. Features focus intervals and custom durations.
- 📁 **Study Notes Library**: Saved workspace notes, with tags, full search support, editing portals, and markdown download buttons.

---

## 🚀 Tech Stack

- **Framework**: React + TypeScript + Vite
- **Styling**: TailwindCSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Text Parsing**: React Markdown + Remark GFM
- **Sound Alerts**: Web Audio API Sound Synthesizer
- **AI Core**: `@google/generative-ai` (Gemini 1.5 Flash SDK)

---

## 🛠️ Setup & Local Boot

### 1. Clone & Access Project
Place files inside the workspace and navigate inside:
```bash
cd rohvex
```

### 2. Configure Environment Keys
Create a `.env` file in the root directory (already pre-populated for this run!) or copy the example layout:
```bash
cp .env.example .env
```
Inside `.env`, verify your key:
```env
VITE_GEMINI_API_KEY=AIzaSyCtVPP0OuvWPWf7X6v6shH9skoy5uoPaw0
```

### 3. Install Dependencies
Run npm installer:
```bash
npm install
```

### 4. Boot Development Workspace
Start the Vite local development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser!

---

## ⌨️ Global Workspace Shortcuts

| Combination | Action |
| --- | --- |
| `Alt + P` | Toggle / Start Pomodoro timer |
| `Alt + N` | Add a new blank study note sheet |
| `Ctrl + /` | Move keyboard focus to AI prompt input box |
| `Alt + C` | Clear AI Chat feed conversation logs |
| `Ctrl + Enter` | Submit current prompt to AI |
| `Alt + H` | Toggle keyboard shortcuts overlay |

---

## 🏗️ Architecture & Directories

```
src/
├── assets/          # Media resources
├── components/      # UI components
│   ├── chat/        # MessageBubble, QuickActions, TutorChat
│   ├── dashboard/   # PomodoroWidget, StreakTracker
│   ├── tools/       # QuizWidget, FlashcardDeck, RoadmapFlow
│   └── ui/          # ThemeSwitcher
├── layouts/         # App Sidebar frame
├── services/        # GeminiService API integration
├── tools/           # Gemini sub-prompts logic (Quiz, Flashcards, Roadmaps)
├── hooks/           # useLocalStorage, useVoiceInput, useKeyboardShortcuts
├── pages/           # Control Deck, Chat, and Library notes pages
├── utils/           # Helper scripts (confetti reward system, formats)
└── types/           # TypeScript interfaces (Message, Note, Quiz)
```
