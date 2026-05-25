import { useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Flame, Calendar, Sparkles } from 'lucide-react';
import { celebrateCompletion } from '../../utils/helpers';

export default function StreakTracker() {
  const [streak, setStreak] = useLocalStorage<number>('neuroflow_streak', 1);
  const [lastActive, setLastActive] = useLocalStorage<string>('neuroflow_last_active', '');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    
    if (!lastActive) {
      // First time user
      setLastActive(today);
      setStreak(1);
    } else {
      const lastActiveDate = new Date(lastActive);
      const todayDate = new Date(today);
      
      // Calculate diff in days
      const diffTime = Math.abs(todayDate.getTime() - lastActiveDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        // Consecutive study day! Increment
        const newStreak = streak + 1;
        setStreak(newStreak);
        setLastActive(today);
        setTimeout(() => {
          celebrateCompletion();
        }, 1000);
      } else if (diffDays > 1) {
        // Streak broken
        setStreak(1);
        setLastActive(today);
      }
      // If diffDays === 0, it is the same day. Do nothing.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-slate-950/65 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4.5 flex items-center justify-between shadow-glass relative overflow-hidden group select-none">
      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all duration-300" />
      
      <div className="flex items-center gap-3.5">
        {/* Animated glowing flame */}
        <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center relative shadow-inner group-hover:scale-105 transition-transform duration-200">
          <Flame className="w-6 h-6 text-amber-500 fill-amber-500 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full border border-slate-950 animate-ping" />
        </div>

        <div>
          <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider block">STUDY STREAK</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-slate-100 font-mono tracking-tight">{streak}</span>
            <span className="text-xs text-slate-400 font-medium">Consecutive Days</span>
          </div>
        </div>
      </div>

      <div className="text-right flex flex-col justify-center items-end">
        <span className="text-[10px] text-slate-400 flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md font-medium">
          <Calendar className="w-3 h-3 text-cyan-400" />
          Active: Today
        </span>
        <span className="text-[9px] text-slate-500 font-medium mt-1.5 flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5 text-violet-400" /> Keep learning to protect streak!
        </span>
      </div>
    </div>
  );
}
