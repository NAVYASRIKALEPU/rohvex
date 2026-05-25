import { Terminal, Sparkles, AlertCircle } from 'lucide-react';
import TutorChat from '../components/chat/TutorChat';
import { Message, Note } from '../types';

interface AIWorkspaceProps {
  messages: Message[];
  onAppendMessage: (msg: Message) => void;
  onClearHistory: () => void;
  onSaveNote: (note: Note) => void;
  onTriggerPomodoro: () => void;
  onStudyMilestoneTriggered: (prompt: string) => void;
}

export default function AIWorkspace({
  messages,
  onAppendMessage,
  onClearHistory,
  onSaveNote,
  onTriggerPomodoro,
  onStudyMilestoneTriggered,
}: AIWorkspaceProps) {
  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-5">
      {/* Primary chat workspace container */}
      <div className="flex-1 bg-slate-950/65 border border-slate-900 rounded-2xl p-4 shadow-glass flex flex-col h-[calc(100vh-80px)] overflow-hidden">
        <TutorChat
          messages={messages}
          onAppendMessage={onAppendMessage}
          onClearHistory={onClearHistory}
          onSaveNote={onSaveNote}
          onTriggerPomodoro={onTriggerPomodoro}
          onStudyMilestoneTriggered={onStudyMilestoneTriggered}
        />
      </div>

      {/* Auxiliary interactive Sidebar: Study Tip & guide details */}
      <div className="hidden lg:flex flex-col w-72 shrink-0 gap-5 select-none max-h-[calc(100vh-80px)] overflow-y-auto pr-1 scrollbar-none">
        {/* Tutor guide tips */}
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-5 shadow-glass relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-violet-500/5 rounded-full blur-xl" />
          
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Workspace Guide
          </h3>

          <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed">
            <p>
              NeuroFlow intercepts commands using an **Agentic Interception Parser**. When you specify study operations, localized interactive widgets are spawned automatically!
            </p>

            <div className="space-y-2 border-t border-slate-900/60 pt-3">
              <strong className="text-slate-300 font-bold block mb-1">Interactive Command Set:</strong>
              <ul className="space-y-2 pl-1">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                  <span>Ask <em className="text-slate-300">"Create a quiz on photosynthesis"</em> for dynamic MCQs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                  <span>Ask <em className="text-slate-300">"Generate flashcards for calculus"</em> for CS cards.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-1.5 shrink-0" />
                  <span>Ask <em className="text-slate-300">"Make a roadmap for learning Python"</em> for study paths.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Focus Timer mini-prompt widget */}
        <div className="bg-gradient-to-tr from-cyan-900/10 to-violet-900/10 border border-slate-800/80 rounded-2xl p-5 shadow-glass flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl group-hover:scale-110 transition-transform duration-300" />
          
          <div className="z-10">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">
              PRO TIP
            </span>
            <h4 className="text-xs font-bold text-slate-200 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" /> Focus Sessions
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Activate focus chronometers directly by writing <strong>"Start Pomodoro"</strong> in the chat prompt or pressing <strong>Alt+P</strong> globally.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-[9px] text-slate-500 font-bold bg-slate-950/60 border border-slate-900 px-2 py-1.5 rounded-lg z-10 w-fit">
            <AlertCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Streaks increase active timer points!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
