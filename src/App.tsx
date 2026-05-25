import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard, CheckSquare } from 'lucide-react';
import Sidebar from './layouts/Sidebar';
import DashboardPage from './pages/DashboardPage';
import AIWorkspace from './pages/AIWorkspace';
import NotesPage from './pages/NotesPage';
import { Message, Note, ThemeType, StudyHistory } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { generateId, celebrateCompletion } from './utils/helpers';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

// Initialize the notes library with interactive guide cards
const INITIAL_NOTES: Note[] = [
  {
    id: 'n1',
    title: '🧠 NeuroFlow Quickstart',
    content: `# Welcome to NeuroFlow Workspace

This is your futuristic AI-powered interactive learning environment!

### 💡 Core Workspace Features:
1. **Interactive AI Tutor**: Chat with Gemini 1.5/2.0 Flash in real-time.
2. **Smart Interceptors**: Ask the AI to build quizzes, timelines, or flashcards.
3. **Control Deck Dashboard**: Monitor study streak, timer focus intervals, and logs.
4. **Markdown Export**: Export these notes as standalone markdown files (.md) anytime!

*Shortcut Tip: Press **Alt+P** anywhere to toggle/start the focus timer.*`,
    tags: ['Guide', 'Quickstart'],
    updatedAt: new Date().toISOString(),
    isAiGenerated: true,
  },
  {
    id: 'n2',
    title: '🧬 Biology: DNA Structure',
    content: `# DNA Structure & Replication Notes

DNA (Deoxyribonucleic acid) is the molecule that carries genetic instructions.

### 🔑 Key Structural Insights:
- **Double Helix**: Described by Watson & Crick as a spiral staircase.
- **Nucleotides**: Built from a phosphate group, deoxyribose sugar, and nitrogenous base.
- **Base Pairs**: Adenine pairs with Thymine (A-T), and Cytosine pairs with Guanine (C-G).
- **Hydrogen Bonds**: A-T binds with 2 bonds; C-G binds with 3 bonds (stronger).

### ⚡ Study Question:
What is the function of Helicase during transcription?
*Answer: Unwinds the double helix.*`,
    tags: ['Biology', 'Science'],
    updatedAt: new Date().toISOString(),
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useLocalStorage<'dashboard' | 'chat' | 'notes'>('neuroflow_tab', 'dashboard');
  const [currentTheme, setCurrentTheme] = useLocalStorage<ThemeType>('neuroflow_theme', 'cyan');
  
  // Persistent data storage
  const [notes, setNotes] = useLocalStorage<Note[]>('neuroflow_notes', INITIAL_NOTES);
  const [messages, setMessages] = useLocalStorage<Message[]>('neuroflow_messages', []);
  const [studyHistory, setStudyHistory] = useLocalStorage<StudyHistory[]>('neuroflow_history', []);
  const [streak] = useLocalStorage<number>('neuroflow_streak', 1);

  const [showHelp, setShowHelp] = useState(false);

  // Timer complete triggers
  const handleTimerComplete = (sessionType: string) => {
    const isFocus = sessionType === 'focus';
    const activityName = isFocus ? 'Focus Session Completed' : 'Study Break Completed';
    const detailText = isFocus ? 'Completed a 25-minute study block' : 'Finished rest period';

    const newHistory: StudyHistory = {
      id: generateId(),
      type: 'pomodoro',
      title: activityName,
      timestamp: new Date().toISOString(),
      detail: detailText,
    };

    setStudyHistory([newHistory, ...studyHistory]);

    // Append AI Tutor message congratulating the student
    const congratMessage: Message = {
      id: generateId(),
      role: 'model',
      content: isFocus
        ? `🚨 **Focus Block Completed!** Outstanding job focus studying. You completed your Chrono session. I highly recommend taking a **5-minute study break** now to maximize retention. ☕`
        : `⚡ **Break Period Concluded.** Welcome back! Ready to kickstart your next focus block? Let me know what topic we are mastering next.`,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, congratMessage]);
    celebrateCompletion();
  };

  const handleAppendMessage = (msg: Message) => {
    setMessages((prev) => [...prev, msg]);

    // Track activity in history logs if tool resolved
    if (msg.toolResult && msg.toolResult.success) {
      const toolName = msg.toolResult.name;
      const actTitle =
        toolName === 'createQuiz'
          ? 'Generated Study Quiz'
          : toolName === 'generateFlashcards'
          ? 'Created Flashcards Deck'
          : toolName === 'generateRoadmap'
          ? 'Mapped Learning Timeline'
          : 'Executed AI Study Tool';

      const actDetail =
        toolName === 'createQuiz'
          ? 'Completed dynamic MCQs'
          : toolName === 'generateFlashcards'
          ? 'Reviewed memory items'
          : 'Interception tool succeeded';

      const newHistory: StudyHistory = {
        id: generateId(),
        type: toolName === 'createQuiz' ? 'quiz' : toolName === 'generateFlashcards' ? 'flashcards' : 'roadmap',
        title: actTitle,
        timestamp: new Date().toISOString(),
        detail: actDetail,
      };

      setStudyHistory((prev) => [newHistory, ...prev]);
    }
  };

  const handleSaveNote = (note: Note) => {
    const exists = notes.some((n) => n.id === note.id);
    if (exists) {
      setNotes(notes.map((n) => (n.id === note.id ? note : n)));
    } else {
      setNotes([note, ...notes]);
    }

    // Append activity log
    const noteLog: StudyHistory = {
      id: generateId(),
      type: 'note',
      title: 'Study Note Updated',
      timestamp: new Date().toISOString(),
      detail: `Modified content: "${note.title}"`,
    };
    setStudyHistory((prev) => [noteLog, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const handleClearHistory = () => {
    setMessages([]);
  };

  // Pre-fills a prompt launcher inside the chat session
  const handleTriggerAction = (promptPrefix: string) => {
    setActiveTab('chat');
    // Pre-fill prompt box
    setTimeout(() => {
      const inputEl = document.getElementById('chat-prompt-box') as HTMLTextAreaElement;
      if (inputEl) {
        inputEl.value = promptPrefix;
        inputEl.focus();
      }
    }, 150);
  };

  // pre-fills study roadmap sub-topic milestone directly inside prompt triggers
  const handleStudyMilestone = (prompt: string) => {
    setActiveTab('chat');
    setTimeout(() => {
      const inputEl = document.getElementById('chat-prompt-box') as HTMLTextAreaElement;
      if (inputEl) {
        inputEl.value = prompt;
        inputEl.focus();
      }
    }, 150);
  };

  // Keyboard Binds
  useKeyboardShortcuts({
    'alt+h': () => setShowHelp((prev) => !prev),
    'alt+p': () => {
      // Simulate Pomodoro trigger (start/pause button click in timer widget)
      const playBtn = document.querySelector('button[title="Start"]') as HTMLButtonElement;
      const pauseBtn = document.querySelector('button[title="Pause"]') as HTMLButtonElement;
      if (playBtn) playBtn.click();
      else if (pauseBtn) pauseBtn.click();
    },
    'alt+n': () => {
      setActiveTab('notes');
      setTimeout(() => {
        const plusBtn = document.querySelector('button[className*="bg-cyan-500"]') as HTMLButtonElement;
        if (plusBtn) plusBtn.click();
      }, 150);
    },
    'alt+c': () => {
      handleClearHistory();
    },
  });

  // Dynamic border glow matching selected theme
  const themeGlowClass =
    currentTheme === 'cyan'
      ? 'border-cyan-500/20 shadow-neon-cyan'
      : currentTheme === 'violet'
      ? 'border-violet-500/20 shadow-neon-purple'
      : 'border-emerald-500/20 shadow-neon-emerald';

  return (
    <div className={`flex w-screen h-screen overflow-hidden bg-[#080a13] font-sans selection:bg-cyan-500/35 selection:text-cyan-200 theme-${currentTheme}`}>
      {/* App Sidebar NAVIGATION */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        streak={streak}
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        onOpenHelp={() => setShowHelp(true)}
      />

      {/* Main workspace Viewport */}
      <main className="flex-1 p-5 h-screen overflow-hidden flex flex-col justify-center">
        <div className={`w-full max-w-6xl mx-auto h-full flex flex-col justify-center`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full flex flex-col justify-center"
            >
              {activeTab === 'dashboard' && (
                <DashboardPage
                  notes={notes}
                  streak={streak}
                  studyHistory={studyHistory}
                  onTriggerAction={handleTriggerAction}
                  onTimerComplete={handleTimerComplete}
                />
              )}

              {activeTab === 'chat' && (
                <AIWorkspace
                  messages={messages}
                  onAppendMessage={handleAppendMessage}
                  onClearHistory={handleClearHistory}
                  onSaveNote={handleSaveNote}
                  onTriggerPomodoro={() => handleTimerComplete('focus')}
                  onStudyMilestoneTriggered={handleStudyMilestone}
                />
              )}

              {activeTab === 'notes' && (
                <NotesPage
                  notes={notes}
                  onSaveNote={handleSaveNote}
                  onDeleteNote={handleDeleteNote}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Keyboard Shortcuts Modal overlay */}
      <AnimatePresence>
        {showHelp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className={`bg-slate-900 border ${themeGlowClass} w-full max-w-md rounded-2xl p-5 shadow-2xl relative select-none`}
            >
              <div className="flex justify-between items-center mb-4.5 pb-2.5 border-b border-slate-800">
                <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                  <Keyboard className="w-4.5 h-4.5" />
                  <span className="text-xs uppercase font-bold tracking-wider">Keyboard Hotkeys</span>
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  className="p-1 rounded-lg bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Toggle Pomodoro Timer</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Alt + P
                  </kbd>
                </div>

                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Create New Study Note</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Alt + N
                  </kbd>
                </div>

                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Focus Chat prompt box</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Ctrl + /
                  </kbd>
                </div>

                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Clear Conversation History</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Alt + C
                  </kbd>
                </div>

                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Submit Chat prompt</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Ctrl + Enter
                  </kbd>
                </div>

                <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-slate-950/40 border border-slate-900">
                  <span className="text-slate-400 font-medium">Toggle Binds Helper</span>
                  <kbd className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded font-mono text-[10px] text-cyan-400">
                    Alt + H
                  </kbd>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 text-[10px] text-slate-500 flex items-center gap-1.5 justify-center">
                <CheckSquare className="w-4 h-4 text-cyan-400" /> Use shortcuts to boost study efficiency!
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
