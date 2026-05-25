import { Sparkles, HelpCircle, FileSpreadsheet, Layers, BookOpen, Compass } from 'lucide-react';

interface QuickActionsProps {
  onSelectAction: (promptPrefix: string) => void;
}

export default function QuickActions({ onSelectAction }: QuickActionsProps) {
  const actions = [
    {
      label: 'Quiz Me',
      prefix: 'Create an interactive quiz on: ',
      icon: <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />,
      tooltip: 'Generate a multiple choice quiz',
    },
    {
      label: 'Flashcards',
      prefix: 'Generate flashcards for: ',
      icon: <Layers className="w-3.5 h-3.5 text-violet-400" />,
      tooltip: 'Create dynamic memorization decks',
    },
    {
      label: 'Summarize Text',
      prefix: 'Summarize this study text:\n\n',
      icon: <BookOpen className="w-3.5 h-3.5 text-emerald-400" />,
      tooltip: 'Create high-yield bulleted study notes',
    },
    {
      label: 'Study Roadmap',
      prefix: 'Design an interactive study roadmap for: ',
      icon: <Compass className="w-3.5 h-3.5 text-pink-400" />,
      tooltip: 'Plan step-by-step masteries',
    },
    {
      label: 'Facts Lookup',
      prefix: 'Explain the core facts and definition of: ',
      icon: <HelpCircle className="w-3.5 h-3.5 text-amber-400" />,
      tooltip: 'Instant grounded knowledge query',
    },
  ];

  return (
    <div className="w-full select-none">
      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2 px-1">
        <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
        <span>Quick Spark Actions</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {actions.map((act) => (
          <button
            key={act.label}
            onClick={() => onSelectAction(act.prefix)}
            className="flex items-center gap-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-850/65 hover:border-slate-800 rounded-xl py-2 px-3.5 text-xs text-slate-350 hover:text-slate-100 transition-all shadow-sm active:scale-95 group"
            title={act.tooltip}
          >
            {act.icon}
            <span className="font-medium">{act.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
