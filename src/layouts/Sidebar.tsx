import { LayoutDashboard, MessageSquare, BookOpen, HelpCircle, Terminal, Flame, Info } from 'lucide-react';
import { ThemeType } from '../types';
import ThemeSwitcher from '../components/ui/ThemeSwitcher';

interface SidebarProps {
  activeTab: 'dashboard' | 'chat' | 'notes';
  onTabChange: (tab: 'dashboard' | 'chat' | 'notes') => void;
  streak: number;
  currentTheme: ThemeType;
  onThemeChange: (theme: ThemeType) => void;
  onOpenHelp: () => void;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  streak,
  currentTheme,
  onThemeChange,
  onOpenHelp,
}: SidebarProps) {
  const navItems = [
    {
      id: 'dashboard' as const,
      label: 'Control Deck',
      icon: <LayoutDashboard className="w-4.5 h-4.5" />,
      desc: 'Streak & chrono dashboard',
    },
    {
      id: 'chat' as const,
      label: 'AI Tutor',
      icon: <MessageSquare className="w-4.5 h-4.5" />,
      desc: 'Interactive learning core',
    },
    {
      id: 'notes' as const,
      label: 'Study Library',
      icon: <BookOpen className="w-4.5 h-4.5" />,
      desc: 'Review summaries & notes',
    },
  ];

  return (
    <aside className="w-64 bg-slate-950/80 border-r border-slate-900 flex flex-col justify-between p-5 select-none shrink-0 h-screen overflow-y-auto scrollbar-none z-10">
      {/* Brand title */}
      <div className="space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-slate-950 shadow-neon-cyan animate-pulse-glow">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-100 bg-clip-text">
              NeuroFlow
            </h1>
            <span className="text-[9px] font-bold tracking-widest text-cyan-400/80 block uppercase">
              STUDY SUITE
            </span>
          </div>
        </div>

        {/* Navigation lists */}
        <nav className="space-y-2 pt-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full text-left p-3 rounded-xl border flex items-center gap-3.5 transition-all group ${
                  isActive
                    ? 'bg-slate-900 border-cyan-500/30 text-cyan-400 shadow-neon-cyan'
                    : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 hover:border-slate-850'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg transition-colors duration-200 ${
                    isActive ? 'bg-cyan-500/10 text-cyan-400' : 'bg-slate-950/50 text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                </div>
                <div>
                  <span className="text-xs font-bold block">{item.label}</span>
                  <span className="text-[9px] text-slate-500 block font-medium mt-0.5">{item.desc}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer widgets */}
      <div className="space-y-4 pt-4 border-t border-slate-900">
        {/* Streak summary badge */}
        <div className="bg-slate-900/30 border border-slate-900/80 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            Streak Active
          </span>
          <span className="text-xs font-black font-mono text-amber-500 bg-amber-500/10 py-0.5 px-2 rounded border border-amber-500/25">
            {streak}d
          </span>
        </div>

        {/* Custom Vibe Swapper */}
        <ThemeSwitcher currentTheme={currentTheme} onThemeChange={onThemeChange} />

        {/* Shortcuts / Help action */}
        <div className="flex gap-2">
          <button
            onClick={onOpenHelp}
            className="flex-1 py-2 px-3 bg-slate-900/60 hover:bg-slate-900 border border-slate-850 rounded-xl text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-1.5 text-xs font-semibold"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" /> Keyboard Binds
          </button>
          
          <a
            href="https://ai.google.dev"
            target="_blank"
            rel="noreferrer"
            className="p-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-850 rounded-xl text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center"
            title="Gemini Docs"
          >
            <Info className="w-4 h-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}
