import { Palette, Sparkles } from 'lucide-react';
import { ThemeType } from '../../types';

interface ThemeSwitcherProps {
  currentTheme: ThemeType;
  onThemeChange: (theme: ThemeType) => void;
}

export default function ThemeSwitcher({ currentTheme, onThemeChange }: ThemeSwitcherProps) {
  const themes: { id: ThemeType; name: string; color: string; border: string }[] = [
    {
      id: 'cyan',
      name: 'Cyan Grid',
      color: 'bg-cyan-500',
      border: 'border-cyan-500/50 shadow-neon-cyan',
    },
    {
      id: 'violet',
      name: 'Violet Nebula',
      color: 'bg-violet-600',
      border: 'border-violet-600/50 shadow-neon-purple',
    },
    {
      id: 'emerald',
      name: 'Matrix Grid',
      color: 'bg-emerald-500',
      border: 'border-emerald-500/50 shadow-neon-emerald',
    },
  ];

  return (
    <div className="bg-slate-950/60 backdrop-blur-md border border-slate-800/80 rounded-xl p-2.5 flex items-center justify-between shadow-glass select-none">
      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider pl-1">
        <Palette className="w-3.5 h-3.5 text-cyan-400" />
        <span>Vibe Grid</span>
      </div>

      <div className="flex gap-2">
        {themes.map((th) => {
          const isActive = currentTheme === th.id;
          return (
            <button
              key={th.id}
              onClick={() => onThemeChange(th.id)}
              className={`w-5.5 h-5.5 rounded-full border transition-all flex items-center justify-center p-0.5 relative group ${th.color} ${
                isActive ? `${th.border} scale-110` : 'border-slate-800 hover:border-slate-400 scale-95'
              }`}
              title={th.name}
            >
              {isActive && (
                <Sparkles className="w-3 h-3 text-slate-950 absolute" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
