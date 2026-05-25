import { BookOpen, Sparkles, Terminal } from 'lucide-react';
import NotesPanel from '../components/notes/NotesPanel';
import { Note } from '../types';

interface NotesPageProps {
  notes: Note[];
  onSaveNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesPage({ notes, onSaveNote, onDeleteNote }: NotesPageProps) {
  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-5">
      {/* Central Notes workspace panels */}
      <div className="flex-1 bg-slate-950/65 border border-slate-900 rounded-2xl p-5 shadow-glass flex flex-col h-[calc(100vh-80px)] overflow-hidden">
        {/* Header summary */}
        <div className="flex justify-between items-center pb-4.5 border-b border-slate-900 mb-4 select-none">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">STUDY SHEETS</span>
              <h3 className="text-base font-extrabold text-slate-100">Study Notes Library</h3>
            </div>
          </div>
          <span className="text-xs bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl font-bold text-slate-200">
            {notes.length} Active Notes
          </span>
        </div>

        <div className="flex-1 overflow-hidden">
          <NotesPanel
            notes={notes}
            onSaveNote={onSaveNote}
            onDeleteNote={onDeleteNote}
          />
        </div>
      </div>

      {/* Auxiliary interactive Sidebar: AI export summaries */}
      <div className="hidden lg:flex flex-col w-72 shrink-0 gap-5 select-none max-h-[calc(100vh-80px)] overflow-y-auto pr-1 scrollbar-none">
        <div className="bg-slate-950/65 border border-slate-800/80 rounded-2xl p-5 shadow-glass relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-pink-500/5 rounded-full blur-xl" />
          
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Study Operations
          </h3>

          <div className="space-y-3.5 text-xs text-slate-400 leading-relaxed">
            <p>
              Smart notes are synchronized to **localStorage** automatically to persist study content across browser loads.
            </p>
            <p className="border-t border-slate-900/60 pt-3">
              When using the AI Tutor, long explanations can be exported directly to this library as rich markdown guides.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-cyan-900/10 to-violet-900/10 border border-slate-800/80 rounded-2xl p-5 shadow-glass flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl group-hover:scale-110 transition-transform duration-300" />
          
          <div className="z-10">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">
              TRIVIA
            </span>
            <h4 className="text-xs font-bold text-slate-200 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" /> Markdown Exports
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Click the **Download icon** inside any study sheet to save notes as standalone markdown files (.md) directly to your local computer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
